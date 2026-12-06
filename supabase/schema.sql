-- Schema do app TODO (Controle financeiro pessoal)
-- Execute este arquivo no SQL Editor do Supabase.

-- 1. Perfis de usuários
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null default '',
  avatar_path text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Impede alteração da coluna role por usuários comuns via API
revoke update on public.profiles from authenticated;
grant update (nome, avatar_path) on public.profiles to authenticated;

create policy "Usuário visualiza o próprio perfil"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

create policy "Usuário atualiza apenas nome e avatar do próprio perfil"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select p.role from public.profiles p where p.id = auth.uid())
  );

create or replace function public.prevent_profile_role_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is not null and new.role is distinct from old.role then
    raise exception 'Não é permitido alterar o perfil de acesso.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_profile_role_change on public.profiles;
create trigger trg_prevent_profile_role_change
  before update on public.profiles
  for each row
  execute function public.prevent_profile_role_change();

-- Trigger para criar perfil automaticamente no cadastro
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, nome, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'nome'), ''), 'Usuário'),
    'user'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- 2. Transações (valores sempre em centavos inteiros positivos)
create table if not exists public.transacoes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  descricao text not null check (char_length(trim(descricao)) > 0 and char_length(descricao) <= 120),
  valor_centavos integer not null check (valor_centavos > 0),
  tipo text not null check (tipo in ('receita', 'despesa')),
  categoria text not null check (char_length(trim(categoria)) > 0),
  data date not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_transacoes_user_data on public.transacoes (user_id, data desc);

alter table public.transacoes enable row level security;

create policy "Usuário acessa apenas as próprias transações"
  on public.transacoes
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. Metas de reserva (valores em centavos)
create table if not exists public.metas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  titulo text not null check (char_length(trim(titulo)) > 0 and char_length(titulo) <= 80),
  valor_alvo_centavos integer not null check (valor_alvo_centavos > 0),
  valor_atual_centavos integer not null default 0 check (valor_atual_centavos >= 0),
  prazo date not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_metas_user_prazo on public.metas (user_id, prazo asc);

alter table public.metas enable row level security;

create policy "Usuário acessa apenas as próprias metas"
  on public.metas
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 4. Orçamentos mensais por categoria (valores em centavos)
create table if not exists public.orcamentos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  categoria text not null check (char_length(trim(categoria)) > 0),
  mes text not null check (mes ~ '^\d{4}-\d{2}$'),
  limite_centavos integer not null check (limite_centavos > 0),
  created_at timestamptz not null default now(),
  unique (user_id, categoria, mes)
);

create index if not exists idx_orcamentos_user_mes on public.orcamentos (user_id, mes);

alter table public.orcamentos enable row level security;

create policy "Usuário acessa apenas os próprios orçamentos"
  on public.orcamentos
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 5. Carteira de investimentos (preço médio em centavos)
create table if not exists public.carteira (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  ticker text not null check (char_length(trim(ticker)) > 0 and char_length(ticker) <= 12),
  quantidade numeric(14, 4) not null check (quantidade > 0),
  preco_medio_centavos integer not null check (preco_medio_centavos > 0),
  created_at timestamptz not null default now(),
  unique (user_id, ticker)
);

create index if not exists idx_carteira_user on public.carteira (user_id, ticker asc);

alter table public.carteira enable row level security;

create policy "Usuário acessa apenas a própria carteira"
  on public.carteira
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 6. Funções administrativas (apenas métricas agregadas)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

create or replace function public.admin_metricas()
returns table (
  total_usuarios bigint,
  total_transacoes bigint,
  novos_usuarios_7d bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Acesso negado: apenas administradores podem consultar métricas.';
  end if;

  return query
  select
    (select count(*) from public.profiles)::bigint as total_usuarios,
    (select count(*) from public.transacoes)::bigint as total_transacoes,
    (select count(*) from public.profiles where created_at >= now() - interval '7 days')::bigint as novos_usuarios_7d;
end;
$$;

revoke all on function public.admin_metricas() from public;
grant execute on function public.admin_metricas() to authenticated;

-- 7. Bucket privado "avatars" (máx. 2 MB; apenas jpeg, png e webp)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  false,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Usuário lê apenas os próprios avatares"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Usuário envia avatares apenas para a própria pasta"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Usuário atualiza apenas os próprios avatares"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Usuário remove apenas os próprios avatares"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
