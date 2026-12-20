import { useEffect, useState } from 'react'
import './App.css'
import Header from './components/Header'
import Hero from './components/Hero'
import PiePagina from './components/PiePagina'
import Contacto from './components/pages/Contacto'
import Libro from './components/pages/Libro'
import Libros from './components/pages/Libros'
import FechasLibros from './components/pages/FechasLibros'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Cargando from './components/Cargando'
import CarritoProvider from './context/CarritoProvider'
import Carrito from './components/pages/Carrito'
import Inicio from './components/pages/Inicio'
import Usuarios from './components/pages/Usuarios'
import Usuario from './components/pages/Usuario'

function App() {
  const [libros, setLibros] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const obtenerDatos = async () => {
      try {
        const [resLibros] = await Promise.all([
          fetch("/api/libros"),
        ])

        if (!resLibros.ok) {
          throw new Error("Error al cargar los libros")
        }

        setLibros(await resLibros.json())

      } catch (error) {
        setError(error.message)

      } finally {
        setLoading(false)
      }
    }

    obtenerDatos()
  }, [])

  return (
    <Router>
      <CarritoProvider>
        <Header />
        <Hero />

        {loading ? (
          <Cargando />
        ) : error ? (
          <div style={{ color: "red", fontWeight: "bolder" }}>
            <img style={{ width: "30px" }} src="/img/warning.png" alt="Advertencia" />&nbsp;
            No se pudo cargar los datos.
          </div>
        ) : (
          <Routes>
            <Route path="/" element={<Inicio libros={libros}/>} />
            <Route path="/libros" element={<Libros libros={libros} setLibros={setLibros} />} />
            <Route path="/libro/:id" element={<Libro />} />
            <Route path="/libro/:id/fechas" element={<FechasLibros />} />

            <Route path="/contacto" element={<Contacto />} />
            <Route path="/carrito" element={<Carrito />} />

            <Route path="/usuarios" element={<Usuarios />} />
            <Route path="/usuario/:id" element={<Usuario />} />
          </Routes>
        )}

        <PiePagina />
      </CarritoProvider>
    </Router>
  )
}

export default App