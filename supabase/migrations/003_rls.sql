-- 003_rls.sql
-- Row Level Security on every table.

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.vehicles enable row level security;
alter table public.product_fitments enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- profiles
create policy "own profile read" on public.profiles for select to authenticated
  using ((select auth.uid()) = id);
create policy "own profile update" on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- public catalog (read) + admin (write)
create policy "categories read" on public.categories for select to anon, authenticated using (true);
create policy "vehicles read"   on public.vehicles   for select to anon, authenticated using (true);
create policy "fitments read"   on public.product_fitments for select to anon, authenticated using (true);
create policy "products read"   on public.products   for select to anon, authenticated
  using (is_active or public.is_admin());

create policy "categories admin" on public.categories for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "vehicles admin" on public.vehicles for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "fitments admin" on public.product_fitments for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "products admin" on public.products for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- orders: owners read their own; admin reads all and updates status
create policy "own orders read" on public.orders for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "admin orders read" on public.orders for select to authenticated
  using (public.is_admin());
create policy "admin orders update" on public.orders for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "own order items read" on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o
                 where o.id = order_id and o.user_id = (select auth.uid())));
create policy "admin order items read" on public.order_items for select to authenticated
  using (public.is_admin());

-- storage: public images, admin-only writes
insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true)
  on conflict do nothing;
create policy "product images read" on storage.objects for select
  using (bucket_id = 'product-images');
create policy "product images admin write" on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());
create policy "product images admin update" on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and public.is_admin());
create policy "product images admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and public.is_admin());
