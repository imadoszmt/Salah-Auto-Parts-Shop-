-- Seed data: 5 categories, 12 products, ~30 vehicles, fitments.
-- This is a small demo set; the schema supports importing a real catalog later.

-- Categories
insert into public.categories (slug, name) values
  ('brakes', 'Brakes'),
  ('filters', 'Filters'),
  ('engine-oil', 'Engine Oil & Fluids'),
  ('battery-lights', 'Batteries & Lighting'),
  ('suspension', 'Suspension & Steering')
on conflict (slug) do nothing;

-- Products
insert into public.products (sku, slug, name, description, price, stock_quantity, category_id, brand, images, is_universal) values
  ('BRK-001', 'brake-pads-front-dacia-logan', 'Front Brake Pads - Dacia Logan', 'OE-equivalent front brake pad set, low dust, quiet.', 95.00, 40,
    (select id from public.categories where slug='brakes'), 'Bosch', '{"/placeholder-brake-pads.jpg"}', false),
  ('BRK-002', 'brake-pads-front-reneau-clio', 'Front Brake Pads - Renault Clio', 'OE-equivalent front brake pad set.', 89.00, 25,
    (select id from public.categories where slug='brakes'), 'Citroen/Peugeot Group', '{"/placeholder-brake-pads.jpg"}', false),
  ('BRK-003', 'brake-discs-front-dacia-logan', 'Front Brake Discs - Dacia Logan', 'Vented front brake disc, pair.', 180.00, 15,
    (select id from public.categories where slug='brakes'), 'Fremax', '{"/placeholder-brake-disc.jpg"}', false),
  ('FLT-001', 'oil-filter-dacia-logan', 'Oil Filter - Dacia Logan', 'Standard spin-on oil filter.', 18.00, 200,
    (select id from public.categories where slug='filters'), 'Mann', '{"/placeholder-oil-filter.jpg"}', false),
  ('FLT-002', 'oil-filter-reneau-clio', 'Oil Filter - Renault Clio', 'Standard spin-on oil filter.', 22.00, 150,
    (select id from public.categories where slug='filters'), 'Bosch', '{"/placeholder-oil-filter.jpg"}', false),
  ('FLT-003', 'air-filter-dacia-logan', 'Air Filter - Dacia Logan', 'Engine air intake filter element.', 35.00, 80,
    (select id from public.categories where slug='filters'), 'Mann', '{"/placeholder-air-filter.jpg"}', false),
  ('OIL-001', 'engine-oil-5w30-4l', 'Engine Oil 5W30 - 4L', 'Fully synthetic 5W-30 engine oil, ACEA C2/C3.', 120.00, 300,
    (select id from public.categories where slug='engine-oil'), 'Total', '{"/placeholder-engine-oil.jpg"}', true),
  ('OIL-002', 'engine-oil-10w40-4l', 'Engine Oil 10W40 - 4L', 'Semi-synthetic 10W-40 engine oil.', 85.00, 0,
    (select id from public.categories where slug='engine-oil'), 'Eneo', '{"/placeholder-engine-oil.jpg"}', true),
  ('BAT-001', 'car-battery-60ah', 'Car Battery 12V 60Ah', 'Maintenance-free battery, 60Ah, 540A.', 420.00, 3,
    (select id from public.categories where slug='battery-lights'), 'Varta', '{"/placeholder-battery.jpg"}', true),
  ('BAT-002', 'halogen-headlight-bulb-h7', 'Headlight Bulb H7 55W (Pair)', 'Standard halogen headlight bulb, pair.', 45.00, 90,
    (select id from public.categories where slug='battery-lights'), 'Osram', '{"/placeholder-bulb.jpg"}', true),
  ('SUS-001', 'front-shock-absorber-dacia-logan', 'Front Shock Absorber - Dacia Logan', 'Gas-charged front shock absorber, each.', 110.00, 12,
    (select id from public.categories where slug='suspension'), 'Monroe', '{"/placeholder-shock.jpg"}', false),
  ('SUS-002', 'stabilizer-link-dacia-logan', 'Stabilizer Link - Dacia Logan', 'Sway bar link, each.', 28.00, 60,
    (select id from public.categories where slug='suspension'), 'Lesjofors', '{"/placeholder-link.jpg"}', false);

-- Vehicles (~30, common in the region; used for the demo fitment check)
insert into public.vehicles (year, make, model, submodel, engine) values
  (2015, 'Dacia', 'Logan', null, '1.6'),
  (2016, 'Dacia', 'Logan', null, '1.6'),
  (2017, 'Dacia', 'Logan', null, '1.0'),
  (2014, 'Dacia', 'Sandero', null, '1.5'),
  (2018, 'Dacia', 'Duster', null, '1.6'),
  (2013, 'Renault', 'Clio', 'Phase 2', '1.5'),
  (2015, 'Renault', 'Clio', 'Phase 4', '1.2'),
  (2016, 'Renault', 'Clio', 'Phase 4', '1.5'),
  (2014, 'Renault', 'Dacia Duster', null, '1.6'),
  (2019, 'Renault', 'Kadjar', null, '1.6'),
  (2015, 'Renault', 'Kangoo', null, '1.5'),
  (2017, 'Citroen', 'C3', null, '1.6'),
  (2016, 'Citroen', 'C4', null, '2.0'),
  (2015, 'Citroen', 'C-Elysee', null, '1.6'),
  (2018, 'Citroen', 'Berlingo', null, '1.6'),
  (2014, 'Peugeot', '208', null, '1.2'),
  (2016, 'Peugeot', '308', null, '1.6'),
  (2015, 'Peugeot', 'Partner', null, '1.6'),
  (2017, 'Fiat', 'Doblo', null, '1.6'),
  (2014, 'Fiat', '500', null, '1.2'),
  (2016, 'Fiat', 'Punto', null, '1.4'),
  (2015, 'Toyota', 'Corolla', null, '1.8'),
  (2018, 'Toyota', 'Yaris', null, '1.5'),
  (2017, 'Hyundai', 'Accent', null, '1.4'),
  (2015, 'Hyundai', 'Tucson', null, '2.0'),
  (2016, 'Kia', 'Picanto', null, '1.0'),
  (2014, 'Volkswagen', 'Golf', '7', '1.4'),
  (2017, 'Volkswagen', 'Polo', null, '1.2'),
  (2015, 'Mitsubishi', 'Outlander', null, '2.0');

-- Fitments: link Dacia Logan 1.6 parts to several Logan vehicles, Clio parts to Clio vehicles
do $$
declare
  v_logan record;
  v_clio record;
begin
  for v_logan in select * from public.vehicles where make='Dacia' and model='Logan' loop
    insert into public.product_fitments (product_id, vehicle_id, position, qualifier)
    select p.id, v_logan.id, 'Front', 'Outer'
    from public.products p where p.sku in ('BRK-001','BRK-003','FLT-001','FLT-003','SUS-001','SUS-002')
    on conflict do nothing;
  end loop;

  for v_clio in select * from public.vehicles where make='Renault' and model='Clio' loop
    insert into public.product_fitments (product_id, vehicle_id, position, qualifier)
    select p.id, v_clio.id, 'Front', 'Outer'
    from public.products p where p.sku in ('BRK-002','FLT-002')
    on conflict do nothing;
  end loop;
end $$;
