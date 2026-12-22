create extension if not exists pgcrypto;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  description text,
  price numeric(10, 2) not null check (price > 0),
  image_url text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_no text not null unique,
  buyer_name text not null,
  phone text not null,
  address text not null,
  note text,
  status text not null default '待处理' check (status in ('待处理', '已发货', '已完成')),
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  price numeric(10, 2) not null check (price >= 0),
  quantity integer not null check (quantity between 1 and 99)
);

create index if not exists orders_created_at_idx on public.orders(created_at desc);
create index if not exists order_items_order_id_idx on public.order_items(order_id);

alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

create or replace function public.create_shop_order(
  p_buyer_name text,
  p_phone text,
  p_address text,
  p_note text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders;
  v_item jsonb;
  v_product public.products;
  v_items jsonb := '[]'::jsonb;
  v_order_no text;
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0
    or jsonb_array_length(p_items) > 50 then
    raise exception '购物车不能为空';
  end if;

  v_order_no := 'FS' || to_char(clock_timestamp(), 'YYYYMMDDHH24MISSMS')
    || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into public.orders(order_no, buyer_name, phone, address, note)
  values (v_order_no, p_buyer_name, p_phone, p_address, p_note)
  returning * into v_order;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    if coalesce((v_item->>'quantity')::int, 0) not between 1 and 99 then
      raise exception '商品数量无效';
    end if;

    select * into v_product
    from public.products
    where id = (v_item->>'product_id')::uuid
      and active = true
    for update;

    if not found then
      raise exception '商品已下架或不存在';
    end if;

    insert into public.order_items(order_id, product_id, product_name, price, quantity)
    values (
      v_order.id,
      v_product.id,
      v_product.name,
      v_product.price,
      (v_item->>'quantity')::int
    );

    v_items := v_items || jsonb_build_object(
      'id', gen_random_uuid(),
      'product_name', v_product.name,
      'price', v_product.price,
      'quantity', (v_item->>'quantity')::int
    );
  end loop;

  return jsonb_build_object(
    'id', v_order.id,
    'order_no', v_order.order_no,
    'items', v_items
  );
end;
$$;

revoke all on function public.create_shop_order(text, text, text, text, jsonb) from public;
revoke all on function public.create_shop_order(text, text, text, text, jsonb) from anon;
revoke all on function public.create_shop_order(text, text, text, text, jsonb) from authenticated;
grant execute on function public.create_shop_order(text, text, text, text, jsonb) to service_role;

-- Next.js 服务端只使用 service_role key 访问数据库；
-- 表是通过 SQL Editor 手工创建的，默认不会自动把权限授给 service_role，
-- 缺少下面这些 grant 时 PostgREST 会返回 “permission denied for table ...”。
grant usage on schema public to service_role;
grant select, insert, update, delete on public.products to service_role;
grant select, insert, update, delete on public.orders to service_role;
grant select, insert, update, delete on public.order_items to service_role;

-- anon / authenticated 不直接访问表，只走服务端接口，避免匿名读写
revoke all on public.products from anon, authenticated;
revoke all on public.orders from anon, authenticated;
revoke all on public.order_items from anon, authenticated;

-- 让 PostgREST 重新加载 schema 缓存（含函数与权限变更）
notify pgrst, 'reload schema';
