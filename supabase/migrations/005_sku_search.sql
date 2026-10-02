-- 005_sku_search.sql
-- Exact SKU match, normalising away spaces/dashes/underscores on both sides,
-- so "brk001", "brk-001", and "BRK 001" all match the SKU "BRK-001".

create or replace function public.search_products_by_sku(q text)
returns table (id uuid)
language sql stable security definer set search_path = '' as $$
  select p.id
  from public.products p
  where p.is_active
    and regexp_replace(p.sku, '[^a-z0-9]', '', 'g') = regexp_replace(coalesce(lower(q), ''), '[^a-z0-9]', '', 'g')
$$;
