import { Link } from 'react-router-dom'
import useCarrito from '../hooks/useCarrito'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const AUMENTAR_STOCK = `
    mutation AumentarStock($id: Int!) {
        aumentarStock(id: $id) {
            stock
        }
    }
`

function Carrito() {
    const { items, quitarReserva } = useCarrito()

    const reservas = items.filter(item => item.tipo === 'reserva')
    const compras = items.filter(item => item.tipo !== 'reserva')
    const total = compras.reduce((suma, item) => suma + (item.precio ?? 0), 0)
    const hayLibrosComprados = compras.some(item => item.libroId)

    const navigate = useNavigate()
    const [usuarios, setUsuarios] = useState([])
    const [usuarioId, setUsuarioId] = useState('')
    const [confirmando, setConfirmando] = useState(false)
    const [mensaje, setMensaje] = useState(null)

    // Si el usuario no eligió ninguno, se usa el primero de la lista
    const usuarioSeleccionado = usuarioId || String(usuarios[0]?.id ?? '')

    useEffect(() => {
        const controlador = new AbortController()

        async function cargarUsuarios() {
            try {
                const respuesta = await fetch('/api/usuarios', { signal: controlador.signal })
                if (!respuesta.ok) throw new Error()
                setUsuarios(await respuesta.json())
            } catch {
                // Sin usuarios, el botón de confirmar queda deshabilitado
            }
        }

        cargarUsuarios()

        return () => controlador.abort()
    }, [])

    async function confirmarReservas() {
        if (confirmando || !usuarioSeleccionado) return

        setConfirmando(true)
        setMensaje(null)

        try {
            for (const reserva of reservas) {
                const respuesta = await fetch('/graphql', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        query: CREAR_PRESTAMO,
                        variables: {
                            usuarioId: Number(usuarioSeleccionado),
                            libroId: reserva.libroId,
                            fechaPrestamo: reserva.fechaPrestamoISO,
                            fechaDevolucion: reserva.fechaDevolucionISO
                        }
                    })
                })

                if (!respuesta.ok) {
                    throw new Error(`No se pudo confirmar la reserva de "${reserva.nombre}".`)
                }

                const resultado = await respuesta.json()

                if (resultado.errors?.length) {
                    throw new Error(resultado.errors[0].message)
                }

                // Sale del carrito sin reponer stock (a diferencia de "Anular reserva")
                quitarReserva(reserva.clave)
            }

            navigate(`/usuario/${usuarioSeleccionado}`)
        } catch (error) {
            setMensaje({ tipo: 'danger', texto: error.message })
        } finally {
            setConfirmando(false)
        }
    }

    const CREAR_PRESTAMO = `
    mutation CrearPrestamo($usuarioId: Int!, $libroId: Int!, $fechaPrestamo: String!, $fechaDevolucion: String!) {
        crearPrestamo(usuarioId: $usuarioId, libroId: $libroId, fechaPrestamo: $fechaPrestamo, fechaDevolucion: $fechaDevolucion) {
            id
        }
    }
    `

    async function quitar(item) {
        quitarReserva(item.clave)

        // Compras y reservas de libros tienen libroId: se repone su stock
        if (item.libroId) {
            try {
                await fetch('/graphql', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        query: AUMENTAR_STOCK,
                        variables: { id: item.libroId }
                    })
                })
            } catch {
                // Si falla, el carrito igual queda actualizado
            }
        }
    }

    return (
        <main className="contenido">
            <h1 className="subtitle fs-1 fw-bold texto-primario mt-4">Carrito</h1>

            <img
                src="/img/carrito.jpg"
                alt="Logo Carrito"
                width="120"
                height="120"
                className="d-block mx-auto mb-4"
                title="Logo"
                loading="lazy"
            />

            {items.length === 0 ? (
                <p className="text-secondary">Aún no tienes compras ni reservas en el carrito.</p>
            ) : (
                <>
                    {compras.length > 0 && (
                        <section className="mb-5">
                            <h2 className="fs-3 fw-bold texto-primario">Compras</h2>

                            <ul className="list-group">
                                {compras.map(item => (
                                    <li key={item.clave} className="list-group-item d-flex justify-content-between align-items-center">
                                        <span className="text-start">
                                            <strong>{item.nombre} - {item.autor}</strong><br />
                                            <small className="text-secondary">
                                                {item.dia}{item.hora ? `, ${item.hora}` : ''}
                                            </small>
                                        </span>
                                        <span className="fw-semibold">${item.precio.toLocaleString('es-CL')}</span>
                                        <button
                                            type="button"
                                            className="btn btn-outline-danger btn-sm"
                                            onClick={() => quitar(item)}
                                        >
                                            Quitar
                                        </button>
                                    </li>
                                ))}
                            </ul>

                            <p className="fs-4 fw-bold mt-4">
                                Total a pagar: <span className="texto-primario">${total.toLocaleString('es-CL')}</span>
                            </p>
                        </section>
                    )}

                    {reservas.length > 0 && (
                        <section className="mb-4">
                            <h2 className="fs-3 fw-bold texto-primario">Reservas</h2>

                            <ul className="list-group">
                                {reservas.map(item => (
                                    <li key={item.clave} className="list-group-item d-flex justify-content-between align-items-center">
                                        <span className="text-start">
                                            <strong>{item.nombre} - {item.autor}</strong><br />
                                            <small className="text-secondary">
                                                Préstamo: {item.dia}<br />
                                                Devolución: {item.fechaDevolucion}
                                            </small>
                                        </span>
                                        <span className="text-secondary small">Sin costo</span>
                                        <button
                                            type="button"
                                            className="btn btn-outline-danger btn-sm"
                                            onClick={() => quitar(item)}
                                        >
                                            Anular reserva
                                        </button>
                                    </li>
                                ))}
                            </ul>

                            <div className="mt-4 text-start">
                                <label htmlFor="usuario-prestamo" className="form-label fw-semibold">
                                    ¿A nombre de quién es el préstamo?
                                </label>
                                <select
                                    id="usuario-prestamo"
                                    className="form-select"
                                    value={usuarioSeleccionado}
                                    onChange={(e) => setUsuarioId(e.target.value)}
                                >
                                    {usuarios.map(u => (
                                        <option key={u.id} value={u.id}>{u.nombre}</option>
                                    ))}
                                </select>

                                {mensaje && (
                                    <div className={`alert alert-${mensaje.tipo} mt-3`} role="alert">
                                        {mensaje.texto}
                                    </div>
                                )}

                                <button
                                    type="button"
                                    className="btn btn-todos mt-3"
                                    onClick={confirmarReservas}
                                    disabled={confirmando || usuarios.length === 0}
                                >
                                    {confirmando ? 'Confirmando...' : 'Confirmar reservas'}
                                </button>
                            </div>

                        </section>
                    )}
                </>
            )}

            <div className="mt-5 justify-center text-center w-100">
                {hayLibrosComprados ? (
                    <Link to="/carrito" className="btn btn-todos mt-5 fs-6">
                        Proceder al pago
                    </Link>
                ) : (
                    <button
                        type="button"
                        className="btn btn-todos mt-5 fs-6"
                        disabled
                        title="Agrega al menos un libro al carrito para pagar"
                    >
                        Proceder al pago
                    </button>
                )}
            </div>

            <div className="mt-5 d-flex justify-content-center gap-3">
                <Link to="/libros" className="btn btn-todos">Ver libros</Link>
            </div>
        </main>
    )
}

export default Carrito