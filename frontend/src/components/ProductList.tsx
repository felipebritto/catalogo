import { useQuery } from '@tanstack/react-query'
import { getProducts } from '../api/products'
import type { Product } from '../types/Product'
import ProductItem from './ProductItem'

export default function ProductList() {
  const { data, isLoading, error } = useQuery<Product[]>({ queryKey: ['products'], queryFn: getProducts })

  if (isLoading) return <p>Carregando...</p>
  if (error) return <p>Erro ao carregar produtos</p>
  if (!Array.isArray(data) || data.length === 0) return <p>Nenhum produto encontrado</p>

  return (
    <ul>
      {data.map((p) => (
        <ProductItem key={p.id} product={p} />
      ))}
    </ul>
  )
}