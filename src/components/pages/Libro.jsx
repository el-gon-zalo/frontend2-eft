import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Cargando from '../Cargando'
import useCarrito from '../hooks/useCarrito'

const OBTENER_LIBRO = `
    query ObtenerLibro($id: Int!) {
        libro(id: $id) {
            nombre
            img
            autor
            categoria
            anio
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

function Libro() {
    const { id } = useParams()
    return <DetalleLibro key={id} id={Number(id)} />
}

function DetalleLibro({ id }) {
    const [libro, setLibro] = useState(null)
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState(null)
    const [agregando, setAgregando] = useState(false)
    const [mensaje, setMensaje] = useState(null)
    const { estaReservada, agregarReserva } = useCarrito()

    const clave = `libro-${id}`
    const enCarrito = estaReservada(clave)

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

    async function manejarAgregarAlCarrito() {
        if (agregando || enCarrito || !libro || libro.stock <= 0) return

        setAgregando(true)
        setMensaje(null)

        try {
            const respuesta = await fetch('/graphql', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    query: REDUCIR_STOCK,
                    variables: { id }
                })
            })

            if (!respuesta.ok) {
                throw new Error('No se pudo agregar el libro al carrito.')
            }

            const resultado = await respuesta.json()

            if (resultado.errors?.length) {
                throw new Error(resultado.errors[0].message)
            }

            setLibro(prev => ({ ...prev, stock: resultado.data.reducirStock.stock }))
            agregarReserva({
                clave,
                tipo: 'compra',
                libroId: id,
                nombre: libro.nombre,
                autor: libro.autor,
                precio: libro.precio
            })
            setMensaje({ tipo: 'success', texto: 'Libro agregado al carrito.' })
        } catch (error) {
            setMensaje({ tipo: 'danger', texto: error.message })
        } finally {
            setAgregando(false)
        }
    }

    const sinStock = libro && libro.stock <= 0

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
                        className="img-fluid d-block mx-auto mb-3 mt-4"
                        style={{ width: '400px' }}
                    />

                    <p className="card-text text-secondary">{libro.autor}</p>
                    <p>ISBN: {libro.isbn}</p>
                    <p>Año de publicación: {libro.anio}</p>
                    <p className="card-text fs-6">Categoría: {libro.categoria}</p>
                    <p>Descripción: {libro.descripcion}</p>
                    <p className="card-text fs-5">Precio: ${libro.precio.toLocaleString('es-CL')}</p>
                    <p className="card-text text-secondary small">Stock disponible: {libro.stock}</p>

                    {mensaje && (
                        <div className={`alert alert-${mensaje.tipo}`} role="alert">
                            {mensaje.texto}
                        </div>
                    )}

                    <div className="pt-4 d-flex justify-content-center gap-3">
                        <button
                            type="button"
                            className="btn btn-todos btn-lg fs-6"
                            onClick={manejarAgregarAlCarrito}
                            disabled={agregando || enCarrito || sinStock}
                        >
                            {enCarrito
                                ? 'Ya está en el carrito'
                                : sinStock
                                    ? 'Sin stock'
                                    : agregando
                                        ? 'Agregando...'
                                        : 'Agregar al carrito de compras'}
                        </button>

                        <Link to={`/libro/${id}/fechas`} className="btn btn-todos btn-lg fs-6">
                            Ver fechas disponibles para reservar
                        </Link>
                    </div>
                </>
            ) : (
                <p>Libro no encontrado.</p>
            )}

            <div className="mt-5 d-flex justify-content-between w-100">
                <Link to={`/libros`} className="btn btn-todos mt-5">
                    Volver a libros
                </Link>
                <Link to={`/carrito`} className="btn btn-todos mt-5">
                    Ir al carrito
                </Link>
            </div>
        </main>
    )
}

export default Libro