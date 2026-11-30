import { useState, useEffect } from 'react'
import { useMutation } from '@tanstack/react-query'
import { AnimatePresence } from 'framer-motion'
import { useDropzone } from 'react-dropzone'
import { X, Upload } from 'lucide-react'
import toast from 'react-hot-toast'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { supabase, uploadArquivo, useSignedUrl, useTabela } from '../lib/supabase'
import { Modal } from '../components/ui'
import PageHeader from '../components/PageHeader'
import '../components/PageHeader.css'

interface Foto {
  id: string
  path: string
  legenda: string | null
  evento: string | null
  tirada_em: string | null
}

const VAZIO = { legenda: '', evento: '', tirada_em: '' }

export default function Album() {
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(VAZIO)
  const [file, setFile] = useState<File | null>(null)
  const { itens: fotos, add, del } = useTabela<Foto>('fotos', 'tirada_em')

  // Batch reveal: fotos escalam de 0.82 pra 1 quando entram na viewport
  useEffect(() => {
    if (!fotos.length) return
    const ctx = gsap.context(() => {
      ScrollTrigger.batch('.album-item', {
        onEnter: (els) =>
          gsap.from(els, {
            scale: 0.82,
            opacity: 0,
            duration: 0.55,
            stagger: 0.07,
            ease: 'power2.out',
          }),
        once: true,
        start: 'top 92%',
      })
    })
    return () => ctx.revert()
  }, [fotos])

  const upload = useMutation({
    mutationFn: async (f: File) => {
      const path = await uploadArquivo('fotos', f)
      await add.mutateAsync({ path, legenda: form.legenda || null, evento: form.evento || null, tirada_em: form.tirada_em || null })
    },
    onSuccess: () => {
      setShowForm(false)
      setFile(null)
      setForm(VAZIO)
      toast.success('Foto adicionada 📸')
    },
    onError: () => toast.error('Erro ao enviar foto'),
  })

  const apagar = (f: Foto) => {
    if (!confirm('Apagar essa foto?')) return
    supabase.storage.from('kairos').remove([f.path])
    del.mutate(f.id)
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'image/*': [] },
    maxFiles: 1,
    onDrop: ([f]) => f && setFile(f),
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) return toast.error('Selecione uma foto')
    upload.mutate(file)
  }

  // Agrupa por evento
  const events = [...new Set(fotos.map((f) => f.evento || 'Sem evento'))]

  return (
    <div className="page-wrapper">
      <PageHeader emoji="📸" title="Álbum" subtitle="Todas as memórias da Mariduana" action={{ label: '+ Foto', onClick: () => setShowForm(true) }} />

      {fotos.length === 0 && (
        <div className="empty-state"><span>📷</span><p>Nenhuma foto ainda.<br />Começa a guardar as memórias!</p></div>
      )}

      {events.map((event) => (
        <section key={event} className="album-section">
          <h2 className="album-section-title">{event}</h2>
          <div className="album-grid">
            {fotos.filter((f) => (f.evento || 'Sem evento') === event).map((f) => (
              <FotoItem key={f.id} f={f} onDelete={() => apagar(f)} />
            ))}
          </div>
        </section>
      ))}

      <AnimatePresence>
        {showForm && (
          <Modal onClose={() => setShowForm(false)}>
              <h3 className="modal-title">Nova Foto</h3>
              <form onSubmit={handleSubmit} className="form-stack">
                <div {...getRootProps()} className={`dropzone ${isDragActive ? 'dropzone--active' : ''}`}>
                  <input {...getInputProps()} />
                  {file ? <p className="dropzone-file">{file.name}</p> : (<><Upload size={28} color="var(--accent-primary)" /><p>Selecionar foto</p></>)}
                </div>
                <input className="form-input" placeholder="Legenda" value={form.legenda} onChange={(e) => setForm({ ...form, legenda: e.target.value })} />
                <input className="form-input" placeholder="Evento (ex: Primeiro encontro)" value={form.evento} onChange={(e) => setForm({ ...form, evento: e.target.value })} />
                <input className="form-input" type="date" value={form.tirada_em} onChange={(e) => setForm({ ...form, tirada_em: e.target.value })} />
                <button type="submit" className="btn-primary" disabled={upload.isPending}>{upload.isPending ? 'Enviando…' : 'Salvar foto'}</button>
              </form>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  )
}

function FotoItem({ f, onDelete }: { f: Foto; onDelete: () => void }) {
  const url = useSignedUrl(f.path)
  return (
    <div className="album-item">
      {url && <img src={url} alt={f.legenda ?? ''} loading="lazy" />}
      {f.legenda && <p className="album-caption">{f.legenda}</p>}
      <button className="album-del" onClick={onDelete} aria-label="Excluir"><X size={12} /></button>
    </div>
  )
}
