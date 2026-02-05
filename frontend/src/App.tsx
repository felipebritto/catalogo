import { BrowserRouter, Routes, Route } from 'react-router-dom'
import ProductListPage from './pages/ProductListPage'
//import ProductFormPage from './pages/ProductFormPage'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ProductListPage />} />
        {/* <Route path="/create" element={<ProductFormPage />} /> */}
        {/* <Route path="/edit/:id" element={<ProductFormPage />} /> */}
      </Routes>
    </BrowserRouter>
  )
}

export default App