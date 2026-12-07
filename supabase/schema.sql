-- ============================================================
--  Essentia Lux -- Esquema de la tienda y usuarios (Supabase)
-- ============================================================
--
--  Ejecutar en:  Supabase -> SQL Editor -> New query -> Run
--
--  Es IDEMPOTENTE: se puede ejecutar varias veces sin romper nada
--  ni borrar datos existentes. Si alguna vez se vuelven a recrear
--  las tablas a mano, basta con volver a lanzar este fichero para
--  dejar el esquema como lo espera la web.
-- ============================================================


-- ------------------------------------------------------------
-- 1. PRODUCTS
--    La web filtra por ctive y muestra description, asi que
--    ambas columnas deben existir. category es del catalogo
--    nuevo y se conserva tal cual.
-- ------------------------------------------------------------
alter table public.products
  add column if not exists active      boolean not null default true,
  add column if not exists description text;

-- El codigo trata el stock como numero (0 = agotado), no como null.
update public.products set stock = 0 where stock is null;
alter table public.products alter column stock set default 0;
alter table public.products alter column stock set not null;

-- Stripe espera el codigo de moneda en minusculas ('eur', no 'EUR').
update public.products set currency = lower(currency) where currency <> lower(currency);
alter table public.products alter column currency set default 'eur';

-- Lectura publica del catalogo (solo productos activos, sin politicas duplicadas).
alter table public.products enable row level security;
drop policy if exists "Catálogo público para todos" on public.products;
drop policy if exists "Products are publicly readable" on public.products;
create policy "Products are publicly readable"
  on public.products for select
  to anon, authenticated
  using (active = true);

create index if not exists products_active_created_at_idx
  on public.products (created_at desc)
  where active = true;

-- Normalizacion idempotente de slugs existentes con espacios, mayusculas o simbolos (p. ej. ®).
update public.products
set slug = 'grascontrol-lipactive-solution'
where slug = 'Grascontrol®-Lipactive-Solution'
  and not exists (
    select 1 from public.products p2 where p2.slug = 'grascontrol-lipactive-solution'
  );

update public.products
set slug = 'tricology-hair-loss-supplement'
where trim(slug) = 'tricology-hair-loss-supplement'
  and slug <> 'tricology-hair-loss-supplement'
  and not exists (
    select 1 from public.products p2 where p2.slug = 'tricology-hair-loss-supplement'
  );

create or replace function public.sanitize_product_slug()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.slug is not null then
    new.slug := trim(both '-' from regexp_replace(
      lower(regexp_replace(trim(new.slug), '[®™©]', '', 'g')),
      '[^a-z0-9-]+',
      '-',
      'g'
    ));
  end if;
  return new;
end;
$$;

drop trigger if exists sanitize_product_slug_trigger on public.products;
create trigger sanitize_product_slug_trigger
  before insert or update of slug on public.products
  for each row execute procedure public.sanitize_product_slug();

revoke all on function public.sanitize_product_slug() from public, anon, authenticated;


-- ------------------------------------------------------------
-- 2. PROFILES  (perfil de usuario + ventaja de socio)
-- ------------------------------------------------------------
create table if not exists public.profiles (
  id                      uuid primary key references auth.users(id) on delete cascade,
  full_name               text,
  nif_cif                 text,
  is_member               boolean not null default true,
  member_discount_percent int     not null default 10,
  created_at              timestamptz not null default now()
);

alter table public.profiles
  add column if not exists nif_cif text;

alter table public.profiles enable row level security;

drop policy if exists "Users can view their own profile" on public.profiles;
create policy "Users can view their own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Desde cliente el usuario solo puede editar su nombre y NIF/CIF (nunca is_member ni member_discount_percent).
revoke update on table public.profiles from anon, authenticated;
grant update (full_name, nif_cif) on table public.profiles to authenticated;

-- Crea automaticamente el perfil al registrarse un usuario nuevo.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  v_nif_cif text;
begin
  v_nif_cif := nullif(
    upper(regexp_replace(trim(coalesce(new.raw_user_meta_data ->> 'nif_cif', '')), '[\s-]+', '', 'g')),
    ''
  );

  insert into public.profiles (id, full_name, nif_cif)
  values (
    new.id,
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), ''),
    v_nif_cif
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

