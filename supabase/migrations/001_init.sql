-- 001_init.sql
-- Initial schema: profiles, catalog, vehicles, fitments, orders

-- Profiles (one row per auth user, created by trigger)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email,
          coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'));
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users for each row execute function public.handle_new_user();

-- Admin check: reads app_metadata (users cannot edit it). Never use user_metadata.
create function public.is_admin() returns boolean
language sql stable as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false)
$$;

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  sku text unique not null,
  slug text unique not null,
  name text not null,
  description text,
  price numeric(10,2) not null check (price >= 0),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  category_id uuid references public.categories(id),
  brand text,
  images text[] not null default '{}',
  is_universal boolean not null default false,  -- fits any vehicle (fluids, tools)
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.vehicles (
  id serial primary key,
  year integer not null,
  make text not null,
  model text not null,
  submodel text,
  engine text,
  unique nulls not distinct (year, make, model, submodel, engine)
);

create table public.product_fitments (
  id serial primary key,
  product_id uuid not null references public.products(id) on delete cascade,
  vehicle_id integer not null references public.vehicles(id) on delete cascade,
  position text,
  qualifier text,
  unique nulls not distinct (product_id, vehicle_id, position, qualifier)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  public_token uuid not null unique default gen_random_uuid(),  -- used in guest-visible URLs
  order_number bigint generated always as identity,
  user_id uuid references public.profiles(id) on delete set null,  -- null for guests
  email text not null,
  customer_name text not null,
  phone text not null,
  shipping_address jsonb not null,
  notes text,
  status text not null default 'pending'
    check (status in ('pending','confirmed','shipped','delivered','cancelled')),
  subtotal numeric(10,2) not null,
  total_amount numeric(10,2) not null,
  confirmation_email_sent_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  sku text not null,            -- snapshot, so history survives product edits
  name text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(10,2) not null,
  subtotal numeric(10,2) not null
);

-- Indexes (include every column used by RLS or filters)
create index on public.products (category_id);
create index on public.products (is_active);
create index on public.product_fitments (vehicle_id);
create index on public.product_fitments (product_id);
create index on public.vehicles (year, make, model);
create index on public.orders (user_id);
create index on public.orders (status);
create index on public.order_items (order_id);
