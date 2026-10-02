-- 004_vehicle_lookup.sql
-- Helper RPCs for the Year -> Make -> Model vehicle selector.
-- SECURITY DEFINER so they work for anon/authenticated regardless of row visibility.

create or replace function public.get_distinct_vehicle_years()
returns table (year int)
language sql stable security definer set search_path = '' as $$
  select distinct year from public.vehicles order by year desc
$$;

create or replace function public.get_distinct_makes(year int)
returns table (make text)
language sql stable security definer set search_path = '' as $$
  select distinct make from public.vehicles where vehicles.year = year order by make
$$;

create or replace function public.get_distinct_models(year int, make text)
returns table (model text)
language sql stable security definer set search_path = '' as $$
  select distinct model from public.vehicles
  where vehicles.year = year and vehicles.make = make
  order by model
$$;
