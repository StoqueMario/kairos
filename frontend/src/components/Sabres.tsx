/*
 * From Uiverse.io by Srivatsajbhat - https://uiverse.io/Srivatsajbhat/tidy-parrot-17
 * MIT License, Copyright (c) Srivatsajbhat (Srivatsa j bhat)
 *
 * Adaptado: duelo do casal enquanto busca filmes. Sabre verde = Yasmin, azul = Mário.
 * Classes com prefixo "sabres-"; fica no fluxo da página (o original ia pro meio da tela).
 */
import './Sabres.css'

export default function Sabres({ texto = 'Buscando…' }: { texto?: string }) {
  return (
    <div className="sabres" role="status" aria-live="polite">
      <div className="sabres-loader" aria-hidden>
        {[1, 2, 3, 4, 5].map((n) => <div key={n} className={`sabres-particula sabres-p-${n}`} />)}
        <div className="sabres-sabre sabres-esq sabres-yasmin" />
        <div className="sabres-sabre sabres-dir sabres-mario" />
      </div>
      <p className="sabres-texto">{texto}</p>
    </div>
  )
}
