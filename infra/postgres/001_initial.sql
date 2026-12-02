CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE IF NOT EXISTS properties (
  id UUID PRIMARY KEY,
  owner_id UUID NOT NULL,
  name VARCHAR(160) NOT NULL,
  address TEXT NOT NULL,
  city VARCHAR(120) NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'available',
  latitude NUMERIC(9,6),
  longitude NUMERIC(9,6),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_properties_city_status ON properties(city, status);

CREATE TABLE IF NOT EXISTS units (
  id UUID PRIMARY KEY,
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  name VARCHAR(80) NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'available',
  monthly_rent NUMERIC(12,2) NOT NULL CHECK (monthly_rent > 0),
  UNIQUE(property_id, name)
);

CREATE TABLE IF NOT EXISTS applications (
  id UUID PRIMARY KEY,
  unit_id UUID NOT NULL REFERENCES units(id),
  tenant_id UUID NOT NULL,
  status VARCHAR(30) NOT NULL,
  monthly_income NUMERIC(12,2) NOT NULL CHECK (monthly_income > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_active_application
  ON applications(tenant_id, unit_id) WHERE status IN ('submitted','approved');

CREATE TABLE IF NOT EXISTS leases (
  id UUID PRIMARY KEY,
  unit_id UUID NOT NULL REFERENCES units(id),
  tenant_id UUID NOT NULL,
  application_id UUID NOT NULL REFERENCES applications(id),
  status VARCHAR(30) NOT NULL DEFAULT 'active',
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  monthly_rent NUMERIC(12,2) NOT NULL CHECK (monthly_rent > 0),
  CHECK (end_date > start_date),
  EXCLUDE USING gist (
    unit_id WITH =,
    daterange(start_date, end_date, '[]') WITH &&
  ) WHERE (status = 'active')
);
