import { useCallback, useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Menu, House, MapPin, Clapperboard, Images, Ellipsis } from 'lucide-react'
import Lenis from 'lenis'
import { gsap, ScrollTrigger } from '../lib/gsap'
import MenuDrawer from './MenuDrawer'
import './ShellLayout.css'

const TABS = [
  { to: '/', label: 'Início', Icon: House },
  { to: '/roles', label: 'Rolês', Icon: MapPin },
  { to: '/filmes', label: 'Filmes', Icon: Clapperboard },
  { to: '/album', label: 'Álbum', Icon: Images },
]

export default function ShellLayout() {
  const [open, setOpen] = useState(false)
  // estável: se mudar a cada render, o MenuDrawer reinicia a animação no meio e trava os itens fora do lugar
  const fechar = useCallback(() => setOpen(false), [])
  const barRef = useRef<HTMLDivElement>(null)
  const lenisRef = useRef<Lenis | null>(null)
  const { pathname } = useLocation()

  // Trocou de página → começa do topo
  useEffect(() => {
    lenisRef.current?.scrollTo(0, { immediate: true })
    window.scrollTo(0, 0)
  }, [pathname])

  // Tema fixo escuro
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'dark')
  }, [])

  // Lenis smooth scroll integrado com ScrollTrigger
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
      // carta fechada: Lenis não rola nada (o CSS de .scroll-travado bloqueia o resto)
      prevent: () => document.documentElement.classList.contains('scroll-travado'),
    })
    lenisRef.current = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const ticker = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(ticker)
    gsap.ticker.lagSmoothing(0)
    const onResize = () => ScrollTrigger.refresh()
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      gsap.ticker.remove(ticker)
      lenis.destroy()
    }
  }, [])

  // Barra de progresso de leitura
  useEffect(() => {
    if (!barRef.current) return
    const st = ScrollTrigger.create({
      start: 'top top',
      end: 'max',
      onUpdate: (self) => gsap.set(barRef.current, { scaleX: self.progress }),
    })
    return () => st.kill()
  }, [])

  return (
    <div className="shell-root">
      <div className="aurora-bg" aria-hidden />
      <div className="noise-overlay" aria-hidden />
      <div className="scroll-progress" ref={barRef} />

      <header className="shell-floating">
        <button
          type="button"
          className="menu-trigger glass-button"
          onClick={() => setOpen(true)}
          aria-label="Abrir menu"
        >
          <Menu size={20} />
          <span>menu</span>
        </button>
      </header>

      <main className="shell-main">
        <Outlet />
      </main>

      {/* Celular: barra de atalhos fixa embaixo (estilo app) */}
      <nav className="tabbar" aria-label="Atalhos">
        {TABS.map(({ to, label, Icon }) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `tabbar-item ${isActive ? 'is-active' : ''}`}>
            <Icon size={22} strokeWidth={1.8} />
            <span>{label}</span>
          </NavLink>
        ))}
        <button type="button" className="tabbar-item" onClick={() => setOpen(true)}>
          <Ellipsis size={22} strokeWidth={1.8} />
          <span>Mais</span>
        </button>
      </nav>

      <MenuDrawer open={open} onClose={fechar} />
    </div>
  )
}
