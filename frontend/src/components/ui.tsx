import { Fragment, useId } from 'react'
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
  return <span className="selo-mariduana" title="Média dos dois acima de 4 estrelas">Selo Mariduana</span>
}

/*
 * Estrelas: From Uiverse.io by PriyanshuGupta28 - https://uiverse.io/PriyanshuGupta28/swift-chipmunk-76
 * MIT License, Copyright (c) PriyanshuGupta28 (Priyanshu Gupta)
 * Adaptado: nota de 1 a 5, cor vinho da paleta, modo só leitura pra nota do outro.
 * Os inputs vão de 5 a 1 de propósito: com float right, "~ label" pinta as estrelas à esquerda.
 */
export function Estrelas({ valor, onChange, rotulo, pequena }: {
  valor: number | null
  onChange?: (v: number) => void
  rotulo: string
  pequena?: boolean
}) {
  const id = useId()
  const leitura = !onChange
  return (
    <div
      className={`estrelas ${leitura ? 'estrelas--leitura' : ''} ${pequena ? 'estrelas--pequena' : ''}`}
      role={leitura ? 'img' : 'radiogroup'}
      aria-label={leitura ? `${rotulo}: ${valor ?? 0} de 5 estrelas` : rotulo}
    >
      {[5, 4, 3, 2, 1].map((n) => (
        <Fragment key={n}>
          <input id={`${id}-${n}`} name={id} type="radio" value={n} checked={valor === n} disabled={leitura} onChange={() => onChange?.(n)} />
          <label htmlFor={`${id}-${n}`} title={leitura ? undefined : `${n} de 5`} aria-label={`${n} de 5`} />
        </Fragment>
      ))}
    </div>
  )
}

/** Notas dos dois em estrelas. Quem está logado clica nas próprias; as do outro são só leitura. */
export function NotaDupla({ item, me, onSave }: { item: Notas; me: Quem | null; onSave: (campo: keyof Notas, valor: number | null) => void }) {
  const media = mediaNotas(item)
  return (
    <div className="nota-dupla">
      {(['yasmin', 'mario'] as Quem[]).map((quem) => {
        const campo = `nota_${quem}` as keyof Notas
        return (
          <div key={quem} className={`nota-pessoa nota-pessoa--${quem}`}>
            <span>{NOME[quem]}</span>
            <Estrelas
              pequena
              rotulo={`Nota ${quem === me ? 'sua' : `de ${NOME[quem]}`}`}
              valor={item[campo] == null ? null : Number(item[campo])}
              onChange={quem === me ? (v) => onSave(campo, v) : undefined}
            />
          </div>
        )
      })}
      {temSelo(item) ? <SeloMariduana /> : media != null && <span className="nota-media">média {media.toFixed(1).replace('.', ',')} de 5</span>}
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
