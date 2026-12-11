import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'framer-motion'
import { X, Clapperboard } from 'lucide-react'
import { useMe, useTabela, type Quem } from '../lib/supabase'
import { buscarTmdb, tmdbAtivo, type ResultadoTmdb } from '../lib/tmdb'
import PageHeader from '../components/PageHeader'
import Carregando from '../components/Carregando'
import { Abas, Busca, FiltroPeriodo, Modal, NotaDupla, NotaSlider, SeloMariduana } from '../components/ui'
import { noPeriodo, type Periodo } from '../lib/periodo'
import { temSelo } from '../lib/notas'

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

        {lista.map((f, i) => (
          <motion.div key={f.id} className="place-card filme-card" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} layout>
            <div className="filme-poster">
              {f.poster_url ? <img src={f.poster_url} alt={`Cartaz de ${f.titulo}`} loading="lazy" /> : <span>{f.titulo.slice(0, 1)}</span>}
            </div>
            <div className="filme-info">
              <div className="place-content">
                <div>
                  <p className="place-name">{f.titulo} {f.ano && <span className="place-location">({f.ano})</span>}</p>
                  {f.onde_assistir && <span className="list-tag">{f.onde_assistir}</span>}
                  {temSelo(f) && <div style={{ marginTop: 8 }}><SeloMariduana /></div>}
                </div>
                <div className="place-actions">
                  <select
                    className="form-input form-input--sm"
                    value={f.status}
                    onChange={(e) => {
                      const s = e.target.value as Status
                      upd.mutate({ id: f.id, status: s, assistido_em: s === 'assistimos' ? hoje() : f.assistido_em })
                    }}
                  >
                    {STATUS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                  <button className="list-del" onClick={() => confirm(`Apagar "${f.titulo}"?`) && del.mutate(f.id)} aria-label="Apagar"><X size={14} /></button>
                </div>
              </div>
              {f.status !== 'quero ver' && <NotaDupla item={f} me={me} onSave={(campo, v) => upd.mutate({ id: f.id, [campo]: v })} />}
            </div>
          </motion.div>
        ))}

        {carregando ? <Carregando /> : lista.length === 0 && (
          <div className="empty-state">
            <span><Clapperboard size={40} strokeWidth={1.5} /></span>
            <p>Nada aqui ainda. Pipoca pronta, falta o {tipo === 'filme' ? 'filme' : 'episódio'}.</p>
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
  const [manual, setManual] = useState({ titulo: '', ano: '', tipo: 'filme' as Filme['tipo'] })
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

  const titulo = escolhido?.titulo ?? manual.titulo
  const salvar = (e: React.FormEvent) => {
    e.preventDefault()
    if (!titulo) return
    onSalvar({
      titulo,
      ano: escolhido ? escolhido.ano : manual.ano ? +manual.ano : null,
      tipo: escolhido?.tipo ?? manual.tipo,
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
        ) : tmdbAtivo ? (
          <>
            <Busca placeholder="Buscar filme ou série…" value={busca} onChange={(e) => setBusca(e.target.value)} autoFocus />
            {resultados.isFetching && <Carregando pequeno texto="Buscando…" />}
            {resultados.isError && <p className="place-location">Não consegui buscar agora. Preencha à mão abaixo.</p>}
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
            {resultados.data?.length === 0 && <p className="place-location">Nada encontrado. Preencha à mão abaixo.</p>}
          </>
        ) : null}

        {!escolhido && (
          <>
            <input className="form-input" placeholder="Título" value={manual.titulo} onChange={(e) => setManual({ ...manual, titulo: e.target.value })} required={!tmdbAtivo} />
            <div className="form-row">
              <select className="form-input" value={manual.tipo} onChange={(e) => setManual({ ...manual, tipo: e.target.value as Filme['tipo'] })}>
                <option value="filme">Filme</option>
                <option value="serie">Série</option>
              </select>
              <input className="form-input" type="number" placeholder="Ano" value={manual.ano} onChange={(e) => setManual({ ...manual, ano: e.target.value })} />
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
            <NotaSlider valor={nota} onChange={setNota} />
          </div>
        )}

        <button type="submit" className="btn-primary" disabled={salvando || !titulo}>Adicionar</button>
      </form>
    </Modal>
  )
}
