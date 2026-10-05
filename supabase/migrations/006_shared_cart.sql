-- Shared authenticated cart for web and mobile clients.
create table public.cart_items (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  quantity integer not null check (quantity between 1 and 99),
  updated_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create index cart_items_user_id_idx on public.cart_items(user_id);
alter table public.cart_items enable row level security;

create policy "users read own cart" on public.cart_items for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "users insert own cart" on public.cart_items for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "users update own cart" on public.cart_items for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "users delete own cart" on public.cart_items for delete to authenticated
  using ((select auth.uid()) = user_id);

alter table public.cart_items replica identity full;
alter publication supabase_realtime add table public.cart_items;
