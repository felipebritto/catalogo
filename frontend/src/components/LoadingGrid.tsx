import '../styles/LoadingGrid.css'

export default function LoadingGrid() {
  return (
    <ul className="loading-grid">
      {Array.from({ length: 9 }).map((_, i) => (
        <li key={i} className="loading-item">
          <div className="skeleton-title"></div>
          <div className="skeleton-text"></div>
          <div className="skeleton-text short"></div>
          <div className="skeleton-buttons">
            <div className="skeleton-button"></div>
            <div className="skeleton-button"></div>
          </div>
        </li>
      ))}
    </ul>
  )
}