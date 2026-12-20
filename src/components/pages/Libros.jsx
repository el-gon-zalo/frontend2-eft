import "./Libros.css"
import { useState, useMemo } from 'react'
import TarjetaLibro from '../TarjetaLibro'

const MAX_RESULTADOS = 10 //tope máximo de 10 solicitado por la tarea

function Libros({ libros }) {
    const [menuAbierto, setMenuAbierto] = useState(false)
    const [categoriaSeleccionada, setCategoriaSeleccionada] = useState(null)

    
    const categorias = useMemo(() => {
        return [...new Set(libros.map(libro => libro.categoria))].sort()
    }, [libros])

    const librosMostrados = categoriaSeleccionada
        ? libros
            .filter(libro => libro.categoria === categoriaSeleccionada)
            .slice(0, MAX_RESULTADOS)
        : libros

    const seleccionarCategoria = (categoria) => {
        setCategoriaSeleccionada(categoria)
        setMenuAbierto(false)
    }

    return <main className="contenido">
        <div className="subtitle fs-1 mt-5">Libros disponibles</div>

        <div className="filtro-categorias">
            <button
                type="button"
                className="btn-categorias"
                onClick={() => setMenuAbierto(!menuAbierto)}
                aria-expanded={menuAbierto}
            >
                {categoriaSeleccionada ?? "Filtrar por Categoría"} ▾
            </button>

            {menuAbierto && (
                <ul className="menu-categorias">
                    <li>
                        <button type="button" onClick={() => seleccionarCategoria(null)}>
                            Todas
                        </button>
                    </li>
                    {categorias.map(categoria => (
                        <li key={categoria}>
                            <button
                                type="button"
                                className={categoria === categoriaSeleccionada ? "activa" : ""}
                                onClick={() => seleccionarCategoria(categoria)}
                            >
                                {categoria}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>

        <div className="libros-cont">
            {librosMostrados.length > 0 ? (
                librosMostrados.map(libro => (
                    <TarjetaLibro key={libro.id} libro={libro} />
                ))
            ) : (
                <p>No hay libros en esta categoría.</p>
            )}
        </div>
    </main>
}

export default Libros