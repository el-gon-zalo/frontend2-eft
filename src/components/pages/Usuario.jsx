import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Cargando from '../Cargando'
import { parsearFecha, formatearFecha } from '../../utils/fechas.js'

const OBTENER_USUARIO = `
    query ObtenerUsuario($id: Int!) {
        usuario(id: $id) {
            nombre
            correo
            prestamos {
                id
                fechaPrestamo
                fechaDevolucion
                libro {
                    nombre
                    autor
                    isbn
                }
            }
        }
    }
`

function Usuario() {
    const { id } = useParams()
    return <DetalleUsuario key={id} id={Number(id)} />
}

function DetalleUsuario({ id }) {
    const [usuario, setUsuario] = useState(null)
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        const controlador = new AbortController()

        async function obtenerUsuario() {
            try {
                const respuesta = await fetch('/graphql', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        query: OBTENER_USUARIO,
                        variables: { id }
                    }),
                    signal: controlador.signal
                })

                if (!respuesta.ok) {
                    throw new Error('No se pudo cargar el usuario.')
                }

                const resultado = await respuesta.json()

                if (resultado.errors?.length) {
                    throw new Error(resultado.errors[0].message)
                }

                setUsuario(resultado.data.usuario)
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

        obtenerUsuario()

        return () => controlador.abort()
    }, [id])

    const hoy = new Date()
    hoy.setHours(0, 0, 0, 0)

    return (
        <main className="contenido">
            {cargando ? (
                <Cargando />
            ) : error ? (
                <p role="alert">{error}</p>
            ) : usuario ? (
                <>
                    <h1 className="subtitle fs-1 fw-bold texto-primario mt-4">{usuario.nombre}</h1>
                    <p className="text-secondary">{usuario.correo}</p>

                    <h2 className="fs-3 fw-bold texto-primario mt-4">Libros en préstamo</h2>

                    {usuario.prestamos.length === 0 ? (
                        <p className="text-secondary">Este usuario no tiene préstamos.</p>
                    ) : (
                        <div className="table-responsive">
                            <table className="table align-middle">
                                <thead>
                                    <tr>
                                        <th>Título</th>
                                        <th>Autor</th>
                                        <th>ISBN</th>
                                        <th>Fecha de préstamo</th>
                                        <th>Fecha de devolución</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {usuario.prestamos.map(p => {
                                        const vencido = parsearFecha(p.fechaDevolucion) < hoy

                                        return (
                                            <tr key={p.id}>
                                                <td>{p.libro?.nombre ?? 'Libro no disponible'}</td>
                                                <td>{p.libro?.autor}</td>
                                                <td>{p.libro?.isbn}</td>
                                                <td>{formatearFecha(parsearFecha(p.fechaPrestamo))}</td>
                                                <td>
                                                    {formatearFecha(parsearFecha(p.fechaDevolucion))}
                                                    {vencido && <span className="badge text-bg-danger ms-2">Vencido</span>}
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            ) : (
                <p>Usuario no encontrado.</p>
            )}

            <div className="mt-5">
                <Link to="/usuarios" className="btn btn-todos">
                    Volver a usuarios
                </Link>
            </div>
        </main>
    )
}

export default Usuario