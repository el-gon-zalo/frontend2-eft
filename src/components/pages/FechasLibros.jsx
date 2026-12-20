import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Cargando from '../Cargando'
import useCarrito from '../hooks/useCarrito.js'
import { parsearFecha, sumarDias, formatearFecha, aISO } from '../../utils/fechas.js'

const fechas = [
    { id: 1, fecha: '2026-12-21' },
    { id: 2, fecha: '2026-12-28' },
    { id: 3, fecha: '2027-01-04' },
]

const DIAS_PRESTAMO = 7

const OBTENER_LIBRO = `
    query ObtenerLibro($id: Int!) {
        libro(id: $id) {
            nombre
            img
            autor
            categoria
            precio
            descripcion
            isbn
            stock
        }
    }
`

const REDUCIR_STOCK = `
    mutation ReducirStock($id: Int!) {
        reducirStock(id: $id) {
            stock
        }
    }
`

const AUMENTAR_STOCK = `
    mutation AumentarStock($id: Int!) {
        aumentarStock(id: $id) {
            stock
        }
    }
`

function FechasLibros() {
    const { id } = useParams()
    return <DetalleFechasLibros key={id} id={Number(id)} />
}

function DetalleFechasLibros({ id }) {
    const [libro, setLibro] = useState(null)
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState(null)
    const [procesando, setProcesando] = useState(false)
    const [mensaje, setMensaje] = useState(null)

    const { estaReservada, agregarReserva, quitarReserva } = useCarrito()

    async function alternarReserva(fecha) {
        if (procesando || !libro) return

        const clave = `libro-${id}-${fecha.id}`
        const yaReservada = estaReservada(clave)

        if (!yaReservada && libro.stock <= 0) {
            setMensaje({ tipo: 'danger', texto: 'No hay stock disponible.' })
            return
        }

        setProcesando(true)
        setMensaje(null)

        try {
            const respuesta = await fetch('/graphql', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    query: yaReservada ? AUMENTAR_STOCK : REDUCIR_STOCK,
                    variables: { id }
                })
            })

            if (!respuesta.ok) {
                throw new Error('No se pudo actualizar la reserva.')
            }

            const resultado = await respuesta.json()

            if (resultado.errors?.length) {
                throw new Error(resultado.errors[0].message)
            }

            const nuevoStock = yaReservada
                ? resultado.data.aumentarStock.stock
                : resultado.data.reducirStock.stock

            setLibro(prev => ({ ...prev, stock: nuevoStock }))

            if (yaReservada) {
                quitarReserva(clave)
            } else {
                const inicio = parsearFecha(fecha.fecha)
                const devolucion = sumarDias(inicio, DIAS_PRESTAMO)

                agregarReserva({
                    clave,
                    tipo: 'reserva',
                    libroId: id,
                    nombre: libro.nombre,
                    autor: libro.autor,
                    fechaId: fecha.id,
                    dia: formatearFecha(inicio),
                    fechaDevolucion: formatearFecha(devolucion),
                    fechaPrestamoISO: aISO(inicio),
                    fechaDevolucionISO: aISO(devolucion),
                    precio: 0
                })
            }
        } catch (error) {
            setMensaje({ tipo: 'danger', texto: error.message })
        } finally {
            setProcesando(false)
        }
    }

    useEffect(() => {
        const controlador = new AbortController()

        async function obtenerLibro() {
            try {
                const respuesta = await fetch('/graphql', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        query: OBTENER_LIBRO,
                        variables: { id }
                    }),
                    signal: controlador.signal
                })

                if (!respuesta.ok) {
                    throw new Error('No se pudo cargar la ficha del libro.')
                }

                const resultado = await respuesta.json()

                if (resultado.errors?.length) {
                    throw new Error(resultado.errors[0].message)
                }

                setLibro(resultado.data.libro)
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

        obtenerLibro()

        return () => controlador.abort()
    }, [id])

    return (
        <main className="contenido">
            {cargando ? (
                <Cargando />
            ) : error ? (
                <p role="alert">{error}</p>
            ) : libro ? (
                <>
                    <h1 className="subtitle fs-1 fw-bold texto-primario mt-4">{libro.nombre}</h1>
                    <img
                        src={libro.img}
                        alt={`Portada de ${libro.nombre}`}
                        className="img-fluid d-block mx-auto mb-3"
                        style={{ width: '400px' }}
                    />

                    <p className="card-text text-secondary small">Stock disponible: {libro.stock}</p>

                    <h2 className="fs-3 fw-bold texto-primario mt-4">Fechas disponibles para préstamo</h2>
                    <p className="text-secondary small">
                        El préstamo dura {DIAS_PRESTAMO} días y reservar no tiene costo.
                    </p>

                    {mensaje && (
                        <div className={`alert alert-${mensaje.tipo}`} role="alert">
                            {mensaje.texto}
                        </div>
                    )}

                    <ul className="list-group">
                        {fechas.map(f => {
                            const reservada = estaReservada(`libro-${id}-${f.id}`)
                            const inicio = parsearFecha(f.fecha)
                            const devolucion = sumarDias(inicio, DIAS_PRESTAMO)
                            const sinStock = libro.stock <= 0 && !reservada

                            return (
                                <li key={f.id} className="list-group-item d-flex justify-content-between align-items-center">
                                    <span className="text-start">
                                        <strong>{formatearFecha(inicio)}</strong><br />
                                        <small className="text-secondary">
                                            Devolución: {formatearFecha(devolucion)}
                                        </small>
                                    </span>

                                    <button
                                        type="button"
                                        className={reservada ? "btn btn-todos btn-todos-activo" : "btn btn-todos"}
                                        onClick={() => alternarReserva(f)}
                                        disabled={procesando || sinStock}
                                    >
                                        {reservada ? "Anular reserva" : sinStock ? "Sin stock" : "Reservar"}
                                    </button>
                                </li>
                            )
                        })}
                    </ul>

                    <div className="mt-5 d-flex justify-content-between w-100">
                        <Link to={`/libro/${id}`} className="btn btn-todos">
                            Volver al libro
                        </Link>
                        <Link to="/carrito" className="btn btn-todos">
                            Ver carrito
                        </Link>
                    </div>
                </>
            ) : (
                <p>Libro no encontrado.</p>
            )}
        </main>
    )
}

export default FechasLibros