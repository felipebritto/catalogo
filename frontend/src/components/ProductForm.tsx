import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createProduct } from '../api/products'

export default function ProductForm() {
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState<'active' | 'inactive'>('active')

  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: createProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
      setName('')
      setPrice('')
      setCategory('')
      setStatus('active')
    }
  })

  const handleSubmit = (e: React.SubmitEvent) => {
    e.preventDefault()
    if (!name || Number(price) <= 0) {
      alert('Nome obrigatório e preço > 0')
      return
    }
    mutation.mutate({ name, price: Number(price), category, status })
  }

  return (
    <form onSubmit={handleSubmit}>
      <input value={name} onChange={e => setName(e.target.value)} placeholder="Nome" />
      <input value={price} onChange={e => setPrice(e.target.value)} placeholder="Preço" type="number" />
      <input value={category} onChange={e => setCategory(e.target.value)} placeholder="Categoria" />
      <select value={status} onChange={e => setStatus(e.target.value as 'active' | 'inactive')}>
        <option value="active">Ativo</option>
        <option value="inactive">Inativo</option>
      </select>
      <button type="submit">Criar</button>
    </form>
  )
}