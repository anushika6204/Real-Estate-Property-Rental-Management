import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { randomUUID } from "node:crypto";
import type { AuthUser, Role } from "./types.js";

export const app = express();
app.disable("x-powered-by");
app.use(helmet());
app.use(cors({ origin: process.env.WEB_ORIGIN || "http://localhost:3000" }));
app.use(express.json({ limit: "1mb" }));
app.use((req, res, next) => {
  req.id = req.headers["x-request-id"]?.toString() || randomUUID();
  res.setHeader("x-request-id", req.id);
  next();
});

declare global {
  namespace Express {
    interface Request { user?: AuthUser; id: string }
  }
}

const jwtSecret = process.env.JWT_SECRET || "development-only-secret-change-me";
export const createToken = (user: AuthUser) => jwt.sign(user, jwtSecret, { expiresIn: "15m" });

app.use((req, _res, next) => {
  const auth = req.headers.authorization;
  if (auth?.startsWith("Bearer ")) {
    try {
      req.user = jwt.verify(auth.slice(7), jwtSecret) as AuthUser;
    } catch { req.user = undefined; }
  }
  next();
});

const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return res.status(401).json({ error: { code: "UNAUTHENTICATED", message: "Authentication required", requestId: req.id } });
  next();
};
const requireRole = (...roles: Role[]) => (req: Request, res: Response, next: NextFunction) => {
  if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ error: { code: "FORBIDDEN", message: "Insufficient role", requestId: req.id } });
  next();
};

const properties = [
  { id: "prop-1", name: "Harbor Heights", address: "18 Marina Way", city: "Mumbai", monthlyRent: 45000, bedrooms: 2, status: "available", ownerId: "owner-1", latitude: 19.076, longitude: 72.8777 },
  { id: "prop-2", name: "Green View Apartments", address: "42 Garden Road", city: "Bengaluru", monthlyRent: 32000, bedrooms: 1, status: "occupied", ownerId: "owner-1", latitude: 12.9716, longitude: 77.5946 }
];
const units = [{ id: "unit-1", propertyId: "prop-1", name: "A-1204", monthlyRent: 45000, status: "available" }];
const listings = [{ id: "listing-1", propertyId: "prop-1", unitId: "unit-1", status: "published", askingRent: 45000 }];
const applications: any[] = [];
const leases: any[] = [];
const payments: any[] = [];
const maintenance: any[] = [];
const inquiries: any[] = [];

const pageQuery = z.object({ page: z.coerce.number().int().positive().default(1), limit: z.coerce.number().int().min(1).max(100).default(20), city: z.string().optional(), status: z.string().optional() });

app.get("/health", (_req, res) => res.json({ status: "ok", service: "property-api" }));
app.get("/ready", (_req, res) => res.json({ status: "ready", dependencies: { database: "configured", redis: "optional" } }));

app.post("/api/v1/auth/login", (req, res) => {
  const body = z.object({ email: z.string().email(), role: z.enum(["owner","broker","prospective_tenant","active_tenant","facility_manager","administrator"]).default("prospective_tenant") }).safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Invalid login data", details: body.error.flatten() } });
  const user: AuthUser = { id: "user-demo", name: body.data.email.split("@")[0], role: body.data.role };
  res.json({ accessToken: createToken(user), user });
});

app.get("/api/v1/properties", (req, res) => {
  const parsed = pageQuery.safeParse(req.query);
  if (!parsed.success) return res.status(400).json({ error: { code: "VALIDATION_ERROR", details: parsed.error.flatten() } });
  let data = properties.filter((p) => !parsed.data.city || p.city.toLowerCase() === parsed.data.city.toLowerCase());
  data = data.filter((p) => !parsed.data.status || p.status === parsed.data.status);
  const start = (parsed.data.page - 1) * parsed.data.limit;
  res.json({ data: data.slice(start, start + parsed.data.limit), page: parsed.data.page, limit: parsed.data.limit, total: data.length });
});
app.get("/api/v1/properties/:id", (req, res) => {
  const property = properties.find((p) => p.id === req.params.id);
  if (!property) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Property not found" } });
  res.json(property);
});

app.post("/api/v1/properties", requireAuth, requireRole("owner", "broker", "administrator"), (req, res) => {
  const parsed = z.object({ name: z.string().min(2), address: z.string().min(5), city: z.string().min(2), monthlyRent: z.number().positive(), bedrooms: z.number().int().min(0) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: { code: "VALIDATION_ERROR", details: parsed.error.flatten() } });
  const property = { id: `prop-${randomUUID()}`, status: "available", ownerId: req.user!.id, latitude: 0, longitude: 0, ...parsed.data };
  properties.push(property);
  res.status(201).json(property);
});

app.get("/api/v1/units", (_req, res) => res.json({ data: units, total: units.length }));
app.get("/api/v1/listings", (_req, res) => res.json({ data: listings, total: listings.length }));
app.post("/api/v1/inquiries", requireAuth, (req, res) => {
  const parsed = z.object({ propertyId: z.string(), message: z.string().min(5).max(2000) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: { code: "VALIDATION_ERROR", details: parsed.error.flatten() } });
  const inquiry = { id: `inq-${randomUUID()}`, status: "open", createdBy: req.user!.id, ...parsed.data };
  inquiries.push(inquiry);
  res.status(201).json(inquiry);
});

