import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X, MapPin, UtensilsCrossed, Ticket } from 'lucide-react'
import { useMe, useTabela } from '../lib/supabase'
import PageHeader from '../components/PageHeader'
import Carregando from '../components/Carregando'
import { Abas, FiltroPeriodo, Modal, NotaDupla } from '../components/ui'
import { noPeriodo, type Periodo } from '../lib/periodo'

interface Role {
  id: string; nome: string; tipo: 'restaurante' | 'passeio'; categoria: string | null; cidade: string | null
  endereco: string | null; maps_url: string | null; notas: string | null; feito: boolean; feito_em: string | null
  nota_yasmin: number | null; nota_mario: number | null; created_at: string
}

const VAZIO = { nome: '', categoria: '', cidade: '', endereco: '', maps_url: '', notas: '' }

export default function Roles() {
  const me = useMe()
  const { itens, carregando, add, upd, del } = useTabela<Role>('roles')
  const [tipo, setTipo] = useState<Role['tipo']>('restaurante')
  const [feito, setFeito] = useState<'nao' | 'sim'>('nao')
  const [periodo, setPeriodo] = useState<Periodo>('tudo')
  const [params] = useSearchParams()
  const [form, setForm] = useState<typeof VAZIO | null>(params.has('novo') ? VAZIO : null)

  const lista = itens.filter((r) => r.tipo === tipo && r.feito === (feito === 'sim') && noPeriodo(r.feito_em ?? r.created_at, periodo))
  const set = (k: keyof typeof VAZIO) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form!, [k]: e.target.value })

  return (
    <div className="page-wrapper">
      <PageHeader title="Rolês" subtitle="Onde o Mariduana quer ir" action={{ label: '+ Rolê', onClick: () => setForm(VAZIO) }} />

      <div className="list-container">
        <div className="filtros">
          <Abas opcoes={[['restaurante', 'Restaurantes'], ['passeio', 'Passeios']]} valor={tipo} onChange={setTipo} />
          <Abas cor="verde" opcoes={[['nao', 'Quero ir'], ['sim', 'Já fomos']]} valor={feito} onChange={setFeito} />
          <FiltroPeriodo valor={periodo} onChange={setPeriodo} />
        </div>

        {lista.map((r, i) => (
          <motion.div key={r.id} className="place-card" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} layout>
            <div className="place-content">
              <div>
                <p className="place-name">{r.nome} {r.categoria && <span className="list-tag">{r.categoria}</span>}</p>
                <p className="place-location">
                  {[r.cidade, r.endereco].filter(Boolean).join(' · ')}
                  {r.maps_url && <a href={r.maps_url} target="_blank" rel="noreferrer" className="role-maps"><MapPin size={13} /> mapa</a>}
                </p>
                {r.notas && <p className="place-desc">{r.notas}</p>}
              </div>
              <div className="place-actions">
                <button
                  className={r.feito ? 'btn-ghost' : 'btn-primary btn-sm'}
                  onClick={() => upd.mutate({ id: r.id, feito: !r.feito, feito_em: r.feito ? null : new Date().toISOString().slice(0, 10) })}
                >
                  {r.feito ? 'desfazer' : 'fomos!'}
                </button>
                <button className="list-del" onClick={() => confirm(`Apagar "${r.nome}"?`) && del.mutate(r.id)} aria-label="Apagar"><X size={14} /></button>
              </div>
            </div>
            {r.feito && <NotaDupla item={r} me={me} onSave={(campo, v) => upd.mutate({ id: r.id, [campo]: v })} />}
          </motion.div>
        ))}

        {carregando ? <Carregando /> : lista.length === 0 && (
          <div className="empty-state">
            <span>{tipo === 'restaurante' ? <UtensilsCrossed size={40} strokeWidth={1.5} /> : <Ticket size={40} strokeWidth={1.5} />}</span>
            <p>{feito === 'sim' ? 'O Mariduana ainda não foi em nenhum aqui.' : 'Lista vazia. Bora sonhar um rolê?'}</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {form && (
          <Modal onClose={() => setForm(null)}>
            <h3 className="modal-title">Novo {tipo === 'restaurante' ? 'restaurante' : 'passeio'}</h3>
            <form
              className="form-stack"
              onSubmit={(e) => {
                e.preventDefault()
                add.mutate({ ...form, tipo }, { onSuccess: () => setForm(null) })
              }}
            >
              <input className="form-input" placeholder="Nome" value={form.nome} onChange={set('nome')} required />
              <input className="form-input" placeholder={tipo === 'restaurante' ? 'Tipo (japonesa, hambúrguer…)' : 'Tipo (kart, museu, show…)'} value={form.categoria} onChange={set('categoria')} />
              <div className="form-row">
                <input className="form-input" placeholder="Cidade" value={form.cidade} onChange={set('cidade')} />
                <input className="form-input" placeholder="Endereço" value={form.endereco} onChange={set('endereco')} />
              </div>
              <input className="form-input" type="url" placeholder="Link do Google Maps / Instagram" value={form.maps_url} onChange={set('maps_url')} />
              <textarea className="form-input form-textarea" placeholder="Por que queremos ir?" value={form.notas} onChange={set('notas')} />
              <button type="submit" className="btn-primary" disabled={add.isPending}>Adicionar</button>
            </form>
          </Modal>
        )}
      </AnimatePresence>
      {add.isPending && <Carregando tela texto="Salvando…" />}
    </div>
  )
}
