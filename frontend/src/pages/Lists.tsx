import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Check, Star, Target } from 'lucide-react'
import { gsap } from '../lib/gsap'
import { useTabela } from '../lib/supabase'
import PageHeader from '../components/PageHeader'
import Carregando from '../components/Carregando'
import { FiltroPeriodo } from '../components/ui'
import { noPeriodo, type Periodo } from '../lib/periodo'
import '../components/PageHeader.css'
import '../pages/features.css'

interface Desejo { id: string; texto: string; feito: boolean; categoria: string; created_at: string }
interface Meta { id: string; titulo: string; descricao: string | null; progresso: number; feita: boolean; prazo: string | null; created_at: string }

const categories = ['viagem', 'presente', 'experiência', 'outro']

// ── Desejos ───────────────────────────────────────────────────────────────────

export function Desejos() {
  const [text, setText] = useState('')
  const [category, setCategory] = useState('outro')
  const { itens: desejos, carregando, add: insert, upd, del } = useTabela<Desejo>('desejos')
  const add = { mutate: () => insert.mutate({ texto: text, categoria: category }, { onSuccess: () => setText('') }) }
  const toggle = { mutate: (d: Desejo) => upd.mutate({ id: d.id, feito: !d.feito }) }

  const [periodo, setPeriodo] = useState<Periodo>('tudo')
  const visiveis = desejos.filter((d) => noPeriodo(d.created_at, periodo))
  const done = visiveis.filter((d) => d.feito)
  const todo = visiveis.filter((d) => !d.feito)

  return (
    <div className="page-wrapper">
      <PageHeader title="Lista de Desejos" subtitle="Tudo que queremos ter ou fazer" />

      <div className="list-container">
        {/* Adicionar */}
        <div className="add-row">
          <input className="form-input" placeholder="Adicionar desejo…" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && text && add.mutate()} />
          <select className="form-input" style={{ width: 'auto' }} value={category} onChange={(e) => setCategory(e.target.value)}>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
          <button className="btn-primary" onClick={() => text && add.mutate()}>+</button>
        </div>
        <div className="filtros"><FiltroPeriodo valor={periodo} onChange={setPeriodo} /></div>

        {/* Pendentes */}
        <div className="list-section">
          {todo.map((d, i) => (
            <motion.div key={d.id} className="list-item" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }} layout>
              <button className="list-check" onClick={() => toggle.mutate(d)} aria-label="Marcar" />
              <span className="list-text">{d.texto}</span>
              <span className="list-tag">{d.categoria}</span>
              <button className="list-del" onClick={() => del.mutate(d.id)}><X size={12} /></button>
            </motion.div>
          ))}
        </div>

        {/* Completos */}
        {done.length > 0 && (
          <>
            <p className="list-divider">Realizados</p>
            <div className="list-section list-section--done">
              {done.map((d) => (
                <motion.div key={d.id} className="list-item list-item--done" layout>
                  <button className="list-check list-check--done" onClick={() => toggle.mutate(d)} aria-label="Desmarcar">
                    <Check size={10} />
                  </button>
                  <span className="list-text">{d.texto}</span>
                  <button className="list-del" onClick={() => del.mutate(d.id)}><X size={12} /></button>
                </motion.div>
              ))}
            </div>
          </>
        )}

        {carregando ? <Carregando /> : desejos.length === 0 && <div className="empty-state"><span><Star size={40} strokeWidth={1.5} /></span><p>Lista vazia.<br />O que o Mariduana quer?</p></div>}
      </div>
    </div>
  )
}

// ── Metas ─────────────────────────────────────────────────────────────────────

export function Metas() {
  const [periodo, setPeriodo] = useState<Periodo>('tudo')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ titulo: '', descricao: '', prazo: '' })
  const { itens: metas, carregando, add: insert, upd, del } = useTabela<Meta>('metas')
  const add = {
    mutate: () => insert.mutate({ ...form, prazo: form.prazo || null }, {
      onSuccess: () => { setShowForm(false); setForm({ titulo: '', descricao: '', prazo: '' }) },
    }),
  }

  // Progress bars animam de 0% ao valor real quando o card entra na viewport
  useEffect(() => {
    if (!metas.length) return
    const ctx = gsap.context(() => {
      document.querySelectorAll<HTMLElement>('.meta-card').forEach((card) => {
        const fill = card.querySelector<HTMLElement>('.meta-bar-fill')
        if (!fill) return
        const target = +(fill.dataset.progress ?? 0)
        gsap.fromTo(
          fill,
          { width: '0%' },
          {
            width: `${target}%`,
            duration: 1.2,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 88%',
              once: true,
            },
          },
        )
      })
    })
    return () => ctx.revert()
  }, [metas])

  return (
    <div className="page-wrapper">
      <PageHeader title="Metas" subtitle="Onde o Mariduana quer chegar" action={{ label: '+ Meta', onClick: () => setShowForm(true) }} />

      <div className="list-container">
        <div className="filtros"><FiltroPeriodo valor={periodo} onChange={setPeriodo} /></div>
        {metas.filter((m) => noPeriodo(m.created_at, periodo)).map((m, i) => (
          <motion.div key={m.id} className="meta-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} layout>
            <div className="meta-header">
              <div className="meta-info">
                <p className="meta-title">{m.titulo}</p>
                {m.descricao && <p className="meta-desc">{m.descricao}</p>}
                {m.prazo && <p className="meta-deadline">até {m.prazo}</p>}
              </div>
              <button className="list-del" onClick={() => del.mutate(m.id)}><X size={14} /></button>
            </div>
            <div className="meta-progress-row">
              <div className="meta-bar">
                <div className="meta-bar-fill" data-progress={m.progresso} />
              </div>
              <span className="meta-pct">{m.progresso}%</span>
            </div>
            <div className="meta-actions">
              {[0, 25, 50, 75, 100].map((p) => (
                <button key={p} className={`meta-pct-btn ${m.progresso === p ? 'meta-pct-btn--active' : ''}`}
                  onClick={() => upd.mutate({ id: m.id, progresso: p, feita: p === 100 })}>
                  {`${p}%`}
                </button>
              ))}
            </div>
          </motion.div>
        ))}

        {carregando ? <Carregando /> : metas.length === 0 && <div className="empty-state"><span><Target size={40} strokeWidth={1.5} /></span><p>Nenhuma meta ainda.</p></div>}
      </div>

      <AnimatePresence>
        {showForm && (
          <div className="modal-backdrop" onClick={() => setShowForm(false)}>
            <motion.div className="modal-box" initial={{ scale: 0.92 }} animate={{ scale: 1 }} exit={{ scale: 0.92 }} onClick={(e) => e.stopPropagation()}>
              <button className="modal-close" onClick={() => setShowForm(false)}><X size={18} /></button>
              <h3 className="modal-title">Nova Meta</h3>
              <div className="form-stack">
                <input className="form-input" placeholder="Título da meta" value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} />
                <textarea className="form-input form-textarea" placeholder="Descrição" value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} />
                <input className="form-input" type="date" placeholder="Prazo (opcional)" value={form.prazo} onChange={(e) => setForm({ ...form, prazo: e.target.value })} />
                <button className="btn-primary" onClick={() => form.titulo && add.mutate()}>Criar meta</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
