import { useState, useCallback } from 'react'
import { ApiError, NetworkError } from '../api/products'

interface ToastError {
  id: string
  message: string
  type: 'error' | 'warning' | 'success'
}

export function useErrorHandler() {
  const [toasts, setToasts] = useState<ToastError[]>([])

  const showError = useCallback((error: unknown, customMessage?: string) => {
    let message = customMessage || 'Ocorreu um erro'
    let type: 'error' | 'warning' | 'success' = 'error'

    if (error instanceof ApiError) {
      message = customMessage || error.message
      if (error.status === 503) type = 'warning'
    } else if (error instanceof NetworkError) {
      message = customMessage || error.message
      type = 'warning'
    } else if (error instanceof Error) {
      message = customMessage || error.message
    }

    const id = Date.now().toString()
    setToasts(prev => [...prev, { id, message, type }])

    return id
  }, [])

  const showSuccess = useCallback((message: string) => {
    const id = Date.now().toString()
    setToasts(prev => [...prev, { id, message, type: 'success' }])
    return id
  }, [])

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id))
  }, [])

  return { toasts, showError, showSuccess, removeToast }
}