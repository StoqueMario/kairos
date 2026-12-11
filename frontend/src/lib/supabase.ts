import { createClient, type Session } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
)

export type Quem = 'yasmin' | 'mario'
export const NOME: Record<Quem, string> = { yasmin: 'Yasmin', mario: 'Mário' }

// ponytail: sem tipos gerados do banco; casts "as never" nos inserts/updates. Gere os tipos se o schema crescer.
// Desembrulha { data, error } do supabase-js para o React Query tratar erro.
export async function q<T>(p: PromiseLike<{ data: T | null; error: unknown }>): Promise<T> {
  const { data, error } = await p
  if (error) throw error
  return data as T
}

/** undefined = carregando, null = deslogado */
export function useSession() {
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])
  return session
}

/** Quem está logado: 'yasmin' | 'mario' (via tabela perfis). */
export function useMe() {
  const { data } = useQuery({
    queryKey: ['me'],
    staleTime: Infinity,
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser()
      const p = await q<{ quem: string } | null>(supabase.from('perfis').select('quem').eq('user_id', u.user?.id ?? '').maybeSingle())
      return (p?.quem ?? null) as Quem | null
    },
  })
  return data ?? null
}

/** URL temporária para arquivo do bucket privado. */
export function useSignedUrl(path: string | undefined) {
  const { data } = useQuery({
    queryKey: ['signed', path],
    enabled: !!path,
    staleTime: 50 * 60_000,
    queryFn: () => q(supabase.storage.from('kairos').createSignedUrl(path!, 3600)).then((d) => d.signedUrl),
  })
  return data
}

export async function uploadArquivo(pasta: string, file: File) {
  const ext = file.name.split('.').pop() ?? 'bin'
  const path = `${pasta}/${crypto.randomUUID()}.${ext}`
  await q(supabase.storage.from('kairos').upload(path, file))
  return path
}

/** Lista + insert/update/delete de uma tabela, invalidando o cache. */
export function useTabela<T extends { id: string }>(tabela: string, ordem = 'created_at', asc = false) {
  const qc = useQueryClient()
  const refresh = () => qc.invalidateQueries({ queryKey: [tabela] })
  const onError = () => toast.error('Deu ruim ao salvar')
  const lista = useQuery<T[]>({
    queryKey: [tabela],
    queryFn: () => q(supabase.from(tabela).select('*').order(ordem, { ascending: asc })),
  })
  const add = useMutation({ mutationFn: (v: Partial<T>) => q(supabase.from(tabela).insert(v as never)), onSuccess: refresh, onError })
  const upd = useMutation({
    mutationFn: ({ id, ...v }: Partial<T> & { id: string }) => q(supabase.from(tabela).update(v as never).eq('id', id)),
    onSuccess: refresh,
    onError,
  })
  const del = useMutation({ mutationFn: (id: string) => q(supabase.from(tabela).delete().eq('id', id)), onSuccess: refresh, onError })
  return { itens: lista.data ?? [], carregando: lista.isPending, add, upd, del }
}
