export type Role = "owner" | "broker" | "prospective_tenant" | "active_tenant" | "facility_manager" | "administrator";

export interface AuthUser {
  id: string;
  role: Role;
  name: string;
}
