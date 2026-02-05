import type { Product } from '../types/Product'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteProduct } from '../api/products'

interface Props {
  product: Product
}

export default function ProductItem({ product }: Props) {
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: () => deleteProduct(product.id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['products'] })
  })

  return (
    <li>
      {product.name} - R${product.price} ({product.status})
      <button onClick={() => mutation.mutate()}>Excluir</button>
    </li>
  )
}