revoke all on function public.handle_new_user() from public, anon, authenticated, service_role;


-- ------------------------------------------------------------
-- 3. ORDERS + ORDER_ITEMS  (pedidos)
--    Sin estas tablas el pago con Stripe falla por completo.
-- ------------------------------------------------------------
create table if not exists public.orders (
  id                         uuid primary key default gen_random_uuid(),
  user_id                    uuid references auth.users(id),
  stripe_checkout_session_id text unique,
  stripe_payment_intent_id   text,
  status                     text not null default 'pending',
  subtotal_cents             int  not null,
  discount_cents             int  not null default 0,
  total_cents                int  not null,
  currency                   text not null default 'eur',
  shipping_address           jsonb,
  customer_email             text,
  created_at                 timestamptz not null default now()
);

-- Codigo de descuento usado en el pedido (null si no se aplico ninguno).
alter table public.orders
  add column if not exists discount_code text;

create table if not exists public.order_items (
  id               uuid primary key default gen_random_uuid(),
  order_id         uuid not null references public.orders(id) on delete cascade,
  product_id       uuid references public.products(id),
  product_name     text not null,
  unit_price_cents int  not null,
  quantity         int  not null
);

alter table public.orders      enable row level security;
alter table public.order_items enable row level security;

create index if not exists orders_user_id_created_at_idx
  on public.orders (user_id, created_at desc);

create index if not exists order_items_order_id_idx
  on public.order_items (order_id);

create index if not exists order_items_product_id_idx
  on public.order_items (product_id);

-- Cada usuario solo ve sus propios pedidos. Las escrituras las hace
-- el servidor con la service-role key (que ignora RLS), por eso aqui
-- no hay politicas de insert/update a proposito.
drop policy if exists "Users can view their own orders" on public.orders;
create policy "Users can view their own orders"
  on public.orders for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can view their own order items" on public.order_items;
create policy "Users can view their own order items"
  on public.order_items for select
  to authenticated
  using (
    exists (
      select 1 from public.orders
      where orders.id = order_items.order_id
        and orders.user_id = (select auth.uid())
    )
  );


-- ------------------------------------------------------------
-- 4. Descuento de stock al confirmar el pago (webhook de Stripe)
-- ------------------------------------------------------------
create or replace function public.decrement_product_stock(
  p_product_id uuid,
  p_quantity   int
)
returns void
language sql
security definer set search_path = public
as $$
  update public.products
  set stock = greatest(stock - p_quantity, 0)
  where id = p_product_id;
$$;

create or replace function public.increment_product_stock(
  p_product_id uuid,
  p_quantity   int
)
returns void
language sql
security definer set search_path = public
as $$
  update public.products
  set stock = stock + p_quantity
  where id = p_product_id;
$$;

-- Estas funciones modifican stock con SECURITY DEFINER: solo puede ejecutarlas el backend (service_role).
revoke all on function public.decrement_product_stock(uuid, int) from public, anon, authenticated;
grant execute on function public.decrement_product_stock(uuid, int) to service_role;

revoke all on function public.increment_product_stock(uuid, int) from public, anon, authenticated;
grant execute on function public.increment_product_stock(uuid, int) to service_role;


-- ------------------------------------------------------------
-- 5. DISCOUNT_CODES (Codigos fisicos de tarjeta)
--    Cada codigo se puede usar solo una vez. is_used se pone
--    a true en el webhook de Stripe al confirmar el pago.
--    Sin politicas de SELECT publicas: solo el servidor
--    con service_role puede leerlos (ignora RLS).
-- ------------------------------------------------------------
create table if not exists public.discount_codes (
  code        text primary key,
  percent     int  not null default 10,
  is_used     boolean not null default false,
  created_at  timestamptz not null default now()
);

alter table public.discount_codes enable row level security;

