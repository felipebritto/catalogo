import { useEffect, useState } from 'react'
import '../styles/ErrorToast.css'

interface ErrorToastProps {
  message: string
  type?: 'error' | 'warning' | 'success'
  duration?: number
  onClose?: () => void
}

export default function ErrorToast({
  message,
  type = 'error',
  duration = 5000,
  onClose
}: ErrorToastProps) {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false)
      onClose?.()
    }, duration)

    return () => clearTimeout(timer)
  }, [duration, onClose])

  if (!isVisible) return null

  return (
    <div className={`error-toast error-toast-${type}`}>
      <div className="error-toast-content">
        <span className="error-toast-icon">
          {type === 'error' && '❌'}
          {type === 'warning' && '⚠️'}
          {type === 'success' && '✅'}
        </span>
        <span className="error-toast-message">{message}</span>
      </div>
      <button
        className="error-toast-close"
        onClick={() => {
          setIsVisible(false)
          onClose?.()
        }}
      >
        ✕
      </button>
    </div>
  )
}