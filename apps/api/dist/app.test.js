import request from "supertest";
import { describe, expect, it } from "vitest";
import { app, createToken } from "./app.js";
const tenant = { id: "tenant-1", name: "Tenant", role: "prospective_tenant" };
const owner = { id: "owner-1", name: "Owner", role: "owner" };
describe("PropertySphere API", () => {
    it("lists properties and supports pagination", async () => {
        const response = await request(app).get("/api/v1/properties?page=1&limit=10");
        expect(response.status).toBe(200);
        expect(response.body.data.length).toBeGreaterThan(0);
    });
    it("rejects unauthenticated mutations", async () => {
        const response = await request(app).post("/api/v1/applications").send({ propertyId: "prop-1", unitId: "unit-1", monthlyIncome: 100000 });
        expect(response.status).toBe(401);
    });
    it("rejects invalid application input", async () => {
        const response = await request(app).post("/api/v1/applications").set("Authorization", `Bearer ${createToken(tenant)}`).send({ propertyId: "", unitId: "", monthlyIncome: -1 });
        expect(response.status).toBe(400);
    });
    it("creates an application and rejects a duplicate", async () => {
        const payload = { propertyId: "prop-1", unitId: "unit-unique", monthlyIncome: 90000 };
        const first = await request(app).post("/api/v1/applications").set("Authorization", `Bearer ${createToken(tenant)}`).send(payload);
        expect(first.status).toBe(201);
        const duplicate = await request(app).post("/api/v1/applications").set("Authorization", `Bearer ${createToken(tenant)}`).send(payload);
        expect(duplicate.status).toBe(409);
    });
    it("requires an approved application before lease activation", async () => {
        const response = await request(app).post("/api/v1/leases").set("Authorization", `Bearer ${createToken(owner)}`).send({ unitId: "unit-lease-test", applicationId: "app-not-approved", tenantId: "tenant-1", startDate: "2027-01-01", endDate: "2027-12-31", monthlyRent: 40000 });
        expect(response.status).toBe(409);
    });
    it("returns 404 for unknown property", async () => {
        const response = await request(app).get("/api/v1/properties/not-real");
        expect(response.status).toBe(404);
    });
});
