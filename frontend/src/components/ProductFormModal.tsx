import { useState, useEffect } from 'react'
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query'
import { createProduct, updateProduct, getProducts } from '../api/products'
import type { Product } from '../types/Product'

interface ProductFormModalProps {
  isOpen: boolean
  onClose: () => void
  productId?: number
}

export default function ProductFormModal({ isOpen, onClose, productId }: ProductFormModalProps) {
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState<'active' | 'inactive'>('active')
  const [error, setError] = useState<string>('')

  const queryClient = useQueryClient()
  
  const { data: products } = useQuery({
    queryKey: ['products'],
    queryFn: getProducts,
    enabled: isOpen && productId !== undefined
  })

  const product = products?.find(p => p.id === productId)

  useEffect(() => {
    if (product) {
      setName(product.name)
      setPrice(String(product.price))
      setCategory(product.category)
      setStatus(product.status)
      setError('')
    } else if (isOpen && !productId) {
      setName('')
      setPrice('')
      setCategory('')
      setStatus('active')
      setError('')
    }
  }, [product, isOpen, productId])

  const createMutation = useMutation({
    mutationFn: createProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
      handleClose()
    },
    onError: () => {
      setError('Erro ao criar produto')
    }
  })

  const updateMutation = useMutation({
    mutationFn: (data: Omit<Product, 'id' | 'createdAt'>) => updateProduct(productId!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
      handleClose()
    },
    onError: () => {
      setError('Erro ao atualizar produto')
    }
  })

  const handleClose = () => {
    setName('')
    setPrice('')
    setCategory('')
    setStatus('active')
    setError('')
    onClose()
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!name.trim()) {
      setError('Nome é obrigatório')
      return
    }

    const priceNum = Number(price)
    if (isNaN(priceNum) || priceNum <= 0) {
      setError('Preço deve ser maior que 0')
      return
    }

    const payload = { name, price: priceNum, category, status }
    if (productId) {
      updateMutation.mutate(payload)
    } else {
      createMutation.mutate(payload)
    }
  }

  if (!isOpen) return null

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{productId ? 'Editar Produto' : 'Novo Produto'}</h2>
          <button onClick={handleClose} className="close-btn" type="button">&times;</button>
        </div>
        <form onSubmit={handleSubmit} className="modal-body">
          {error && <div className="error-message">{error}</div>}
          
          <div className="form-group">
            <label htmlFor="name">Nome *</label>
            <input 
              id="name"
              value={name} 
              onChange={e => setName(e.target.value)} 
              placeholder="Nome do produto" 
            />
          </div>

          <div className="form-group">
            <label htmlFor="price">Preço *</label>
            <input 
              id="price"
              value={price} 
              onChange={e => setPrice(e.target.value)} 
              placeholder="0.00" 
              type="number"
              step="0.01"
              min="0"
            />
          </div>

          <div className="form-group">
            <label htmlFor="category">Categoria</label>
            <input 
              id="category"
              value={category} 
              onChange={e => setCategory(e.target.value)} 
              placeholder="Categoria" 
            />
          </div>

          <div className="form-group">
            <label htmlFor="status">Status</label>
            <select 
              id="status"
              value={status} 
              onChange={e => setStatus(e.target.value as 'active' | 'inactive')}
            >
              <option value="active">Ativo</option>
              <option value="inactive">Inativo</option>
            </select>
          </div>

          <div className="modal-footer">
            <button type="button" onClick={handleClose}>Cancelar</button>
            <button 
              type="submit" 
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {productId ? 'Atualizar' : 'Criar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}