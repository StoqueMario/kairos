import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'framer-motion'
import { X, Clapperboard } from 'lucide-react'
import { useMe, useTabela, type Quem } from '../lib/supabase'
import { buscarTmdb, tmdbAtivo, type ResultadoTmdb } from '../lib/tmdb'
import PageHeader from '../components/PageHeader'
import Carregando from '../components/Carregando'
import Sabres from '../components/Sabres'
import { Abas, Busca, FiltroPeriodo, Modal, Estrelas, NotaDupla } from '../components/ui'
import { noPeriodo, type Periodo } from '../lib/periodo'
import { mediaNotas } from '../lib/notas'

/*
 * Card e skeleton dos filmes:
 * From Uiverse.io by Ykingdev - https://uiverse.io/Ykingdev/short-starfish-97
 * MIT License, Copyright (c) Ykingdev (Ykingdev), Ykingdev (Ykingdev)
 * Adaptado: Tailwind virou CSS (features.css, .fcard), estrelas em vinho no lugar do amarelo.
 */
const ESTRELA = 'M9.049 2.927c.3-.916 1.603-.916 1.902 0l1.286 3.953a1.5 1.5 0 001.421 1.033h4.171c.949 0 1.341 1.154.577 1.715l-3.38 2.458a1.5 1.5 0 00-.54 1.659l1.286 3.953c.3.916-.757 1.67-1.539 1.145l-3.38-2.458a1.5 1.5 0 00-1.76 0l-3.38 2.458c-.782.525-1.838-.229-1.539-1.145l1.286-3.953a1.5 1.5 0 00-.54-1.659l-3.38-2.458c-.764-.561-.372-1.715.577-1.715h4.171a1.5 1.5 0 001.421-1.033l1.286-3.953z'

