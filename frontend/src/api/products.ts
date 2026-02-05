import axios, { AxiosError } from 'axios'
import type { Product } from '../types/Product'

const api = axios.create({
  baseURL: 'http://localhost:8000'
})

// Tipos de erro personalizados
export class ApiError extends Error {
  public status: number
  public message: string
  public code?: string

  constructor(status: number, message: string, code?: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.message = message
    this.code = code
  }
}

export class NetworkError extends Error {
  constructor(message: string = 'Erro de conexão. Verifique sua internet.') {
    super(message)
    this.name = 'NetworkError'
  }
}

// Mapeador de erros
const handleApiError = (error: unknown): void => {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{ message: string; code?: string }>
    
    // Erro de resposta do servidor
    if (axiosError.response) {
      const status = axiosError.response.status
      const message = axiosError.response.data?.message || axiosError.message
      const code = axiosError.response.data?.code

      switch (status) {
        case 400:
          throw new ApiError(400, message || 'Dados inválidos', code)
        case 401:
          throw new ApiError(401, 'Autenticação inválida', 'UNAUTHORIZED')
        case 403:
          throw new ApiError(403, 'Acesso negado', 'FORBIDDEN')
        case 404:
          throw new ApiError(404, 'Recurso não encontrado', 'NOT_FOUND')
        case 409:
          throw new ApiError(409, 'Conflito: recurso já existe', 'CONFLICT')
        case 500:
          throw new ApiError(500, 'Erro no servidor', 'INTERNAL_SERVER_ERROR')
        case 503:
          throw new ApiError(503, 'Serviço indisponível', 'SERVICE_UNAVAILABLE')
        default:
          throw new ApiError(status, message, code)
      }
    }
    
    // Erro de requisição (sem resposta)
    if (axiosError.request && !axiosError.response) {
      throw new NetworkError('Servidor não respondeu. Tente novamente.')
    }
    
    // Erro ao configurar a requisição
    throw new NetworkError(axiosError.message)
  }
  
  // Erro desconhecido
  throw new ApiError(500, 'Erro desconhecido', 'UNKNOWN_ERROR')
}

// Interceptador de erro global
api.interceptors.response.use(
  response => response,
  error => {
    handleApiError(error)
  }
)

export const getProducts = async (): Promise<Product[]> => {
  const { data } = await api.get('/products')
  return data
}

export const createProduct = async (
  product: Omit<Product, 'id' | 'createdAt'>
): Promise<Product> => {
  const { data } = await api.post('/products', product, {
    headers: { 'X-API-KEY': 'ET2AN3E6s69o7tMGZ1j906rs' }
  })
  return data
}

export const updateProduct = async (
  id: number,
  product: Omit<Product, 'id' | 'createdAt'>
): Promise<Product> => {
  const { data } = await api.put(`/products/${id}`, product, {
    headers: { 'X-API-KEY': 'ET2AN3E6s69o7tMGZ1j906rs' }
  })
  return data
}

export const deleteProduct = async (id: number): Promise<void> => {
  await api.delete(`/products/${id}`, {
    headers: { 'X-API-KEY': 'ET2AN3E6s69o7tMGZ1j906rs' }
  })
}