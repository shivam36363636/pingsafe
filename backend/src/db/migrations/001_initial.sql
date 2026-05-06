-- PingSafe V1 — Initial Database Schema
-- Run this migration against your Supabase PostgreSQL instance

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- ============================================
-- Users
-- ============================================
create table users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  name text,
  phone text,
  picture text,
  fcm_token text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index idx_users_email on users(email);

-- ============================================
-- OTP Store (temporary, for verification)
-- ============================================
create table otp_store (
  id uuid primary key default gen_random_uuid(),
  phone text not null,
  otp_hash text not null,
  expires_at timestamptz not null,
  verified boolean default false,
  attempts int default 0,
  created_at timestamptz default now()
);

create index idx_otp_phone on otp_store(phone);

-- ============================================
-- Vehicles
-- ============================================
create table vehicles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  type text not null check (type in ('car', 'bike')),
  number text not null,
  brand text,
  model text,
  nickname text,
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index idx_vehicles_user on vehicles(user_id);

-- ============================================
-- QR Codes
-- ============================================
create table qr_codes (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid references vehicles(id) on delete cascade,
  token text unique not null,
  is_active boolean default true,
  created_at timestamptz default now()
);

create index idx_qr_token on qr_codes(token);

-- ============================================
-- Vehicle Settings (Privacy + Parking Timer)
-- ============================================
create table vehicle_settings (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid unique references vehicles(id) on delete cascade,
  hide_name boolean default false,
  hide_model boolean default false,
  emergency_only boolean default false,
  silent_mode boolean default false,
  parking_timer_until timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================
-- Scan Events
-- ============================================
create table scan_events (
  id uuid primary key default gen_random_uuid(),
  qr_token text not null,
  vehicle_id uuid references vehicles(id),
  reason text not null,
  note text,
  scanner_ip text,
  scanner_fingerprint text,
  location_lat double precision,
  location_lng double precision,
  evidence_url text,
  status text default 'pending' check (status in ('pending', 'acknowledged', 'resolved')),
  acknowledged_at timestamptz,
  resolved_at timestamptz,
  created_at timestamptz default now()
);

create index idx_scan_vehicle on scan_events(vehicle_id);
create index idx_scan_token on scan_events(qr_token);
create index idx_scan_status on scan_events(status);

-- ============================================
-- Contacts (Secondary + Emergency)
-- ============================================
create table contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  vehicle_id uuid references vehicles(id) on delete cascade,
  name text not null,
  phone text not null,
  type text not null check (type in ('secondary', 'emergency')),
  created_at timestamptz default now()
);

create index idx_contacts_vehicle on contacts(vehicle_id);

-- ============================================
-- Notifications
-- ============================================
create table notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id),
  scan_event_id uuid references scan_events(id),
  channel text check (channel in ('push', 'sms')),
  status text check (status in ('sent', 'failed', 'pending')),
  sent_at timestamptz,
  created_at timestamptz default now()
);

create index idx_notifications_user on notifications(user_id);

-- ============================================
-- Escalation Rules
-- ============================================
create table escalation_rules (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid references vehicles(id) on delete cascade,
  timeout_seconds int default 300,
  escalate_to text default 'secondary',
  is_active boolean default true,
  created_at timestamptz default now()
);

-- ============================================
-- Rate Limit Tracking (Abuse Shield)
-- ============================================
create table scan_rate_limits (
  id uuid primary key default gen_random_uuid(),
  qr_token text not null,
  scanner_ip text not null,
  scan_count int default 1,
  window_start timestamptz default now(),
  created_at timestamptz default now()
);

create index idx_rate_limit on scan_rate_limits(qr_token, scanner_ip);

-- ============================================
-- Blocked Scanners
-- ============================================
create table blocked_scanners (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid references vehicles(id) on delete cascade,
  fingerprint text not null,
  reason text,
  created_at timestamptz default now()
);
