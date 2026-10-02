-- 002_place_order.sql
-- Atomic order placement. Single transaction: locks product rows, reads CURRENT
-- prices, checks stock, decrements stock, writes order + items.
-- Only the service_role key may execute this (see revoke/grant below).

create or replace function public.place_order(
  p_email text, p_name text, p_phone text, p_address jsonb,
  p_notes text, p_user_id uuid, p_items jsonb   -- [{ "product_id": "...", "quantity": 2 }]
) returns table (o_id uuid, o_token uuid, o_number bigint)
language plpgsql security definer set search_path = '' as $$
declare
  v_order public.orders%rowtype;
  v_item jsonb;
  v_product public.products%rowtype;
  v_qty int;
  v_total numeric(10,2) := 0;
begin
  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'empty_cart';
  end if;

  insert into public.orders (user_id, email, customer_name, phone, shipping_address, notes, subtotal, total_amount)
  values (p_user_id, p_email, p_name, p_phone, p_address, p_notes, 0, 0)
  returning * into v_order;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'quantity')::int;
    if v_qty is null or v_qty < 1 or v_qty > 99 then raise exception 'invalid_quantity'; end if;

    select * into v_product from public.products
      where id = (v_item->>'product_id')::uuid and is_active for update;
    if not found then raise exception 'product_unavailable'; end if;
    if v_product.stock_quantity < v_qty then
      raise exception 'insufficient_stock:%', v_product.sku;
    end if;

    update public.products set stock_quantity = stock_quantity - v_qty where id = v_product.id;
    insert into public.order_items (order_id, product_id, sku, name, quantity, unit_price, subtotal)
    values (v_order.id, v_product.id, v_product.sku, v_product.name, v_qty, v_product.price, v_product.price * v_qty);
    v_total := v_total + v_product.price * v_qty;
  end loop;

  update public.orders set subtotal = v_total, total_amount = v_total where id = v_order.id;
  return query select v_order.id, v_order.public_token, v_order.order_number;
end $$;

revoke all on function public.place_order(text,text,text,jsonb,text,uuid,jsonb) from public, anon, authenticated;
grant execute on function public.place_order(text,text,text,jsonb,text,uuid,jsonb) to service_role;
