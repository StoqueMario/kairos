import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import './QuizGate.css'

interface Question {
  text: string
  options: string[]
  answer: string
}

// ponytail: respostas ficam no bundle — é brincadeira, não segurança (o login de verdade é o Supabase).
const QUESTIONS: Question[] = [
  { text: 'Qual foi a data que eu te pedi em namoro?', options: ['28/01/2026', '29/01/2026', '30/01/2026'], answer: '29/01/2026' },
  { text: 'Quais são os dois personagens de animação que você desenhou para mim?', options: ['Mickey e Minnie', 'Shrek e Fiona', 'A Bela e a Fera'], answer: 'Shrek e Fiona' },
  { text: 'Qual é o nome que você escreveu na sacola que desenhou junto com esses personagens?', options: ['Kairós', 'Amor', 'Saudade'], answer: 'Kairós' },
]

const cardAnim = {
  initial: { opacity: 0, y: 32, scale: 0.95 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -20, scale: 0.97 },
  transition: { duration: 0.6, ease: [0.34, 1.56, 0.64, 1] as const },
}

export default function QuizGate() {
  const navigate = useNavigate()

  const [step, setStep] = useState<'intro' | 'quiz' | 'erro' | 'prize'>('intro')
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [acertos, setAcertos] = useState(0)

  const handleSelect = (option: string) => {
    if (selected) return
    setSelected(option)
    const total = acertos + (option === QUESTIONS[current].answer ? 1 : 0)

    setTimeout(() => {
      setSelected(null)
      if (current < QUESTIONS.length - 1) {
        setAcertos(total)
        setCurrent((c) => c + 1)
      } else {
        setStep(total === QUESTIONS.length ? 'prize' : 'erro')
      }
    }, 800)
  }

  const recomecar = () => {
    setCurrent(0)
    setAcertos(0)
    setStep('quiz')
  }

  const handleEnter = () => {
    localStorage.setItem('kairos_quiz_visto', '1')
    navigate('/login')
  }

  const q = QUESTIONS[current]
  const progress = (current / QUESTIONS.length) * 100

  return (
    <div className="quiz-root">
      <video autoPlay loop muted playsInline className="quiz-video-bg" src="/fundo-inicial.mp4" />
      <div className="video-scrim" aria-hidden />

      <AnimatePresence mode="wait">
        {step === 'intro' && (
          <motion.div key="intro" className="quiz-card" {...cardAnim}>
            <p className="quiz-eyebrow">um desafio pra você</p>
            <h1 className="quiz-title">Acerte 3 perguntas</h1>
            <p className="quiz-subtitle">
              Se acertar todas, você libera um presente.
            </p>
            <motion.button className="quiz-btn-primary" onClick={() => setStep('quiz')} whileTap={{ scale: 0.97 }}>
              Começar
            </motion.button>
          </motion.div>
        )}

        {step === 'quiz' && q && (
          <motion.div
            key={`q-${current}`}
            className="quiz-card"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          >
            {/* Progress */}
            <div className="quiz-progress-bar">
              <motion.div
                className="quiz-progress-fill"
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
              />
            </div>

            <p className="quiz-counter">{current + 1} de {QUESTIONS.length}</p>
            <h2 className="quiz-question">{q.text}</h2>

            <div className="quiz-options">
              {q.options.map((opt) => (
                <motion.button
                  key={opt}
                  className={`quiz-option ${selected === opt ? 'quiz-option--selected' : ''} ${selected && selected !== opt ? 'quiz-option--faded' : ''}`}
                  onClick={() => handleSelect(opt)}
                  whileHover={!selected ? { x: 6 } : {}}
                  whileTap={!selected ? { scale: 0.98 } : {}}
                >
                  <span className="quiz-option-dot" />
                  {opt}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

                {step === 'erro' && (
          <motion.div key="erro" className="quiz-card quiz-card--error quiz-shake" {...cardAnim}>
            <h2 className="quiz-error-title">Quase!</h2>
            <p className="quiz-error-text">Você errou alguma. O presente continua trancado… tenta de novo.</p>
            <motion.button className="quiz-btn-primary" onClick={recomecar} whileTap={{ scale: 0.97 }}>
              Tentar de novo
            </motion.button>
          </motion.div>
        )}

        {step === 'prize' && (
          <motion.div key="prize" className="quiz-prize-screen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, ease: 'easeOut' }}>
            <div className="quiz-prize-bg" />
            <div className="quiz-prize-overlay" />

            <div className="quiz-prize-content">
              <motion.p className="quiz-prize-eyebrow" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.5 }}>
                você acertou tudo. seu presente de 1 ano de namoro é…
              </motion.p>

              <motion.h1 className="quiz-prize-title" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.6 }}>
                Bem-vinda ao<br />
                <span className="quiz-prize-highlight">Kairós</span>
              </motion.h1>

              <motion.p className="quiz-prize-sub" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85, duration: 0.5 }}>
                O cantinho do Mariduana: nossos rolês, filmes, cartas, fotos e planos, tudo num lugar só.
              </motion.p>

              <motion.button
                className="quiz-prize-btn"
                onClick={handleEnter}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1.1, duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
                whileTap={{ scale: 0.97 }}
              >
                Entrar no Kairós →
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