function MediaEstrelas({ media }: { media: number | null }) {
  const cheias = media == null ? 0 : Math.round(media)
  return (
    <div className="fcard-estrelas" role="img" aria-label={media == null ? 'Sem nota ainda' : `Média ${media.toFixed(1).replace('.', ',')} de 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <svg key={n} viewBox="0 0 20 20" fill="currentColor" className={n <= cheias ? 'is-cheia' : ''} aria-hidden><path d={ESTRELA} /></svg>
      ))}
    </div>
  )
}

function FilmeSkeleton() {
  return (
    <div className="fcard fcard--skeleton" aria-hidden>
      <div className="fcard-linha">
        <div className="fcard-skel" style={{ width: 80, height: 16 }} />
        <div className="fcard-skel" style={{ width: 40 }} />
      </div>
      <div className="fcard-linha">
        <div className="fcard-skel" style={{ width: 160 }} />
        <MediaEstrelas media={null} />
      </div>
      <div className="fcard-skel" style={{ width: '100%', height: 80 }} />
    </div>
  )
}

type Status = 'quero ver' | 'assistindo' | 'assistimos'
interface Filme {
  id: string; titulo: string; tipo: 'filme' | 'serie'; ano: number | null; onde_assistir: string | null; poster_url: string | null
  status: Status; nota_yasmin: number | null; nota_mario: number | null; comentario: string | null; assistido_em: string | null; created_at: string
}

const STATUS: [Status, string][] = [['quero ver', 'Quero ver'], ['assistindo', 'Assistindo'], ['assistimos', 'Assistimos']]
const hoje = () => new Date().toISOString().slice(0, 10)

export default function Filmes() {
  const me = useMe()
  const { itens, carregando, add, upd, del } = useTabela<Filme>('filmes')
  const [params] = useSearchParams()
  const [tipo, setTipo] = useState<Filme['tipo']>('filme')
  const [status, setStatus] = useState<Status>('quero ver')
  const [periodo, setPeriodo] = useState<Periodo>('tudo')
  const [cadastrando, setCadastrando] = useState(params.has('novo'))

  const lista = itens.filter((f) => f.tipo === tipo && f.status === status && noPeriodo(f.assistido_em ?? f.created_at, periodo))

  return (
    <div className="page-wrapper">
      <PageHeader title="Filmes & Séries" subtitle="As sessões do Mariduana" action={{ label: '+ Filme ou série', onClick: () => setCadastrando(true) }} />

      <div className="list-container">
        <div className="filtros">
          <Abas opcoes={[['filme', 'Filmes'], ['serie', 'Séries']]} valor={tipo} onChange={setTipo} />
          <Abas cor="verde" opcoes={STATUS} valor={status} onChange={setStatus} />
          <FiltroPeriodo valor={periodo} onChange={setPeriodo} />
        </div>

        {carregando ? (
          <div className="fcard-grid" aria-busy="true" aria-label="Carregando filmes">
            {Array.from({ length: 6 }, (_, i) => <FilmeSkeleton key={i} />)}
          </div>
        ) : lista.length === 0 ? (
          <div className="empty-state">
            <span><Clapperboard size={40} strokeWidth={1.5} /></span>
            <p>Nada aqui ainda. Pipoca pronta, falta o {tipo === 'filme' ? 'filme' : 'episódio'}.</p>
          </div>
        ) : (
          <div className="fcard-grid">
            {lista.map((f, i) => (
              <motion.article key={f.id} className="fcard" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <div className="fcard-linha">
                  <p className="fcard-titulo">{f.titulo}</p>
                  <button className="list-del" onClick={() => confirm(`Apagar "${f.titulo}"?`) && del.mutate(f.id)} aria-label="Apagar"><X size={14} /></button>
                </div>
                <div className="fcard-linha">
                  <p className="fcard-sub">{[f.tipo === 'filme' ? 'Filme' : 'Série', f.ano, f.onde_assistir].filter(Boolean).join(' · ')}</p>
                  <MediaEstrelas media={mediaNotas(f)} />
                </div>
                <div className="fcard-corpo">
                  <div className="filme-poster">
                    {f.poster_url ? <img src={f.poster_url} alt={`Cartaz de ${f.titulo}`} loading="lazy" /> : <span>{f.titulo.slice(0, 1)}</span>}
                  </div>
                  <div className="fcard-corpo-info">
                    <select
                      className="form-input form-input--sm"
                      value={f.status}
                      aria-label="Status"
                      onChange={(e) => {
                        const s = e.target.value as Status
                        upd.mutate({ id: f.id, status: s, assistido_em: s === 'assistimos' ? hoje() : f.assistido_em })
                      }}
                    >
                      {STATUS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                    {f.status !== 'quero ver' && <NotaDupla item={f} me={me} onSave={(campo, v) => upd.mutate({ id: f.id, [campo]: v })} />}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}

        {tmdbAtivo && (
          <p className="tmdb-credito">
            Cartazes e dados: <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer">TMDB</a>. Este app usa a API do TMDB, mas não é endossado nem certificado pelo TMDB.
          </p>
        )}
      </div>

      <AnimatePresence>
        {cadastrando && (
          <Cadastro
            me={me}
            statusInicial={status}
            onClose={() => setCadastrando(false)}
            onSalvar={(v) => add.mutate(v, { onSuccess: () => { setCadastrando(false); setTipo(v.tipo!); setStatus(v.status!) } })}
            salvando={add.isPending}
          />
        )}
      </AnimatePresence>
      {add.isPending && <Carregando tela texto="Salvando…" />}
    </div>
  )
}

function Cadastro({ me, statusInicial, onClose, onSalvar, salvando }: {
  me: Quem | null
  statusInicial: Status
  onClose: () => void
  onSalvar: (v: Partial<Filme>) => void
  salvando: boolean
}) {
  const [busca, setBusca] = useState('')
  const [termo, setTermo] = useState('')
  const [escolhido, setEscolhido] = useState<ResultadoTmdb | null>(null)
  const [tipo, setTipo] = useState<Filme['tipo']>('filme')
  const [onde, setOnde] = useState('')
  const [status, setStatus] = useState<Status>(statusInicial)
  const [nota, setNota] = useState<number | null>(null)

  // espera parar de digitar antes de buscar
  useEffect(() => {
    const t = setTimeout(() => setTermo(busca.trim()), 400)
    return () => clearTimeout(t)
  }, [busca])

  const resultados = useQuery({
    queryKey: ['tmdb', termo],
    enabled: tmdbAtivo && termo.length >= 2 && !escolhido,
    queryFn: () => buscarTmdb(termo),
    staleTime: Infinity,
  })

  const titulo = escolhido?.titulo ?? busca.trim()
  const salvar = (e: React.FormEvent) => {
    e.preventDefault()
    if (!titulo) return
    onSalvar({
      titulo,
      ano: escolhido?.ano ?? null,
      tipo: escolhido?.tipo ?? tipo,
      poster_url: escolhido?.poster_url ?? null,
      onde_assistir: onde || null,
      status,
      assistido_em: status === 'assistimos' ? hoje() : null,
      ...(me && status !== 'quero ver' && nota != null ? { [`nota_${me}`]: nota } : {}),
    })
  }

  return (
    <Modal onClose={onClose}>
      <h3 className="modal-title">Novo filme ou série</h3>
      <form className="form-stack" onSubmit={salvar}>
        {escolhido ? (
          <div className="tmdb-escolhido">
            {escolhido.poster_url && <img src={escolhido.poster_url} alt="" />}
            <div>
              <p className="place-name">{escolhido.titulo}</p>
              <p className="place-location">{escolhido.tipo === 'filme' ? 'Filme' : 'Série'}{escolhido.ano ? ` · ${escolhido.ano}` : ''}</p>
              <button type="button" className="btn-ghost tmdb-trocar" onClick={() => setEscolhido(null)}>trocar</button>
            </div>
          </div>
        ) : (
          <>
            <Busca placeholder="Título do filme ou série" value={busca} onChange={(e) => setBusca(e.target.value)} autoFocus required />
            {tmdbAtivo && resultados.isFetching && <Sabres />}
            {resultados.isError && <p className="place-location">Não consegui buscar agora. Dá pra salvar só com o título.</p>}
            {!!resultados.data?.length && (
              <ul className="tmdb-resultados">
                {resultados.data.map((r) => (
                  <li key={`${r.tipo}-${r.id}`}>
                    <button type="button" onClick={() => setEscolhido(r)}>
                      {r.poster_url ? <img src={r.poster_url} alt="" loading="lazy" /> : <span className="tmdb-sem-poster" />}
                      <span>
                        <strong>{r.titulo}</strong>
                        <small>{r.tipo === 'filme' ? 'Filme' : 'Série'}{r.ano ? ` · ${r.ano}` : ''}</small>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {resultados.data?.length === 0 && <p className="place-location">Nada encontrado. Dá pra salvar só com o título.</p>}
            {!tmdbAtivo && import.meta.env.DEV && <p className="place-location">Busca no TMDB desligada: falta VITE_TMDB_TOKEN no .env.local.</p>}
            <div className="form-campo">
              <span className="form-label">Tipo</span>
              <Abas opcoes={[['filme', 'Filme'], ['serie', 'Série']]} valor={tipo} onChange={setTipo} />
            </div>
          </>
        )}

        <input className="form-input" placeholder="Onde (Netflix, Max…)" value={onde} onChange={(e) => setOnde(e.target.value)} />
        <div className="form-campo">
          <span className="form-label">Status</span>
          <Abas cor="verde" opcoes={STATUS} valor={status} onChange={setStatus} />
        </div>

        {status !== 'quero ver' && me && (
          <div>
            <p className="place-location" style={{ marginBottom: 8 }}>Sua nota</p>
            <Estrelas rotulo="Sua nota" valor={nota} onChange={setNota} />
          </div>
        )}

        <button type="submit" className="btn-primary" disabled={salvando || !titulo}>Adicionar</button>
      </form>
    </Modal>
  )
}
