import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useMe, useTabela } from '../lib/supabase'
import PageHeader from '../components/PageHeader'
import { Abas, Modal, NotaDupla } from '../components/ui'

type Status = 'quero ver' | 'assistindo' | 'assistimos'
interface Filme {
  id: string; titulo: string; tipo: 'filme' | 'serie'; ano: number | null; onde_assistir: string | null
  status: Status; nota_yasmin: number | null; nota_mario: number | null; comentario: string | null; assistido_em: string | null
}

const STATUS: [Status, string][] = [['quero ver', 'Quero ver'], ['assistindo', 'Assistindo'], ['assistimos', 'Assistimos ✓']]
const VAZIO = { titulo: '', ano: '', onde_assistir: '' }

export default function Filmes() {
  const me = useMe()
  const { itens, add, upd, del } = useTabela<Filme>('filmes')
  const [tipo, setTipo] = useState<Filme['tipo']>('filme')
  const [status, setStatus] = useState<Status>('quero ver')
  const [form, setForm] = useState<typeof VAZIO | null>(null)

  const lista = itens.filter((f) => f.tipo === tipo && f.status === status)

  return (
    <div className="page-wrapper">
      <PageHeader emoji="🎬" title="Filmes & Séries" subtitle="As sessões da Mariduana" action={{ label: '+ Adicionar', onClick: () => setForm(VAZIO) }} />

      <div className="list-container">
        <Abas opcoes={[['filme', '🎬 Filmes'], ['serie', '📺 Séries']]} valor={tipo} onChange={setTipo} />
        <Abas opcoes={STATUS} valor={status} onChange={setStatus} />

        {lista.map((f, i) => (
          <motion.div key={f.id} className="place-card" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} layout>
            <div className="place-content">
              <div>
                <p className="place-name">{f.titulo} {f.ano && <span className="place-location">({f.ano})</span>}</p>
                {f.onde_assistir && <span className="list-tag">{f.onde_assistir}</span>}
              </div>
              <div className="place-actions">
                <select
                  className="form-input form-input--sm"
                  value={f.status}
                  onChange={(e) => {
                    const s = e.target.value as Status
                    upd.mutate({ id: f.id, status: s, assistido_em: s === 'assistimos' ? new Date().toISOString().slice(0, 10) : f.assistido_em })
                  }}
                >
                  {STATUS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
                <button className="list-del" onClick={() => confirm(`Apagar "${f.titulo}"?`) && del.mutate(f.id)} aria-label="Apagar"><X size={14} /></button>
              </div>
            </div>
            {f.status !== 'quero ver' && <NotaDupla item={f} me={me} onSave={(campo, v) => upd.mutate({ id: f.id, [campo]: v })} />}
          </motion.div>
        ))}

        {lista.length === 0 && (
          <div className="empty-state">
            <span>🍿</span>
            <p>Nada aqui ainda. Pipoca pronta, falta o {tipo === 'filme' ? 'filme' : 'episódio'}.</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {form && (
          <Modal onClose={() => setForm(null)}>
            <h3 className="modal-title">{tipo === 'filme' ? 'Novo filme' : 'Nova série'}</h3>
            <form
              className="form-stack"
              onSubmit={(e) => {
                e.preventDefault()
                add.mutate(
                  { titulo: form.titulo, ano: form.ano ? +form.ano : null, onde_assistir: form.onde_assistir || null, tipo, status },
                  { onSuccess: () => setForm(null) },
                )
              }}
            >
              <input className="form-input" placeholder="Título" value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} required />
              <div className="form-row">
                <input className="form-input" type="number" placeholder="Ano" value={form.ano} onChange={(e) => setForm({ ...form, ano: e.target.value })} />
                <input className="form-input" placeholder="Onde (Netflix, Max…)" value={form.onde_assistir} onChange={(e) => setForm({ ...form, onde_assistir: e.target.value })} />
              </div>
              <button type="submit" className="btn-primary" disabled={add.isPending}>Adicionar</button>
            </form>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  )
}
