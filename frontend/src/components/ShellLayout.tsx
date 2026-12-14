import { useCallback, useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Menu, House, MapPin, Clapperboard, Images, Ellipsis } from 'lucide-react'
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
  const { pathname } = useLocation()

  // Trocou de página → começa do topo
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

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
