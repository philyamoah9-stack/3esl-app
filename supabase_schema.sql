-- Run this entire file in your Supabase SQL Editor (supabase.com → your project → SQL Editor)

-- 1. Profiles table (extends Supabase auth.users)
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  full_name text,
  email text,
  role text not null default 'staff' check (role in ('admin', 'manager', 'staff')),
  created_at timestamptz default now()
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Invoices
create table public.invoices (
  id uuid default gen_random_uuid() primary key,
  invoice_number text,
  client text not null,
  date date,
  amount numeric(12,2) not null default 0,
  status text default 'Pending' check (status in ('Draft','Pending','Paid','Overdue')),
  description text,
  created_at timestamptz default now()
);

-- 3. Quotes
create table public.quotes (
  id uuid default gen_random_uuid() primary key,
  quote_number text,
  client text not null,
  date date,
  amount numeric(12,2) not null default 0,
  status text default 'Draft' check (status in ('Draft','Sent','Accepted','Rejected')),
  description text,
  created_at timestamptz default now()
);

-- 4. Staff / Payroll
create table public.staff (
  id uuid default gen_random_uuid() primary key,
  full_name text not null,
  role text,
  salary numeric(12,2) default 0,
  last_paid date,
  created_at timestamptz default now()
);

-- 5. Inventory
create table public.inventory (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  category text,
  qty integer default 0,
  reorder_at integer default 5,
  unit_price numeric(12,2) default 0,
  created_at timestamptz default now()
);

-- 6. Expenses
create table public.expenses (
  id uuid default gen_random_uuid() primary key,
  date date,
  description text not null,
  category text,
  amount numeric(12,2) default 0,
  created_at timestamptz default now()
);

-- 7. Clients & Vendors
create table public.clients (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  type text default 'Client' check (type in ('Client','Vendor')),
  contact_person text,
  email text,
  phone text,
  notes text,
  created_at timestamptz default now()
);

-- =============================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================

alter table public.profiles enable row level security;
alter table public.invoices enable row level security;
alter table public.quotes enable row level security;
alter table public.staff enable row level security;
alter table public.inventory enable row level security;
alter table public.expenses enable row level security;
alter table public.clients enable row level security;

-- Helper: get current user's role
create or replace function public.get_my_role()
returns text as $$
  select role from public.profiles where id = auth.uid();
$$ language sql security definer stable;

-- Profiles: users see only their own
create policy "Users see own profile" on public.profiles
  for select using (id = auth.uid());
create policy "Users update own profile" on public.profiles
  for update using (id = auth.uid());

-- Invoices: manager + admin
create policy "Invoices read" on public.invoices
  for select using (get_my_role() in ('admin','manager'));
create policy "Invoices write" on public.invoices
  for all using (get_my_role() in ('admin','manager'));

-- Quotes: manager + admin
create policy "Quotes read" on public.quotes
  for select using (get_my_role() in ('admin','manager'));
create policy "Quotes write" on public.quotes
  for all using (get_my_role() in ('admin','manager'));

-- Staff/Payroll: admin only
create policy "Staff read" on public.staff
  for select using (get_my_role() = 'admin');
create policy "Staff write" on public.staff
  for all using (get_my_role() = 'admin');

-- Inventory: all roles
create policy "Inventory read" on public.inventory
  for select using (get_my_role() in ('admin','manager','staff'));
create policy "Inventory write" on public.inventory
  for all using (get_my_role() in ('admin','manager','staff'));

-- Expenses: all roles
create policy "Expenses read" on public.expenses
  for select using (get_my_role() in ('admin','manager','staff'));
create policy "Expenses write" on public.expenses
  for all using (get_my_role() in ('admin','manager','staff'));

-- Clients: manager + admin
create policy "Clients read" on public.clients
  for select using (get_my_role() in ('admin','manager'));
create policy "Clients write" on public.clients
  for all using (get_my_role() in ('admin','manager'));

-- =============================================
-- INVITE YOUR FIRST ADMIN
-- After creating your account via the login page,
-- run this to make yourself admin:
-- UPDATE public.profiles SET role = 'admin' WHERE email = 'your@email.com';
-- =============================================
