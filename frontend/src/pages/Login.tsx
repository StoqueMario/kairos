import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { Eye, EyeOff } from 'lucide-react'
import { supabase, useSession } from '../lib/supabase'
import Carregando from '../components/Carregando'
import './Login.css'

export default function Login() {
  const navigate = useNavigate()
  const session = useSession()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [loading, setLoading] = useState(false)
  const [verSenha, setVerSenha] = useState(false)

  if (session) return <Navigate to="/" replace />

  const entrar = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password: senha })
    setLoading(false)
    if (error) return toast.error('Email ou senha errados')
    navigate('/')
  }

  return (
    <div className="login-root">
      <video autoPlay loop muted playsInline className="login-video-bg" src="/fundo-inicial.mp4" />
      <div className="video-scrim" aria-hidden />

      <motion.form
        className="login-card"
        onSubmit={entrar}
        initial={{ opacity: 0, y: 32, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
      >
        <p className="login-eyebrow">o cantinho do Mariduana</p>
        <h1 className="login-title">Kairós</h1>
        <div className="form-stack" style={{ marginTop: 24 }}>
          <input className="form-input" type="email" autoComplete="email" placeholder="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <div className="senha-wrap">
            <input className="form-input" type={verSenha ? 'text' : 'password'} autoComplete="current-password" placeholder="senha" value={senha} onChange={(e) => setSenha(e.target.value)} required />
            <button type="button" className="senha-olho" onClick={() => setVerSenha((v) => !v)} aria-label={verSenha ? 'Esconder senha' : 'Mostrar senha'}>
              {verSenha ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <button className="login-btn-primary" type="submit" disabled={loading}>
            {loading ? 'Entrando…' : 'Entrar'}
          </button>
        </div>
      </motion.form>
      {loading && <Carregando tela texto="Entrando…" />}
    </div>
  )
}
