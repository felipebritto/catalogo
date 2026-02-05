import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getProducts, deleteProduct, ApiError, NetworkError } from '../api/products'
import type { Product } from '../types/Product'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import ProductFormModal from '../components/ProductFormModal'
import ConfirmDeleteModal from '../components/ConfirmDeleteModal'
import SearchBar from '../components/SearchBar'
import FilterSort from '../components/FilterSort'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import ErrorToast from '../components/ErrorToast'
import Pagination from '../components/Pagination'
import { useErrorHandler } from '../hooks/useErrorHandler'
import '../styles/Pagination.css'

export default function ProductListPage() {
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [editingProductId, setEditingProductId] = useState<number | undefined>()
  const [deletingProductId, setDeletingProductId] = useState<number | undefined>()
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(9)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortBy, setSortBy] = useState('name')
  
  const { toasts, showError, showSuccess, removeToast } = useErrorHandler()
  
  const { data, isLoading, error } = useQuery<Product[]>({ 
    queryKey: ['products'], 
    queryFn: getProducts,
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000)
  })
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
      setDeletingProductId(undefined)
      showSuccess('Produto deletado com sucesso!')
    },
    onError: (error) => {
      showError(error, 'Erro ao deletar produto. Tente novamente.')
    }
  })

  if (isLoading) return <LoadingSpinner message="Carregando produtos..." />
  
  if (error) {
    return (
      <section>
        <h1>Lista de Produtos</h1>
        <EmptyState
          type="error"
          title="Erro ao Carregar"
          message={
            error instanceof NetworkError
              ? 'Conexão perdida. Verifique sua internet.'
              : error instanceof ApiError && error.status === 503
              ? 'Serviço temporariamente indisponível. Tente em alguns instantes.'
              : 'Ocorreu um erro ao carregar os produtos.'
          }
          action={{
            label: 'Tentar Novamente',
            onClick: () => window.location.reload()
          }}
        />
      </section>
    )
  }

  if (!data || data.length === 0) {
    return (
      <section>
        <h1>Lista de Produtos</h1>
        <EmptyState
          type="default"
          title="Nenhum Produto Encontrado"
          message="Você ainda não tem produtos cadastrados. Comece criando seu primeiro produto!"
          action={{
            label: '+ Criar Primeiro Produto',
            onClick: () => setShowCreateModal(true)
          }}
        />
        <ProductFormModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          productId={undefined}
        />
      </section>
    )
  }

  // Filtrar e ordenar produtos
  let filteredData = data.filter(product =>
    (product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.category.toLowerCase().includes(searchQuery.toLowerCase())) &&
    (statusFilter === 'all' || product.status === statusFilter)
  )

  filteredData = filteredData.sort((a, b) => {
    switch (sortBy) {
      case 'name':
        return a.name.localeCompare(b.name)
      case 'name-desc':
        return b.name.localeCompare(a.name)
      case 'price':
        return a.price - b.price
      case 'price-desc':
        return b.price - a.price
      case 'date':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      case 'date-desc':
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      default:
        return 0
    }
  })

  // Paginação
  const totalPages = Math.ceil(filteredData.length / pageSize)
  const startIndex = (currentPage - 1) * pageSize
  const endIndex = startIndex + pageSize
  const paginatedData = filteredData.slice(startIndex, endIndex)

  const deletingProduct = data?.find(p => p.id === deletingProductId)

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handlePageSizeChange = (size: number) => {
    setPageSize(size)
    setCurrentPage(1)
  }

  const handleSearch = (query: string) => {
    setSearchQuery(query)
    setCurrentPage(1)
  }

  const handleFilterChange = (status: string) => {
    setStatusFilter(status)
    setCurrentPage(1)
  }

  const handleSortChange = (sort: string) => {
    setSortBy(sort)
    setCurrentPage(1)
  }

  return (
    <section>
      <h1>Lista de Produtos</h1>
      <button onClick={() => setShowCreateModal(true)}>+ Criar Produto</button>
      
      <SearchBar onSearch={handleSearch} />
      
      <FilterSort
        onFilterChange={handleFilterChange}
        onSortChange={handleSortChange}
        currentStatus={statusFilter}
        currentSort={sortBy}
      />

      {paginatedData.length === 0 ? (
        <EmptyState
          type="search"
          title="Nenhum Resultado"
          message={`Nenhum produto encontrado para "${searchQuery}". Tente uma busca diferente ou ajuste os filtros.`}
          action={{
            label: 'Limpar Filtros',
            onClick: () => {
              setSearchQuery('')
              setStatusFilter('all')
              setSortBy('name')
              setCurrentPage(1)
            }
          }}
        />
      ) : (
        <>
          <ul className="product-list">
            {paginatedData.map((p) => (
              <li key={p.id}>
                <div>
                  <h3>{p.name}</h3>
                  <p>R${p.price}</p>
                  <p><small>({p.status})</small></p>
                </div>
                <div>
                  <button onClick={() => setEditingProductId(p.id)}>Editar</button>
                  <button onClick={() => setDeletingProductId(p.id)}>Excluir</button>
                </div>
              </li>
            ))}
          </ul>

          {totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              pageSize={pageSize}
              onPageSizeChange={handlePageSizeChange}
            />
          )}
        </>
      )}

      <ProductFormModal
        isOpen={showCreateModal || editingProductId !== undefined}
        onClose={() => {
          setShowCreateModal(false)
          setEditingProductId(undefined)
        }}
        productId={editingProductId}
      />

      <ConfirmDeleteModal
        isOpen={deletingProductId !== undefined}
        title="Deletar Produto"
        message={`Tem certeza que deseja deletar o produto "${deletingProduct?.name}"? Esta ação não pode ser desfeita.`}
        onConfirm={() => mutation.mutate(deletingProductId!)}
        onCancel={() => setDeletingProductId(undefined)}
        isLoading={mutation.isPending}
      />

      {toasts.map(toast => (
        <ErrorToast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          onClose={() => removeToast(toast.id)}
        />
      ))}
    </section>
  )
}