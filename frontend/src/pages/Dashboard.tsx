import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MapPin, Clapperboard, Mail, Images, Star, Target } from 'lucide-react'
import { NOME, useMe, useTabela } from '../lib/supabase'
import { diasJuntos, featurePreviewPhotos, heroMosaic } from '../data/placeholderPhotos'
import './Dashboard.css'

type Linha = { id: string } & Record<string, unknown>

// ponytail: cada card busca a tabela inteira pra contar; ok para os dados de um casal.
// Se crescer muito, trocar por select('*', { count: 'exact', head: true }).
export default function Dashboard() {
  const me = useMe()
  const roles = useTabela<Linha>('roles').itens
  const filmes = useTabela<Linha>('filmes').itens
  const cartas = useTabela<Linha>('cartas').itens
  const fotos = useTabela<Linha>('fotos').itens
  const desejos = useTabela<Linha>('desejos').itens
  const metas = useTabela<Linha>('metas').itens

  const rolesPraIr = roles.filter((r) => !r.feito).length
  const filmesPraVer = filmes.filter((f) => f.status === 'quero ver').length
  const desejosAbertos = desejos.filter((d) => !d.feito).length
  const mediaMetas = metas.length ? Math.round(metas.reduce((a, m) => a + Number(m.progresso), 0) / metas.length) : 0
  const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`

  const cards = [
    { to: '/roles', Icon: MapPin, titulo: 'Rolês', info: `${rolesPraIr} pra ir · ${roles.length - rolesPraIr} já fomos` },
    { to: '/filmes', Icon: Clapperboard, titulo: 'Filmes & Séries', info: `${filmesPraVer} na fila · ${filmes.length - filmesPraVer} vistos` },
    { to: '/cartas', Icon: Mail, titulo: 'Cartas', info: plural(cartas.length, 'carta guardada', 'cartas guardadas') },
    { to: '/album', Icon: Images, titulo: 'Álbum', info: plural(fotos.length, 'foto', 'fotos') },
    { to: '/desejos', Icon: Star, titulo: 'Desejos', info: plural(desejosAbertos, 'desejo em aberto', 'desejos em aberto') },
    { to: '/metas', Icon: Target, titulo: 'Metas', info: metas.length ? `${mediaMetas}% no caminho` : 'nenhuma ainda' },
  ]

  return (
    <div className="page-wrapper dash">
      <section className="dash-hero">
        <div className="dash-hero-text">
          <p className="dash-eyebrow">Kairós · do Mariduana</p>
          <h1 className="dash-title">Oi{me ? `, ${NOME[me]}` : ''}</h1>
          <p className="dash-dias">
            <strong>{diasJuntos()}</strong> dias juntos
          </p>
          <div className="dash-atalhos">
            <Link to="/roles?novo" className="btn-primary">+ Rolê</Link>
            <Link to="/filmes?novo" className="btn-primary">+ Filme ou série</Link>
          </div>
        </div>

        <div className="dash-polaroids" aria-hidden>
          {heroMosaic.slice(0, 3).map((p, i) => (
            <motion.figure
              key={p.src}
              className={`polaroid dash-polaroid dash-polaroid--${i + 1}`}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.12, duration: 0.5 }}
            >
              <img src={p.src} alt="" />
            </motion.figure>
          ))}
        </div>
      </section>

      <div className="dash-grid">
        {cards.map((c, i) => (
          <motion.div key={c.to} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.06 }}>
            <Link to={c.to} className="feat-card glass-card dash-card">
              <div className="feat-card-img">
                <img src={featurePreviewPhotos[c.to.slice(1)]} alt="" loading="lazy" />
                <span className="feat-card-emoji"><c.Icon size={20} strokeWidth={1.8} /></span>
              </div>
              <div className="feat-card-body">
                <h3>{c.titulo}</h3>
                <p>{c.info}</p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
