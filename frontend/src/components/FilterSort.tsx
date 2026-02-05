import { useState } from 'react'
import '../styles/FilterSort.css'

interface FilterSortProps {
  onFilterChange: (status: string) => void
  onSortChange: (sortBy: string) => void
  currentStatus?: string
  currentSort?: string
}

export default function FilterSort({
  onFilterChange,
  onSortChange,
  currentStatus = 'all',
  currentSort = 'name'
}: FilterSortProps) {
  const [status, setStatus] = useState(currentStatus)
  const [sortBy, setSortBy] = useState(currentSort)

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value
    setStatus(value)
    onFilterChange(value)
  }

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value
    setSortBy(value)
    onSortChange(value)
  }

  return (
    <div className="filter-sort-container">
      <div className="filter-group">
        <label htmlFor="status-filter">Status:</label>
        <select
          id="status-filter"
          value={status}
          onChange={handleStatusChange}
          className="filter-select"
        >
          <option value="all">Todos</option>
          <option value="active">Ativo</option>
          <option value="inactive">Inativo</option>
        </select>
      </div>

      <div className="sort-group">
        <label htmlFor="sort-select">Ordenar por:</label>
        <select
          id="sort-select"
          value={sortBy}
          onChange={handleSortChange}
          className="filter-select"
        >
          <option value="name">Nome (A-Z)</option>
          <option value="name-desc">Nome (Z-A)</option>
          <option value="price">Preço (Menor)</option>
          <option value="price-desc">Preço (Maior)</option>
          <option value="date">Mais Novos</option>
          <option value="date-desc">Mais Antigos</option>
        </select>
      </div>
    </div>
  )
}