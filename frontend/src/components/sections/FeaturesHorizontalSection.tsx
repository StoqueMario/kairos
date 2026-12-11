import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Clapperboard, Mail, Images, Star, Target, type LucideIcon } from 'lucide-react'
import { gsap } from '../../lib/gsap'
import { featurePreviewPhotos } from '../../data/placeholderPhotos'

interface F { to: string; title: string; sub: string; Icon: LucideIcon; key: keyof typeof featurePreviewPhotos }

const FEATURES: F[] = [
  { to: '/roles',   title: 'Rolês',           sub: 'os restaurantes e passeios que a gente quer conhecer, e a nota de cada um depois que for', Icon: MapPin, key: 'roles' },
  { to: '/filmes',  title: 'Filmes & Séries', sub: 'o que a gente quer ver, o que já viu e quanto cada um deu de nota',                     Icon: Clapperboard, key: 'filmes' },
  { to: '/cartas',  title: 'Cartas',          sub: 'as cartas que a gente escreve um pro outro, guardadas pra sempre',                     Icon: Mail, key: 'cartas' },
  { to: '/album',   title: 'Álbum',           sub: 'nossas fotos, separadas por cada momento',                                             Icon: Images, key: 'album' },
  { to: '/desejos', title: 'Desejos',         sub: 'tudo que a gente quer ter ou viver junto',                                             Icon: Star, key: 'desejos' },
  { to: '/metas',   title: 'Metas',           sub: 'os planos que a gente faz a dois, e quanto falta pra chegar',                          Icon: Target, key: 'metas' },
]

export default function FeaturesHorizontalSection() {
  const wrap = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const w = wrap.current
    const t = track.current
    if (!w || !t) return
    const mm = gsap.matchMedia()

    mm.add('(min-width: 761px) and (prefers-reduced-motion: no-preference)', () => {
      const totalScroll = () => t.scrollWidth - window.innerWidth + 80
      gsap.to(t, {
        x: () => -totalScroll(),
        ease: 'none',
        scrollTrigger: {
          trigger: w,
          pin: true,
          scrub: 1,
          start: 'top top',
          end: () => `+=${totalScroll()}`,
          invalidateOnRefresh: true,
        },
      })
      gsap.utils.toArray<HTMLElement>('.feat-card').forEach((card) => {
        gsap.from(card, {
          y: 60,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: { trigger: card, start: 'left 90%' },
        })
      })
    })

    return () => mm.revert()
  }, [])

  return (
    <section className="section features-h" ref={wrap}>
      <header className="features-h-head">
        <p className="features-h-eyebrow">meu amor,</p>
        <h2 className="features-h-title">pensei nesse cantinho pra gente guardar tudo nosso.</h2>
        <p className="features-h-text">
          Um lugar pra deixar tudo organizado e pra gente sempre ter coisa nova pra fazer junto.
          Passa pro lado e vai conhecendo o que já tem aqui.
        </p>
      </header>

      <div className="features-h-track" ref={track}>
        {FEATURES.map((f) => (
          <Link key={f.to} to={f.to} className="feat-card glass-card">
            <div className="feat-card-img">
              <img src={featurePreviewPhotos[f.key]} alt="" loading="lazy" />
              <span className="feat-card-emoji"><f.Icon size={20} strokeWidth={1.8} /></span>
            </div>
            <div className="feat-card-body">
              <h3>{f.title}</h3>
              <p>{f.sub}</p>
              <span className="feat-card-cta">explorar →</span>
            </div>
          </Link>
        ))}

        <div className="feat-card glass-card feat-card--mais">
          <div className="feat-card-body">
            <h3>e o que mais a gente quiser</h3>
            <p>
              Por enquanto são essas funções, mas aqui é nosso: dá pra criar qualquer coisa nova sempre
              que a gente tiver uma ideia. É só me falar.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
