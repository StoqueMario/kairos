import { useId, useState } from 'react'
import { motion } from 'framer-motion'
import { X, Search } from 'lucide-react'
import { NOME, type Quem } from '../lib/supabase'
import { mediaNotas, temSelo } from '../lib/notas'
import { PERIODOS, type Periodo } from '../lib/periodo'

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

export function Abas<T extends string>({ opcoes, valor, onChange, cor = 'vinho' }: { opcoes: [T, string][]; valor: T; onChange: (v: T) => void; cor?: 'vinho' | 'verde' }) {
  return (
    <div className={`cir-tabs cir-tabs--${cor}`} role="group">
      {opcoes.map(([v, label]) => (
        <button type="button" key={v} className="cir-tabs__t" aria-pressed={valor === v} onClick={() => onChange(v)}>
          {label}
        </button>
      ))}
    </div>
  )
}

type Notas = { nota_yasmin: number | null; nota_mario: number | null }

export function SeloMariduana() {
  return <span className="selo-mariduana" title="Média dos dois acima de 8">Selo Mariduana</span>
}

/** Nota 0–10 com controle deslizante: número grande e cor do vinho (baixa) ao verde (alta). */
export function NotaSlider({ valor, onChange, onCommit, compact }: {
  valor: number | null
  onChange: (v: number) => void
  onCommit?: () => void
  compact?: boolean
}) {
  const v = valor ?? 5
  return (
    <div
      className={`nota-slider ${compact ? 'nota-slider--compact' : ''} ${valor == null ? 'nota-slider--vazia' : ''}`}
      style={{ '--nota-cor': `color-mix(in oklab, var(--green-glow) ${v * 10}%, var(--wine-glow))`, '--nota-pct': `${v * 10}%` } as React.CSSProperties}
    >
      <div className="nota-slider-topo">
        <span className="nota-slider-num">{valor == null ? '–' : v.toFixed(1).replace('.0', '')}</span>
        <span className="nota-slider-max">/10</span>
      </div>
      <input
        type="range" min={0} max={10} step={0.5} value={v}
        aria-label="Sua nota de 0 a 10"
        onChange={(e) => onChange(+e.target.value)}
        onPointerUp={onCommit}
        onKeyUp={onCommit}
        onBlur={onCommit}
      />
    </div>
  )
}

/** Notas dos dois. Quem está logado ajusta a própria no slider; a do outro é só leitura. */
export function NotaDupla({ item, me, onSave }: { item: Notas; me: Quem | null; onSave: (campo: keyof Notas, valor: number | null) => void }) {
  const campoMeu = me ? (`nota_${me}` as keyof Notas) : null
  const [minha, setMinha] = useState<number | null>(campoMeu ? item[campoMeu] : null)
  const media = mediaNotas(item)

  return (
    <div className="nota-dupla">
      <div className="nota-dupla-linha">
        {(['yasmin', 'mario'] as Quem[]).map((quem) => (
          <span key={quem} className={`nota-chip nota-chip--${quem}`}>
            <span>{NOME[quem]}</span>
            <strong>{(quem === me ? minha : item[`nota_${quem}` as keyof Notas]) ?? '–'}</strong>
          </span>
        ))}
        {temSelo(item) ? <SeloMariduana /> : media != null && <span className="nota-media">{media.toFixed(1)}</span>}
      </div>
      {campoMeu && (
        <NotaSlider
          compact
          valor={minha}
          onChange={setMinha}
          onCommit={() => minha !== item[campoMeu] && onSave(campoMeu, minha)}
        />
      )}
    </div>
  )
}

// Estilos cir-tabs / cir-search: Uiverse.io by uiverse-astronaut (ver styles/cir.css)
export function FiltroPeriodo({ valor, onChange }: { valor: Periodo; onChange: (p: Periodo) => void }) {
  const nome = useId()
  return (
    <div className="cir-tabs cir-tabs--neutro" role="radiogroup" aria-label="Período">
      {PERIODOS.map(([v, label]) => (
        <label key={v}>
          <input className="cir-tabs__r" type="radio" name={nome} checked={valor === v} onChange={() => onChange(v)} />
          <span className="cir-tabs__t">{label}</span>
        </label>
      ))}
    </div>
  )
}

export function Busca(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="cir-search">
      <Search className="cir-search__icon" aria-hidden="true" />
      <input className="cir-search__field" type="search" aria-label={props.placeholder} {...props} />
    </label>
  )
}
