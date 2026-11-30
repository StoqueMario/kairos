import { motion } from 'framer-motion'
import { X } from 'lucide-react'
import { NOME, type Quem } from '../lib/supabase'

export function Modal({ children, onClose, wide }: { children: React.ReactNode; onClose: () => void; wide?: boolean }) {
  return (
    <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        className={`modal-box ${wide ? 'modal-box--wide' : ''}`}
        initial={{ scale: 0.92, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.92, y: 20 }}
        transition={{ ease: [0.34, 1.56, 0.64, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="modal-close" onClick={onClose} aria-label="Fechar"><X size={18} /></button>
        {children}
      </motion.div>
    </motion.div>
  )
}

export function Abas<T extends string>({ opcoes, valor, onChange }: { opcoes: [T, string][]; valor: T; onChange: (v: T) => void }) {
  return (
    <div className="filter-tabs">
      {opcoes.map(([v, label]) => (
        <button key={v} className={`filter-tab ${valor === v ? 'filter-tab--active' : ''}`} onClick={() => onChange(v)}>
          {label}
        </button>
      ))}
    </div>
  )
}

type Notas = { nota_yasmin: number | null; nota_mario: number | null }

/** Nota 0–10 de cada um. Quem está logado edita a própria; a do outro é só leitura. */
export function NotaDupla({ item, me, onSave }: { item: Notas; me: Quem | null; onSave: (campo: keyof Notas, valor: number | null) => void }) {
  const notas = [item.nota_yasmin, item.nota_mario].filter((n): n is number => n != null)
  const media = notas.length ? notas.reduce((a, b) => a + Number(b), 0) / notas.length : null

  return (
    <div className="nota-dupla">
      {(['yasmin', 'mario'] as Quem[]).map((quem) => {
        const campo = `nota_${quem}` as keyof Notas
        const valor = item[campo]
        return (
          <label key={quem} className={`nota-chip nota-chip--${quem}`}>
            <span>{NOME[quem]}</span>
            {me === quem ? (
              <input
                type="number" min={0} max={10} step={0.5} inputMode="decimal"
                defaultValue={valor ?? ''}
                placeholder="–"
                onBlur={(e) => {
                  const v = e.target.value === '' ? null : Math.min(10, Math.max(0, +e.target.value))
                  if (v !== valor) onSave(campo, v)
                }}
              />
            ) : (
              <strong>{valor ?? '–'}</strong>
            )}
          </label>
        )
      })}
      {media != null && <span className="nota-media">{media.toFixed(1)}</span>}
    </div>
  )
}