app.post("/api/v1/applications", requireAuth, (req, res) => {
  const parsed = z.object({ propertyId: z.string(), unitId: z.string(), monthlyIncome: z.number().positive() }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: { code: "VALIDATION_ERROR", details: parsed.error.flatten() } });
  const duplicate = applications.find((a) => a.unitId === parsed.data.unitId && a.createdBy === req.user!.id && ["submitted","approved"].includes(a.status));
  if (duplicate) return res.status(409).json({ error: { code: "DUPLICATE_APPLICATION", message: "An active application already exists" } });
  const application = { id: `app-${randomUUID()}`, status: "submitted", createdBy: req.user!.id, ...parsed.data };
  applications.push(application);
  res.status(201).json(application);
});
app.get("/api/v1/applications", requireAuth, (req, res) => res.json({ data: applications.filter((a) => req.user!.role === "administrator" || a.createdBy === req.user!.id), total: applications.length }));

app.post("/api/v1/leases", requireAuth, requireRole("owner", "broker", "administrator"), (req, res) => {
  const parsed = z.object({ unitId: z.string(), applicationId: z.string(), tenantId: z.string(), startDate: z.string().date(), endDate: z.string().date(), monthlyRent: z.number().positive() }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: { code: "VALIDATION_ERROR", details: parsed.error.flatten() } });
  const start = new Date(parsed.data.startDate);
  const end = new Date(parsed.data.endDate);
  if (end <= start) return res.status(400).json({ error: { code: "INVALID_LEASE_PERIOD", message: "End date must be after start date" } });
  const application = applications.find((a) => a.id === parsed.data.applicationId && a.status === "approved");
  if (!application) return res.status(409).json({ error: { code: "APPLICATION_NOT_APPROVED", message: "A lease requires an approved application" } });
  const overlap = leases.find((l) => l.unitId === parsed.data.unitId && l.status === "active" && start < new Date(l.endDate) && end > new Date(l.startDate));
  if (overlap) return res.status(409).json({ error: { code: "OVERLAPPING_LEASE", message: "The unit already has an active lease in this period" } });
  const lease = { id: `lease-${randomUUID()}`, status: "active", depositStatus: "held", ...parsed.data };
  leases.push(lease);
  res.status(201).json(lease);
});
app.get("/api/v1/leases", requireAuth, (req, res) => res.json({ data: leases, total: leases.length }));
app.post("/api/v1/leases/:id/renew", requireAuth, requireRole("owner", "broker", "administrator"), (req, res) => {
  const lease = leases.find((l) => l.id === req.params.id);
  if (!lease) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Lease not found" } });
  const parsed = z.object({ endDate: z.string().date(), monthlyRent: z.number().positive().optional() }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: { code: "VALIDATION_ERROR", details: parsed.error.flatten() } });
  if (new Date(parsed.data.endDate) <= new Date(lease.endDate)) return res.status(400).json({ error: { code: "INVALID_RENEWAL", message: "Renewal must extend the lease" } });
  Object.assign(lease, parsed.data);
  res.json(lease);
});

app.post("/api/v1/payments", requireAuth, (req, res) => {
  const parsed = z.object({ leaseId: z.string(), amount: z.number().positive(), idempotencyKey: z.string().min(8).optional() }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: { code: "VALIDATION_ERROR", details: parsed.error.flatten() } });
  const existing = parsed.data.idempotencyKey && payments.find((p) => p.idempotencyKey === parsed.data.idempotencyKey);
  if (existing) return res.status(200).json(existing);
  const payment = { id: `pay-${randomUUID()}`, status: "succeeded", receivedAt: new Date().toISOString(), ...parsed.data };
  payments.push(payment);
  res.status(201).json(payment);
});
app.post("/api/v1/maintenance", requireAuth, (req, res) => {
  const parsed = z.object({ unitId: z.string(), title: z.string().min(3), description: z.string().min(10), priority: z.enum(["low","medium","high","critical"]) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: { code: "VALIDATION_ERROR", details: parsed.error.flatten() } });
  const request = { id: `mnt-${randomUUID()}`, status: "open", assignedTo: null, createdBy: req.user!.id, ...parsed.data };
  maintenance.push(request);
  res.status(201).json(request);
});
app.patch("/api/v1/maintenance/:id", requireAuth, requireRole("facility_manager", "administrator"), (req, res) => {
  const request = maintenance.find((m) => m.id === req.params.id);
  if (!request) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Maintenance request not found" } });
  const parsed = z.object({ status: z.enum(["open","assigned","in_progress","completed","cancelled"]), assignedTo: z.string().optional() }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: { code: "VALIDATION_ERROR", details: parsed.error.flatten() } });
  Object.assign(request, parsed.data);
  res.json(request);
});

app.use((_req, res) => res.status(404).json({ error: { code: "NOT_FOUND", message: "Route not found" } }));
app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
  console.error("Unhandled request error", err);
  res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred", requestId: req.id } });
});
