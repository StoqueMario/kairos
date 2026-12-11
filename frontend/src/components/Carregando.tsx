/*
 * From Uiverse.io by abdulla_5145 - https://uiverse.io/abdulla_5145/pretty-squid-19
 * MIT License, Copyright (c) abdulla_5145 (Abdulla Khaleel)
 *
 * Adaptado: componente React, classes com prefixo "carregando-", texto em português.
 * `tela` cobre a tela inteira (portal no body); `pequeno` é a versão reduzida.
 */
import { createPortal } from 'react-dom'
import './Carregando.css'

export default function Carregando({ texto = 'Carregando…', tela, pequeno }: { texto?: string; tela?: boolean; pequeno?: boolean }) {
  const loader = (
    <div className={`carregando ${pequeno ? 'carregando--pequeno' : ''}`} role="status" aria-live="polite">
      <div className="carregando-bounce" aria-hidden>
        <div className="carregando-cube">
          <div className="carregando-face carregando-top" />
          <div className="carregando-face carregando-bottom" />
          <div className="carregando-face carregando-front" />
          <div className="carregando-face carregando-back" />
          <div className="carregando-face carregando-left" />
          <div className="carregando-face carregando-right" />
        </div>
      </div>

      <div className="carregando-shadow" aria-hidden />

      <div className="carregando-bar" aria-hidden>
        {Array.from({ length: 10 }, (_, i) => <span key={i} />)}
      </div>

      <p className="carregando-text">{texto}</p>
    </div>
  )

  if (!tela) return loader
  return createPortal(<div className="carregando-tela">{loader}</div>, document.body)
}
