create or replace function public.place_order(
  p_restaurant_slug text,
  p_table_id        uuid,
  p_items           jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid           uuid := (select auth.uid());
  v_restaurant_id uuid;
  v_table_number  text;
  v_line_count    integer;
  v_matched       integer;
  v_bad_lines     integer;
  v_total         numeric(10, 2);
  v_lines         jsonb;   -- the ONE validated snapshot used for total AND items
  v_order_id      uuid;
  v_order_number  integer;
begin
  if v_uid is null then
    raise exception 'Please start a session before placing an order.'
      using errcode = '28000';
  end if;

  if p_restaurant_slug is null or p_table_id is null then
    raise exception 'Restaurant and table are required.'
      using errcode = '22023';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' then
    raise exception 'Items must be a list.' using errcode = '22023';
  end if;

  v_line_count := jsonb_array_length(p_items);

  if v_line_count < 1 or v_line_count > 30 then
    raise exception 'An order must contain between 1 and 30 items.'
      using errcode = '22023';
  end if;

  -- Restaurant must exist and be active. The row is locked (FOR SHARE) so it
  -- cannot be deactivated or changed until this transaction ends.
  select r.id
    into v_restaurant_id
  from public.restaurants r
  where r.slug = lower(btrim(p_restaurant_slug))
    and r.is_active
  for share;

  if v_restaurant_id is null then
    raise exception 'Restaurant not found.' using errcode = '22023';
  end if;

  -- Table must belong to that restaurant and be active. The row is locked
  -- (FOR SHARE) so it cannot be deactivated or renumbered mid-order.
  select t.table_number
    into v_table_number
  from public.restaurant_tables t
  where t.id = p_table_id
    and t.restaurant_id = v_restaurant_id
    and t.is_active
  for share;

  if v_table_number is null then
    raise exception 'Table not found.' using errcode = '22023';
  end if;

  -- Serialize order requests BEFORE the anti-spam counts, so simultaneous
  -- requests from the same customer or for the same table cannot all pass the
  -- checks together. Locks are released automatically at commit or rollback.
  -- Lock order is always: restaurant row, table row, customer advisory lock,
  -- table advisory lock, menu item rows, category rows, then the per-restaurant
  -- lock inside orders_before_insert, so requests cannot deadlock.
  perform pg_advisory_xact_lock(
    hashtextextended('place_order:customer:' || v_uid::text, 0)
  );
  perform pg_advisory_xact_lock(
    hashtextextended('place_order:table:' || p_table_id::text, 0)
  );

  -- Anti-spam limits (counts now see every order committed by earlier requests).
  if (
    select count(*)
    from public.orders o
    where o.customer_id = v_uid
      and o.status in ('pending', 'accepted', 'preparing', 'ready')
  ) >= 3 then
    raise exception 'You already have 3 active orders. Please wait for them to be served.'
      using errcode = '53400';
  end if;

  if (
    select count(*)
    from public.orders o
    where o.table_id = p_table_id
      and o.restaurant_id = v_restaurant_id
      and o.status = 'pending'
  ) >= 5 then
    raise exception 'This table has too many orders waiting for approval. Please ask a staff member.'
      using errcode = '53400';
  end if;

  begin
    -- Lock the menu item rows (in id order, to avoid deadlocks) so their
    -- price and availability cannot change until this transaction ends.
    perform 1
    from public.menu_items m
    where m.id in (
      select l.menu_item_id
      from jsonb_to_recordset(p_items)
             as l(menu_item_id uuid, quantity integer, special_instructions text)
    )
    order by m.id
    for share of m;

    -- Lock their categories too, so a category cannot be deactivated mid-order.
    perform 1
    from public.categories c
    where c.id in (
      select m.category_id
      from public.menu_items m
      join jsonb_to_recordset(p_items)
             as l(menu_item_id uuid, quantity integer, special_instructions text)
        on m.id = l.menu_item_id
    )
    order by c.id
    for share of c;

    -- Validate once and build ONE snapshot: total and saved lines both come
    -- from these same rows and prices.
    select
      count(*),
      count(*) filter (
        where l.quantity is null
           or l.quantity not between 1 and 20
           or char_length(coalesce(btrim(l.special_instructions), '')) > 300
      ),
      coalesce(sum(m.price * l.quantity) filter (
        where l.quantity between 1 and 20
      ), 0),
      coalesce(
        jsonb_agg(
          jsonb_build_object(
            'menu_item_id',         m.id,
            'item_name',            m.name,
            'unit_price',           m.price,
            'quantity',             l.quantity,
            'special_instructions', nullif(btrim(l.special_instructions), '')
          )
        ),
        '[]'::jsonb
      )
    into v_matched, v_bad_lines, v_total, v_lines
    from jsonb_to_recordset(p_items)
           as l(menu_item_id uuid, quantity integer, special_instructions text)
    join public.menu_items m
      on m.id = l.menu_item_id
     and m.restaurant_id = v_restaurant_id
     and m.is_available
     and exists (
       select 1 from public.categories c
       where c.id = m.category_id and c.is_active
     );
  exception
    when invalid_text_representation
      or numeric_value_out_of_range
      or invalid_parameter_value
      or datatype_mismatch then
      v_matched := -1;
  end;

  if v_matched = -1 then
    raise exception 'The order contains invalid items.' using errcode = '22023';
  end if;

  if v_matched <> v_line_count then
    raise exception 'One or more items are unavailable. Please refresh the menu.'
      using errcode = '22023';
  end if;

  if v_bad_lines > 0 then
    raise exception 'Each quantity must be 1 to 20 and notes at most 300 characters.'
      using errcode = '22023';
  end if;

  -- Create the order. table_number and order_number are placeholders that the
  -- orders_before_insert trigger replaces; status always starts as 'pending'.
  insert into public.orders (
    restaurant_id, table_id, table_number, order_number, customer_id, total_amount
  )
  values (
    v_restaurant_id, p_table_id, '', 0, v_uid, v_total
  )
  returning id, order_number
  into v_order_id, v_order_number;

  -- Save the items from the SAME validated snapshot (no second menu lookup).
  insert into public.order_items (
    order_id, restaurant_id, menu_item_id,
    item_name, unit_price, quantity, special_instructions
  )
  select
    v_order_id,
    v_restaurant_id,
    l.menu_item_id,
    l.item_name,
    l.unit_price,
    l.quantity,
    l.special_instructions
  from jsonb_to_recordset(v_lines)
         as l(menu_item_id uuid, item_name text, unit_price numeric,
              quantity integer, special_instructions text);

  return jsonb_build_object(
    'order_id',     v_order_id,
    'order_number', v_order_number,
    'table_number', v_table_number,
    'total_amount', v_total,
    'status',       'pending'
  );
end;
$$;
