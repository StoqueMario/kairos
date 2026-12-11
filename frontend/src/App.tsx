import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import { useSession } from './lib/supabase'

import ShellLayout from './components/ShellLayout'
import QuizGate from './pages/QuizGate'
import Login from './pages/Login'
import Carregando from './components/Carregando'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import { onboardingVisto } from './data/carta'
import Cartas from './pages/Cartas'
import Album from './pages/Album'
import { Desejos, Metas } from './pages/Lists'
import Roles from './pages/Roles'
import Filmes from './pages/Filmes'

import './styles/tokens.css'
import './styles/glass.css'
import './styles/noise.css'
import './components/PageHeader.css'
import './pages/features.css'
import './styles/botao.css'
import './styles/cir.css'

const qc = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
})

function RequireAuth({ children }: { children: React.ReactNode }) {
  const session = useSession()
  if (session === undefined) return <Carregando tela texto="Abrindo o Kairós…" />
  if (session) return <>{children}</>
  return <Navigate to={localStorage.getItem('kairos_quiz_visto') ? '/login' : '/quiz'} replace />
}

// Decide na hora (não no carregamento): já viu a carta atual → painel; senão → onboarding.
function Inicio() {
  return onboardingVisto() ? <Dashboard /> : <Navigate to="/boas-vindas" replace />
}

function App() {
  return (
    <QueryClientProvider client={qc}>
      <BrowserRouter>
        <Routes>
          <Route path="/quiz" element={<QuizGate />} />
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<RequireAuth><ShellLayout /></RequireAuth>}>
            <Route index element={<Inicio />} />
            <Route path="boas-vindas" element={<Home />} />
            <Route path="cartas" element={<Cartas />} />
            <Route path="album" element={<Album />} />
            <Route path="desejos" element={<Desejos />} />
            <Route path="metas" element={<Metas />} />
            <Route path="roles" element={<Roles />} />
            <Route path="filmes" element={<Filmes />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            fontFamily: 'var(--font-body)',
            background: 'var(--bg-elevated)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-soft)',
            borderRadius: '6px',
            backdropFilter: 'blur(12px)',
          },
        }}
      />
    </QueryClientProvider>
  )
}

export default App
