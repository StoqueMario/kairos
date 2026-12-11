/*
 * From Uiverse.io by 3bdel3ziz-T - https://uiverse.io/3bdel3ziz-T/short-warthog-21
 * MIT License, Copyright (c) Ma7moud344, 3bdel3ziz-T (3bdel3zizT)
 *
 * Adaptado: React + react-dropzone (clicar ou arrastar), cores da paleta Kairos,
 * sem a animação de flutuar; a pasta abre no hover e quando um arquivo é arrastado por cima.
 */
import { useDropzone, type Accept } from 'react-dropzone'
import './UploadPasta.css'

interface Props {
  accept: Accept
  arquivo: File | null
  onArquivo: (f: File) => void
  texto?: string
  dica?: string
}

export default function UploadPasta({ accept, arquivo, onArquivo, texto = 'Escolher arquivo', dica }: Props) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept,
    maxFiles: 1,
    onDrop: ([f]) => f && onArquivo(f),
  })

  return (
    <div {...getRootProps({ className: `upload-pasta ${isDragActive ? 'upload-pasta--aberta' : ''}` })}>
      <div className="upload-pasta-folder" aria-hidden>
        <div className="upload-pasta-front">
          <div className="upload-pasta-tip" />
          <div className="upload-pasta-cover" />
        </div>
        <div className="upload-pasta-back upload-pasta-cover" />
      </div>
      <span className="upload-pasta-label">
        <input {...getInputProps()} />
        {arquivo ? arquivo.name : texto}
        {!arquivo && dica && <small>{dica}</small>}
      </span>
    </div>
  )
}
