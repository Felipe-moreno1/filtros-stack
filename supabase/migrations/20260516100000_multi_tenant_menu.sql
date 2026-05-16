-- ============================================================
-- MENU SAAS · Esquema multi-tenant desde cero
-- Ejecutar en Supabase SQL Editor (proyecto vacío)
-- ============================================================

create extension if not exists "pgcrypto";

-- ─── PERFILES (vinculado a auth.users) ───────────────────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  is_superadmin boolean not null default false,
  created_at timestamptz not null default now()
);

-- ─── TENANTS (restaurantes) ──────────────────────────────────
create table public.tenants (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  tagline text,
  logo_url text,
  banner_url text,
  primary_color text not null default '#059669',
  accent_color text not null default '#047857',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint tenants_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

create index tenants_active_slug_idx on public.tenants (slug) where is_active = true;

-- ─── MEMBRESÍAS (panel admin on/off en tiempo real) ──────────
create table public.memberships (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null unique references public.tenants (id) on delete cascade,
  is_active boolean not null default false,
  plan text not null default 'standard',
  started_at timestamptz,
  expires_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index memberships_active_idx on public.memberships (tenant_id) where is_active = true;

-- Helper: membresía vigente (activa + no expirada)
create or replace function public.membership_is_active(p_tenant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.memberships m
    where m.tenant_id = p_tenant_id
      and m.is_active = true
      and (m.expires_at is null or m.expires_at > now())
  );
$$;

-- ─── CONFIGURACIÓN POR TENANT ────────────────────────────────
create table public.tenant_settings (
  tenant_id uuid primary key references public.tenants (id) on delete cascade,
  currency text not null default 'EUR',
  locale text not null default 'es-ES',
  show_allergens boolean not null default true,
  show_prices boolean not null default true,
  meta_title text,
  meta_description text,
  updated_at timestamptz not null default now()
);

-- ─── MIEMBROS DEL TENANT (editores con membresía) ────────────
create table public.tenant_members (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'owner' check (role in ('owner', 'editor')),
  created_at timestamptz not null default now(),
  unique (tenant_id, user_id)
);

-- ─── CATEGORÍAS ──────────────────────────────────────────────
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants (id) on delete cascade,
  name text not null,
  slug text not null,
  sort_order int not null default 0,
  is_visible boolean not null default true,
  unique (tenant_id, slug)
);

create index categories_tenant_order_idx on public.categories (tenant_id, sort_order);

-- ─── PLATOS ──────────────────────────────────────────────────
create table public.menu_items (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants (id) on delete cascade,
  category_id uuid not null references public.categories (id) on delete cascade,
  name text not null,
  slug text not null,
  description text,
  price_cents int not null check (price_cents >= 0),
  currency text not null default 'EUR',
  image_url text,
  image_path text,
  is_available boolean not null default true,
  is_featured boolean not null default false,
  sort_order int not null default 0,
  allergens text[],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, slug),
  constraint menu_items_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

create index menu_items_tenant_idx on public.menu_items (tenant_id, category_id, sort_order);

-- ─── TRIGGERS updated_at ───────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger tenants_updated_at before update on public.tenants
  for each row execute function public.set_updated_at();
create trigger memberships_updated_at before update on public.memberships
  for each row execute function public.set_updated_at();
create trigger menu_items_updated_at before update on public.menu_items
  for each row execute function public.set_updated_at();

-- Auto-crear settings + membership al crear tenant
create or replace function public.handle_new_tenant()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.tenant_settings (tenant_id) values (new.id);
  insert into public.memberships (tenant_id, is_active) values (new.id, false);
  return new;
end;
$$;

create trigger on_tenant_created after insert on public.tenants
  for each row execute function public.handle_new_tenant();

-- Perfil al registrarse
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ─── HELPERS RLS ─────────────────────────────────────────────
create or replace function public.is_superadmin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select p.is_superadmin from public.profiles p where p.id = auth.uid()),
    false
  );
