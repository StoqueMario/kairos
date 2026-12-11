// TMDB (themoviedb.org): grátis para uso não comercial, exige crédito ao TMDB (está no rodapé de Filmes).
// Token: themoviedb.org > Configurações > API > "API Read Access Token" → VITE_TMDB_TOKEN.
const TOKEN = import.meta.env.VITE_TMDB_TOKEN as string | undefined
export const tmdbAtivo = !!TOKEN

export interface ResultadoTmdb {
  id: number
  titulo: string
  ano: number | null
  tipo: 'filme' | 'serie'
  poster_url: string | null
}

interface Bruto {
  id: number; media_type: string; title?: string; name?: string
  release_date?: string; first_air_date?: string; poster_path?: string | null
}

export async function buscarTmdb(q: string): Promise<ResultadoTmdb[]> {
  const url = `https://api.themoviedb.org/3/search/multi?query=${encodeURIComponent(q)}&language=pt-BR&include_adult=false`
  const r = await fetch(url, { headers: { Authorization: `Bearer ${TOKEN}` } })
  if (!r.ok) throw new Error(`TMDB ${r.status}`)
  const { results } = (await r.json()) as { results: Bruto[] }
  return results
    .filter((x) => x.media_type === 'movie' || x.media_type === 'tv')
    .slice(0, 8)
    .map((x) => {
      const data = x.release_date || x.first_air_date
      return {
        id: x.id,
        titulo: x.title ?? x.name ?? '',
        ano: data ? +data.slice(0, 4) : null,
        tipo: x.media_type === 'movie' ? 'filme' : 'serie',
        poster_url: x.poster_path ? `https://image.tmdb.org/t/p/w342${x.poster_path}` : null,
      }
    })
}