insert into public.discount_codes (code, percent) values
  ('LUX-A2B4', 10),
  ('LUX-C7D3', 10),
  ('LUX-E5F8', 10),
  ('LUX-G9H2', 10),
  ('LUX-J4K6', 10),
  ('LUX-L3M7', 10),
  ('LUX-N8P2', 10),
  ('LUX-Q5R9', 10),
  ('LUX-S6T1', 10),
  ('LUX-U4V7', 10),
  ('LUX-W3X8', 10),
  ('LUX-Y2Z5', 10),
  ('LUX-B6C9', 10),
  ('LUX-D4E3', 10),
  ('LUX-F7G1', 10),
  ('LUX-H5J8', 10),
  ('LUX-K2L6', 10),
  ('LUX-M9N4', 10),
  ('LUX-P3Q7', 10),
  ('LUX-R8S2', 10),
  ('LUX-T5U9', 10),
  ('LUX-V1W6', 10),
  ('LUX-X4Y3', 10),
  ('LUX-Z7A9', 10),
  ('LUX-B2D8', 10),
  ('LUX-E6G4', 10),
  ('LUX-H3K7', 10),
  ('LUX-J9L2', 10),
  ('LUX-M5N8', 10),
  ('LUX-P4Q3', 10),
  ('LUX-R6S9', 10),
  ('LUX-T2U5', 10),
  ('LUX-V8W1', 10),
  ('LUX-X7Y4', 10),
  ('LUX-Z3A6', 10),
  ('LUX-B9C2', 10),
  ('LUX-D5E7', 10),
  ('LUX-F4G8', 10),
  ('LUX-H6J3', 10),
  ('LUX-K8L5', 10),
  ('LUX-M2N9', 10),
  ('LUX-P7Q4', 10),
  ('LUX-R3S6', 10),
  ('LUX-T9U2', 10),
  ('LUX-V5W8', 10),
  ('LUX-X1Y6', 10),
  ('LUX-Z4A7', 10),
  ('LUX-B8C5', 10),
  ('LUX-D3E9', 10),
  ('LUX-F6G2', 10)
on conflict (code) do nothing;


-- ------------------------------------------------------------
-- 6. EVENTS + EVENT_REGISTRATIONS (Eventos y registro de invitados)
-- ------------------------------------------------------------
create table if not exists public.events (
  id                uuid primary key default gen_random_uuid(),
  slug              text unique not null,
  title             text not null,
  description       text,
  target_audience   text,
  event_date        timestamptz not null,
  location_name     text not null,
  location_address  text not null,
  instagram_handles text[] not null default '{}',
  features_included text[] not null default '{}',
  capacity          int not null default 30,
  active            boolean not null default true,
  created_at        timestamptz not null default now()
);

create table if not exists public.event_registrations (
  id                uuid primary key default gen_random_uuid(),
  event_id          uuid not null references public.events(id) on delete cascade,
  full_name         text not null,
  phone             text not null,
  instagram_handle  text not null,
  created_at        timestamptz not null default now(),
  constraint unique_event_phone unique(event_id, phone)
);

alter table public.events enable row level security;
alter table public.event_registrations enable row level security;

-- Lectura pública de eventos activos
drop policy if exists "Events are publicly readable" on public.events;
create policy "Events are publicly readable"
  on public.events for select
  to anon, authenticated
  using (active = true);

create index if not exists events_active_event_date_idx
  on public.events (event_date asc)
  where active = true;

-- Las inscripciones NO son de lectura pública por privacidad y RGPD.
-- Solo el servidor mediante service_role puede insertar o leer registros.

-- Evento inaugural Essentia Lux x Corpore10 (idempotente)
insert into public.events (
  slug,
  title,
  description,
  target_audience,
  event_date,
  location_name,
  location_address,
  instagram_handles,
  features_included,
  capacity,
  active
) values (
  'esculpe-tu-mejor-version-corpore10',
  'Esculpe tu Mejor Versión: Open Day Essentia x Corpore',
  'Un evento exclusivo donde el entrenamiento de alto rendimiento y la medicina estética avanzada se unen para transformar tu bienestar.',
  'Invitación exclusiva para personas interesadas en entrenar en Corpore10 y tratamientos de medicina estética y dermocosmética ofertados por Essentia Lux Aesthetic Medicine.',
  '2026-11-28 10:00:00+01',
  'Gimnasio Corpore10 Cross Training',
  'Polígono Cros, 38D (junto a Makro), 39600 Maliaño (Camargo), Cantabria',
  array['essentialux_am', 'corpore10cantabria'],
  array[
    'Presentación de la alianza exclusiva',
    'Catering para invitados y colaboradores',
    'Evento y degustación de vinos',
    'Procedimientos y demostraciones en vivo',
    'Charla sobre la importancia del deporte y cuidados médico-estéticos',
    'Presentación de portafolios Essentia Lux y Corpore10',
    'Plan especial de beneficios mutuos para clientes',
    'Detalles y sorpresas exclusivas para invitados'
  ],
  30,
  true
)
on conflict (slug) do update set
  title = excluded.title,
  description = excluded.description,
  target_audience = excluded.target_audience,
  event_date = excluded.event_date,
  location_name = excluded.location_name,
  location_address = excluded.location_address,
  instagram_handles = excluded.instagram_handles,
  features_included = excluded.features_included,
  capacity = excluded.capacity,
  active = excluded.active;