$$;

create or replace function public.is_tenant_member(p_tenant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.tenant_members tm
    where tm.tenant_id = p_tenant_id and tm.user_id = auth.uid()
  );
$$;

create or replace function public.can_manage_tenant(p_tenant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_superadmin()
    or (
      public.is_tenant_member(p_tenant_id)
      and public.membership_is_active(p_tenant_id)
    );
$$;

-- ─── RLS ─────────────────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.tenants enable row level security;
alter table public.memberships enable row level security;
alter table public.tenant_settings enable row level security;
alter table public.tenant_members enable row level security;
alter table public.categories enable row level security;
alter table public.menu_items enable row level security;

-- PROFILES
create policy "profiles_read_own" on public.profiles for select
  using (auth.uid() = id or public.is_superadmin());
create policy "profiles_update_own" on public.profiles for update
  using (auth.uid() = id or public.is_superadmin());

-- TENANTS: lectura pública si activo; escritura superadmin o miembro con membresía
create policy "tenants_public_read" on public.tenants for select
  using (is_active = true or public.is_superadmin() or public.is_tenant_member(id));
create policy "tenants_manage" on public.tenants for all
  using (public.can_manage_tenant(id))
  with check (public.can_manage_tenant(id));
create policy "tenants_superadmin_insert" on public.tenants for insert
  with check (public.is_superadmin());

-- MEMBERSHIPS: solo superadmin modifica; miembros leen la suya
create policy "memberships_read" on public.memberships for select
  using (public.is_superadmin() or public.is_tenant_member(tenant_id));
create policy "memberships_superadmin_all" on public.memberships for all
  using (public.is_superadmin())
  with check (public.is_superadmin());

-- TENANT_SETTINGS
create policy "settings_public_read" on public.tenant_settings for select
  using (
    exists (select 1 from public.tenants t where t.id = tenant_id and t.is_active = true)
    or public.is_superadmin()
    or public.is_tenant_member(tenant_id)
  );
create policy "settings_manage" on public.tenant_settings for all
  using (public.can_manage_tenant(tenant_id))
  with check (public.can_manage_tenant(tenant_id));

-- TENANT_MEMBERS
create policy "tenant_members_read" on public.tenant_members for select
  using (public.is_superadmin() or user_id = auth.uid());
create policy "tenant_members_superadmin" on public.tenant_members for all
  using (public.is_superadmin())
  with check (public.is_superadmin());

-- CATEGORIES
create policy "categories_public_read" on public.categories for select
  using (
    is_visible = true
    and exists (select 1 from public.tenants t where t.id = tenant_id and t.is_active = true)
  );
create policy "categories_manage" on public.categories for all
  using (public.can_manage_tenant(tenant_id))
  with check (public.can_manage_tenant(tenant_id));

-- MENU_ITEMS
create policy "items_public_read" on public.menu_items for select
  using (
    is_available = true
    and exists (select 1 from public.tenants t where t.id = tenant_id and t.is_active = true)
  );
create policy "items_manage" on public.menu_items for all
  using (public.can_manage_tenant(tenant_id))
  with check (public.can_manage_tenant(tenant_id));

-- ─── STORAGE (solo WebP) ─────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'menu-images',
  'menu-images',
  true,
  5242880,
  array['image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Lectura pública de imágenes del menú
create policy "menu_images_public_read" on storage.objects for select
  using (bucket_id = 'menu-images');

-- Subida: superadmin o miembro con membresía activa en ese tenant
-- Path: {tenant_slug}/{category_slug}/{item_slug}.webp
create policy "menu_images_upload" on storage.objects for insert
  with check (
    bucket_id = 'menu-images'
    and (storage.extension(name) = 'webp')
    and (
      public.is_superadmin()
      or exists (
        select 1
        from public.tenants t
        join public.tenant_members tm on tm.tenant_id = t.id
        where tm.user_id = auth.uid()
          and public.membership_is_active(t.id)
          and (storage.foldername(name))[1] = t.slug
      )
    )
  );

create policy "menu_images_update" on storage.objects for update
  using (
    bucket_id = 'menu-images'
    and (
      public.is_superadmin()
      or exists (
        select 1 from public.tenants t
        join public.tenant_members tm on tm.tenant_id = t.id
        where tm.user_id = auth.uid()
          and public.membership_is_active(t.id)
          and (storage.foldername(name))[1] = t.slug
      )
    )
  );

create policy "menu_images_delete" on storage.objects for delete
  using (
    bucket_id = 'menu-images'
    and (
      public.is_superadmin()
      or exists (
        select 1 from public.tenants t
        join public.tenant_members tm on tm.tenant_id = t.id
        where tm.user_id = auth.uid()
          and public.membership_is_active(t.id)
          and (storage.foldername(name))[1] = t.slug
      )
    )
  );

-- ─── SEED DEMO ───────────────────────────────────────────────
insert into public.tenants (slug, name, tagline, primary_color, accent_color, logo_url, banner_url)
values (
  'la-cocina',
  'La Cocina Urbana',
  'Escanea y pide desde tu mesa',
  '#c2410c',
  '#9a3412',
  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=200&h=200&fit=crop',
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&h=600&fit=crop'
);

-- Activar membresía demo (panel admin visible para pruebas)
update public.memberships
set is_active = true, started_at = now(), plan = 'demo'
where tenant_id = (select id from public.tenants where slug = 'la-cocina');

with t as (select id from public.tenants where slug = 'la-cocina')
insert into public.categories (tenant_id, name, slug, sort_order)
select t.id, v.name, v.slug, v.ord from t,
(values
  ('Entrantes', 'entrantes', 1),
  ('Principales', 'principales', 2),
  ('Postres', 'postres', 3),
  ('Bebidas', 'bebidas', 4)
) as v(name, slug, ord);

with
  t as (select id from public.tenants where slug = 'la-cocina'),
  c as (select c.id, c.slug from public.categories c join t on c.tenant_id = t.id)
insert into public.menu_items (
  tenant_id, category_id, name, slug, description, price_cents, image_url, is_featured, sort_order, allergens
)
select
  (select id from t), c.id, v.name, v.slug, v.description, v.price, v.img, v.featured, v.ord, v.allergens
from c
join (values
  ('entrantes', 'Croquetas caseras', 'croquetas-caseras', 'Jamón ibérico y bechamel', 850,
   'https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=400&h=400&fit=crop', true, 1, array['gluten','lacteos']),
  ('entrantes', 'Ensalada mediterránea', 'ensalada-mediterranea', 'Tomate, burrata y albahaca', 1090,
   'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=400&fit=crop', false, 2, array['lacteos']),
  ('principales', 'Burger smash', 'burger-smash', 'Doble carne, cheddar y salsa secreta', 1490,
   'https://images.unsplash.com/photo-1568901345075-4c665aeb4b02?w=400&h=400&fit=crop', true, 1, array['gluten','lacteos']),
  ('principales', 'Risotto de setas', 'risotto-setas', 'Parmesano y trufa', 1650,
   'https://images.unsplash.com/photo-1476124369491-e4674b2b7689?w=400&h=400&fit=crop', false, 2, array['lacteos']),
  ('postres', 'Tarta de queso', 'tarta-queso', 'Coullis de frutos rojos', 690,
   'https://images.unsplash.com/photo-1533134242443-7d0fdd066c43?w=400&h=400&fit=crop', false, 1, array['gluten','lacteos']),
  ('bebidas', 'Limonada artesanal', 'limonada-artesanal', 'Menta y jengibre', 450, null, false, 1, null)
) as v(cat_slug, name, slug, description, price, img, featured, ord, allergens)
  on c.slug = v.cat_slug;

-- Crear superadmin manualmente después del primer registro:
-- update public.profiles set is_superadmin = true where email = 'tu@email.com';
