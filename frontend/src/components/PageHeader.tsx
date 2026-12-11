import { useLocation } from 'react-router-dom'
import { featurePreviewPhotos } from '../data/placeholderPhotos'
import './PageHeader.css'

interface PageHeaderProps {
  title: string
  subtitle?: string
  action?: { label: string; onClick: () => void }
}

export default function PageHeader({ title, subtitle, action }: PageHeaderProps) {
  const foto = featurePreviewPhotos[useLocation().pathname.slice(1)]
  return (
    <header className="page-header">
      <div className="page-header-text">
        <div>
          <h1 className="page-header-title">{title}</h1>
          {subtitle && <p className="page-header-subtitle">{subtitle}</p>}
        </div>
        {action && (
          <button className="btn-primary page-header-acao" onClick={action.onClick}>
            {action.label}
          </button>
        )}
      </div>
      {foto && (
        <figure className="polaroid page-header-polaroid" aria-hidden>
          <img src={foto} alt="" />
        </figure>
      )}
    </header>
  )
}
