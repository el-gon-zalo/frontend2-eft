import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Cargando from '../Cargando'

function Usuarios() {
    const [usuarios, setUsuarios] = useState([])
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        const controlador = new AbortController()

        async function obtenerUsuarios() {
            try {
                const respuesta = await fetch('/api/usuarios', { signal: controlador.signal })

                if (!respuesta.ok) {
                    throw new Error('No se pudo cargar la lista de usuarios.')
                }

                setUsuarios(await respuesta.json())
            } catch (error) {
                if (!controlador.signal.aborted) {
                    setError(error.message)
                }
            } finally {
                if (!controlador.signal.aborted) {
                    setCargando(false)
                }
            }
        }

        obtenerUsuarios()

        return () => controlador.abort()
    }, [])

    return (
        <main className="contenido">
            <h1 className="subtitle fs-1 fw-bold texto-primario mt-4">Usuarios</h1>

            {cargando ? (
                <Cargando />
            ) : error ? (
                <p role="alert">{error}</p>
            ) : (
                <ul className="list-group mt-4">
                    {usuarios.map(usuario => (
                        <li
                            key={usuario.id}
                            className="list-group-item d-flex justify-content-between align-items-center"
                        >
                            <span className="text-start">
                                <strong>{usuario.nombre}</strong><br />
                                <small className="text-secondary">{usuario.correo}</small>
                            </span>
                            <span className="text-secondary small">
                                {usuario.cantidadPrestamos} {usuario.cantidadPrestamos === 1 ? 'préstamo' : 'préstamos'}
                            </span>
                            <Link to={`/usuario/${usuario.id}`} className="btn btn-todos btn-sm">
                                Ver préstamos
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </main>
    )
}

export default Usuarios