-- Kairos · schema do Supabase
-- Rode inteiro no SQL Editor do projeto. Idempotente: pode rodar de novo.
-- Depois: Authentication > Providers > Email: desligue "Allow new users to sign up",
-- crie as 2 contas em Authentication > Users e rode o bloco "perfis" no fim.

create table if not exists perfis (
  user_id uuid primary key references auth.users on delete cascade,
  quem text not null unique check (quem in ('yasmin', 'mario'))
);

create table if not exists roles (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  tipo text not null check (tipo in ('restaurante', 'passeio')),
  categoria text,            -- japonesa, kart, museu...
  cidade text,
  endereco text,
  maps_url text,
  notas text,
  feito boolean not null default false,
  feito_em date,
  nota_yasmin smallint check (nota_yasmin between 1 and 5),  -- estrelas
  nota_mario  smallint check (nota_mario  between 1 and 5),
  created_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists filmes (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  tipo text not null default 'filme' check (tipo in ('filme', 'serie')),
  ano int,
  onde_assistir text,
  poster_url text,
  status text not null default 'quero ver' check (status in ('quero ver', 'assistindo', 'assistimos')),
  nota_yasmin smallint check (nota_yasmin between 1 and 5),  -- estrelas
  nota_mario  smallint check (nota_mario  between 1 and 5),
  comentario text,
  assistido_em date,
  created_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists cartas (
  id uuid primary key default gen_random_uuid(),
  titulo text,
  descricao text,
  path text not null,        -- caminho no bucket "kairos"
  tipo_arquivo text not null check (tipo_arquivo in ('image', 'pdf')),
  data text,                 -- data escrita na carta (livre)
  created_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists fotos (
  id uuid primary key default gen_random_uuid(),
  path text not null,
  legenda text,
  evento text,
  tirada_em date,
  created_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists desejos (
  id uuid primary key default gen_random_uuid(),
  texto text not null,
  feito boolean not null default false,
  categoria text not null default 'outro',
  created_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists metas (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  descricao text,
  progresso int not null default 0 check (progresso between 0 and 100),
  feita boolean not null default false,
  prazo date,
  emoji text default '🎯',
  created_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now()
);

-- RLS: só quem está em "perfis" (vocês dois) lê e escreve. Qualquer outra conta
-- (ex.: signup esquecido ligado) e anônimo não veem nada.
create or replace function is_casal() returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from perfis where user_id = auth.uid())
$$;

-- perfis: só leitura pelo site; muda-se apenas pelo SQL Editor.
alter table perfis enable row level security;
drop policy if exists casal on perfis;
drop policy if exists perfis_read on perfis;
create policy perfis_read on perfis for select to authenticated using (is_casal());

do $$
declare t text;
begin
  foreach t in array array['roles','filmes','cartas','fotos','desejos','metas'] loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists casal on %I', t);
    execute format('create policy casal on %I for all to authenticated using (is_casal()) with check (is_casal())', t);
  end loop;
end $$;

-- Storage: bucket privado para cartas e fotos
insert into storage.buckets (id, name, public)
values ('kairos', 'kairos', false)
on conflict (id) do nothing;

drop policy if exists "kairos casal" on storage.objects;
create policy "kairos casal" on storage.objects for all to authenticated
  using (bucket_id = 'kairos' and is_casal()) with check (bucket_id = 'kairos' and is_casal());

-- perfis: troque os emails e rode depois de criar as contas
-- insert into perfis (user_id, quem)
-- select id, case email when 'EMAIL_DA_YASMIN' then 'yasmin' when 'EMAIL_DO_MARIO' then 'mario' end
-- from auth.users where email in ('EMAIL_DA_YASMIN', 'EMAIL_DO_MARIO')
-- on conflict (user_id) do update set quem = excluded.quem;