-- ------------------------------------------------------------
-- 7. Alta/actualizacion idempotente de nuevos productos dermocosmeticos
--    IMPORTANTE: Si usan imagenes locales (/NAQUA Q1 SERUM.png, etc.),
--    asegurate de haber subido esas imagenes a GitHub/Vercel ANTES de
--    ejecutar este bloque en produccion con active = true.
-- ------------------------------------------------------------
do $$
declare
  rec record;
begin
  for rec in
    select * from (
      values
        (
          'q1-serum-peptide-lift',
          'q1 serum peptide lift',
          'SERUM',
          5000,
          'eur',
          '/NAQUA Q1 SERUM.png',
          10,
          true,
          E'Q1 Serum Peptide Lift (15 ml)\nSérum concentrado de efecto lifting formulado con Hydro-Light (88%), niacinamida (5%), biopolímeros vegetales tensores, Palmitoyl Tetrapéptido-7, ácido hialurónico de bajo peso molecular y pantenol. Redefine, reafirma y tensa la piel, potenciando la síntesis de colágeno para aportar firmeza, elasticidad e hidratación profunda en pieles maduras o con signos de flacidez. Aplicar 2-3 gotas mañana y/o noche en rostro, cuello y escote.'
        ),
        (
          'age-element-firming-cream',
          'age element® firming cream',
          'CREMA',
          8200,
          'eur',
          '/age_element_firming_cream.jpg',
          10,
          true,
          E'Age Element® Firming cream (50 ml)\nCrema facial reafirmante indicada para el tratamiento de la flacidez en rostro, cuello y escote en todo tipo de pieles. Su fórmula con [meso]epigen system™, extracto de lupino, lipopéptido kyotorfina y péptidos tensores incrementa los niveles de colágeno y elastina, aportando tersura, elasticidad y ayudando a redefinir el óvalo facial. Aplicar mañana y noche sobre la piel limpia y seca.'
        ),
        (
          'q12-exoretinal-skin-tone-plus',
          'q12+ exoRetinal skin tone plus',
          'CREMA',
          12900,
          'eur',
          '/Naqua-Q12.jpg',
          10,
          true,
          E'Q12+ ExoRetinal Skin Tone Plus (50 ml)\nEmulsión antiedad con acción despigmentante formulada con retinol y retinal, indicada para pieles con manchas, tono apagado o irregular, melasma o hiperpigmentación postinflamatoria. Ayuda a difuminar manchas, iluminar la piel, suavizar arrugas, reafirmar y prevenir los signos de la edad. Aplicar solo por la noche en rostro, cuello y escote de forma progresiva y usar protección solar durante el día.'
        )
    ) as t(slug, name, category, price_cents, currency, image_url, stock, active, description)
  loop
    update public.products
    set
      name = rec.name,
      category = rec.category,
      price_cents = rec.price_cents,
      currency = rec.currency,
      image_url = rec.image_url,
      active = rec.active,
      description = rec.description
    where lower(trim(slug)) = rec.slug;

    if not found then
      insert into public.products (
        slug,
        name,
        category,
        price_cents,
        currency,
        image_url,
        stock,
        active,
        description
      ) values (
        rec.slug,
        rec.name,
        rec.category,
        rec.price_cents,
        rec.currency,
        rec.image_url,
        rec.stock,
        rec.active,
        rec.description
      );
    end if;
  end loop;
end $$;