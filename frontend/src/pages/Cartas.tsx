import { useState, useEffect } from 'react'
import { useMutation } from '@tanstack/react-query'
import { AnimatePresence } from 'framer-motion'
import { X, Eye, Mail, FileText } from 'lucide-react'
import toast from 'react-hot-toast'
import { gsap } from '../lib/gsap'
import { supabase, uploadArquivo, useSignedUrl, useTabela } from '../lib/supabase'
import { FiltroPeriodo, Modal } from '../components/ui'
import { noPeriodo, type Periodo } from '../lib/periodo'
import PageHeader from '../components/PageHeader'
import Carregando from '../components/Carregando'
import UploadPasta from '../components/UploadPasta'
import './Cartas.css'

interface Carta {
  id: string
  titulo: string | null
  descricao: string | null
  path: string
  tipo_arquivo: 'image' | 'pdf'
  data: string | null
  created_at: string
}

const VAZIO = { titulo: '', descricao: '', data: '' }

export default function Cartas() {
  const { itens: cartas, carregando, add, del } = useTabela<Carta>('cartas')
  const [showForm, setShowForm] = useState(false)
  const [periodo, setPeriodo] = useState<Periodo>('tudo')
  const [viewing, setViewing] = useState<Carta | null>(null)
  const [form, setForm] = useState(VAZIO)
  const [file, setFile] = useState<File | null>(null)

  // Cards entram em leque: rotateY + y staggerados
  useEffect(() => {
    if (!cartas.length) return
    const ctx = gsap.context(() => {
      gsap.from('.carta-card', {
        rotateY: 14,
        y: 36,
        opacity: 0,
        duration: 0.65,
        stagger: 0.09,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.cartas-grid', start: 'top 88%', once: true },
      })
    })
    return () => ctx.revert()
  }, [cartas])

  const upload = useMutation({
    mutationFn: async (f: File) => {
      const path = await uploadArquivo('cartas', f)
      await add.mutateAsync({ ...form, path, tipo_arquivo: f.type === 'application/pdf' ? 'pdf' : 'image' })
    },
    onSuccess: () => {
      setShowForm(false)
      setFile(null)
      setForm(VAZIO)
      toast.success('Carta guardada')
    },
    onError: () => toast.error('Erro ao salvar carta'),
  })

  const apagar = (c: Carta) => {
    if (!confirm('Apagar essa carta?')) return
    supabase.storage.from('kairos').remove([c.path])
    del.mutate(c.id, { onSuccess: () => toast.success('Carta removida') })
  }


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) return toast.error('Selecione um arquivo')
    upload.mutate(file)
  }

  return (
    <div className="page-wrapper">
      <PageHeader
        title="Cartas"
        subtitle="Tudo que o Mariduana colocou no papel"
        action={{ label: '+ Nova carta', onClick: () => setShowForm(true) }}
      />

      <div className="filtros"><FiltroPeriodo valor={periodo} onChange={setPeriodo} /></div>
      <div className="cartas-grid">
        {cartas.filter((c) => noPeriodo(c.data || c.created_at, periodo)).map((c) => (
          <CartaCard key={c.id} c={c} onView={() => setViewing(c)} onDelete={() => apagar(c)} />
        ))}

        {carregando ? <Carregando /> : cartas.length === 0 && (
          <div className="empty-state">
            <span><Mail size={40} strokeWidth={1.5} /></span>
            <p>Nenhuma carta ainda.<br />Adicione a primeira!</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showForm && (
          <Modal onClose={() => setShowForm(false)}>
            <h3 className="modal-title">Nova Carta</h3>
            <form onSubmit={handleSubmit} className="form-stack">
              <UploadPasta accept={{ 'image/*': [], 'application/pdf': ['.pdf'] }} arquivo={file} onArquivo={setFile} texto="Escolher a carta" dica="foto ou PDF" />

              <input className="form-input" placeholder="Título" value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} />
              <textarea className="form-input form-textarea" placeholder="Descrição (opcional)" value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} />
              <input className="form-input" type="date" value={form.data} onChange={(e) => setForm({ ...form, data: e.target.value })} />

              <button type="submit" className="btn-primary" disabled={upload.isPending}>
                {upload.isPending ? 'Salvando…' : 'Guardar carta'}
              </button>
            </form>
          </Modal>
        )}

        {viewing && (
          <Modal onClose={() => setViewing(null)} wide>
            <h3 className="modal-title">{viewing.titulo || 'Carta'}</h3>
            <Arquivo c={viewing} grande />
            {viewing.descricao && <p className="modal-desc">{viewing.descricao}</p>}
          </Modal>
        )}
      </AnimatePresence>
      {upload.isPending && <Carregando tela texto="Guardando a carta…" />}
    </div>
  )
}

function Arquivo({ c, grande }: { c: Carta; grande?: boolean }) {
  const url = useSignedUrl(c.path)
  if (!url) return null
  if (c.tipo_arquivo === 'pdf') return grande ? <iframe src={url} className="modal-pdf" title="carta" /> : <div className="carta-pdf-icon"><FileText size={40} strokeWidth={1.5} /></div>
  return <img src={url} alt={c.titulo ?? ''} className={grande ? 'modal-image' : 'carta-img'} />
}

function CartaCard({ c, onView, onDelete }: { c: Carta; onView: () => void; onDelete: () => void }) {
  return (
    <div className="carta-card">
      <div className="carta-preview" onClick={onView}>
        <Arquivo c={c} />
        <div className="carta-overlay"><Eye size={20} /></div>
      </div>
      <div className="carta-meta">
        <div>
          <p className="carta-title">{c.titulo || 'Sem título'}</p>
          {c.data && <p className="carta-from">{c.data}</p>}
        </div>
        <button className="carta-del" onClick={onDelete} aria-label="Excluir">
          <X size={14} />
        </button>
      </div>
    </div>
  )
}
