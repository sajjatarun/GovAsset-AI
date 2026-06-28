create extension if not exists pgcrypto;
create extension if not exists postgis;

create table app_users (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null,
  updated_at timestamptz not null,
  email varchar(255) not null unique,
  password_hash varchar(255) not null,
  full_name varchar(255) not null,
  role varchar(50) not null,
  active boolean not null default true
);

create table assets (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null,
  updated_at timestamptz not null,
  asset_code varchar(100) not null unique,
  name varchar(255) not null,
  category varchar(100) not null,
  status varchar(50) not null,
  replacement_value numeric(19,2) not null,
  location geometry(Point,4326) not null,
  health_score double precision not null default 100,
  ward varchar(120),
  qr_object_key varchar(512)
);
create index idx_assets_location on assets using gist(location);
create index idx_assets_category on assets(category);

create table complaints (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null,
  updated_at timestamptz not null,
  asset_id uuid not null references assets(id) on delete cascade,
  citizen_name varchar(255) not null,
  description text not null,
  status varchar(50) not null,
  priority integer not null
);
create index idx_complaints_asset on complaints(asset_id);
create index idx_complaints_status on complaints(status);

create table inspections (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null,
  updated_at timestamptz not null,
  asset_id uuid not null references assets(id) on delete cascade,
  inspected_on date not null,
  condition_score integer not null check (condition_score between 0 and 100),
  notes text not null,
  document_object_key varchar(512)
);
create index idx_inspections_asset on inspections(asset_id);

create table maintenance_work_orders (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null,
  updated_at timestamptz not null,
  asset_id uuid not null references assets(id) on delete cascade,
  contractor_name varchar(255) not null,
  scheduled_date date not null,
  budget_amount numeric(19,2) not null,
  status varchar(50) not null
);
create index idx_work_orders_asset on maintenance_work_orders(asset_id);
create index idx_work_orders_contractor on maintenance_work_orders(contractor_name);

create table documents (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null,
  updated_at timestamptz not null,
  asset_id uuid references assets(id) on delete set null,
  filename varchar(255) not null,
  content_type varchar(120) not null,
  object_key varchar(512) not null,
  size_bytes bigint not null
);

create table audit_logs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null,
  updated_at timestamptz not null,
  actor varchar(255) not null,
  action varchar(100) not null,
  resource_type varchar(120) not null,
  resource_id varchar(120) not null,
  metadata varchar(2000) not null
);
create index idx_audit_resource on audit_logs(resource_type, resource_id);
