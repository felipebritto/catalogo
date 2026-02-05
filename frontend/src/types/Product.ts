export interface Product {
  id: number
  name: string
  price: number
  category: string
  status: 'active' | 'inactive'
  createdAt: string
}
