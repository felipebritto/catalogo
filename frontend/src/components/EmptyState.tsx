import '../styles/EmptyState.css'

interface EmptyStateProps {
  icon?: string
  title: string
  message: string
  action?: {
    label: string
    onClick: () => void
  }
  type?: 'default' | 'search' | 'error'
}

export default function EmptyState({
  icon,
  title,
  message,
  action,
  type = 'default'
}: EmptyStateProps) {
  const defaultIcons = {
    default: '📦',
    search: '🔍',
    error: '⚠️'
  }

  const displayIcon = icon || defaultIcons[type]

  return (
    <div className={`empty-state empty-state-${type}`}>
      <div className="empty-state-icon">{displayIcon}</div>
      <h2 className="empty-state-title">{title}</h2>
      <p className="empty-state-message">{message}</p>
      {action && (
        <button className="empty-state-button" onClick={action.onClick}>
          {action.label}
        </button>
      )}
    </div>
  )
}