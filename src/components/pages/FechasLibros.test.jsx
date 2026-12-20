import { act } from 'react'
import { afterEach, expect, test, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import '@testing-library/jest-dom/vitest'
import FechasLibros from './FechasLibros'
import CarritoProvider from '../../context/CarritoProvider'
import useCarrito from '../hooks/useCarrito'

vi.mock('../Cargando', () => ({
    default: () => <p>Cargando de prueba</p>
}))

const libroPrueba = {
    nombre: 'La Casa de los Espíritus',
    img: '/img/libros/la-casa-de-los-espiritus.jpg',
    autor: 'Isabel Allende',
    categoria: 'Realismo mágico',
    precio: 20000,
    descripcion: 'Saga de la familia Trueba.',
    isbn: '978-956-325-514-0',
    stock: 5
}

function responder(datos, ok = true) {
    return { ok, json: async () => datos }
}

// Muestra el contenido del carrito para poder verificarlo desde el test
function SondaCarrito() {
    const { items } = useCarrito()
    return <p data-testid="carrito">{JSON.stringify(items)}</p>
}

// Lleva la cuenta del stock y responde según la operación GraphQL recibida.
// Cada parámetro permite reemplazar una de las respuestas.
function simularFetch({ stockInicial = 5, cargar, reducir, aumentar } = {}) {
    let stock = stockInicial

    const alCargar = cargar ?? (() => responder({ data: { libro: { ...libroPrueba, stock } } }))
    const alReducir = reducir ?? (() => {
        stock -= 1
        return responder({ data: { reducirStock: { stock } } })
    })
    const alAumentar = aumentar ?? (() => {
        stock += 1
        return responder({ data: { aumentarStock: { stock } } })
    })

    const fetchFalso = vi.fn(async (url, opciones) => {
        const { query } = JSON.parse(opciones.body)

        if (query.includes('ReducirStock')) return alReducir()
        if (query.includes('AumentarStock')) return alAumentar()
        return alCargar()
    })

    vi.stubGlobal('fetch', fetchFalso)
    return fetchFalso
}

function renderizarFechas(id = 1) {
    render(
        <CarritoProvider>
            <MemoryRouter initialEntries={[`/libro/${id}/fechas`]}>
                <Routes>
                    <Route path="/libro/:id/fechas" element={<FechasLibros />} />
                </Routes>
            </MemoryRouter>
            <SondaCarrito />
        </CarritoProvider>
    )
}

function leerCarrito() {
    return JSON.parse(screen.getByTestId('carrito').textContent)
}

afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
})

test('muestra la carga y luego el libro con sus fechas disponibles', async () => {
    simularFetch()
    renderizarFechas()

    expect(screen.getByText('Cargando de prueba')).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'La Casa de los Espíritus' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Portada de La Casa de los Espíritus' }))
        .toHaveAttribute('src', '/img/libros/la-casa-de-los-espiritus.jpg')
    expect(screen.getByText('Stock disponible: 5')).toBeInTheDocument()
    expect(screen.getByText('El préstamo dura 7 días y reservar no tiene costo.')).toBeInTheDocument()
    expect(screen.queryByText('Cargando de prueba')).not.toBeInTheDocument()
})

test('cada fecha muestra su día de préstamo y su devolución a 7 días', async () => {
    simularFetch()
    renderizarFechas()

    await screen.findByRole('heading', { name: 'La Casa de los Espíritus' })

    expect(screen.getByText('21 de diciembre de 2026')).toBeInTheDocument()
    expect(screen.getByText('Devolución: 28 de diciembre de 2026')).toBeInTheDocument()
    expect(screen.getByText('Devolución: 4 de enero de 2027')).toBeInTheDocument()
    expect(screen.getByText('Devolución: 11 de enero de 2027')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Reservar' })).toHaveLength(3)
})

test('pide el libro que indica la ruta', async () => {
    const fetchFalso = simularFetch()
    renderizarFechas(7)

    await screen.findByRole('heading', { name: 'La Casa de los Espíritus' })

    const [url, opciones] = fetchFalso.mock.calls[0]
    expect(url).toBe('/graphql')
    expect(JSON.parse(opciones.body).variables).toEqual({ id: 7 })
})

test('ofrece los enlaces para volver al libro y ver el carrito', async () => {
    simularFetch()
    renderizarFechas(3)

    await screen.findByRole('heading', { name: 'La Casa de los Espíritus' })

    expect(screen.getByRole('link', { name: 'Volver al libro' })).toHaveAttribute('href', '/libro/3')
    expect(screen.getByRole('link', { name: 'Ver carrito' })).toHaveAttribute('href', '/carrito')
})

test('al reservar una fecha reduce el stock y cambia el botón a "Anular reserva"', async () => {
    const user = userEvent.setup()
    simularFetch()
    renderizarFechas()

    const botones = await screen.findAllByRole('button', { name: 'Reservar' })
    await user.click(botones[0])

    expect(await screen.findByText('Stock disponible: 4')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Anular reserva' })).toHaveLength(1)
    expect(screen.getAllByRole('button', { name: 'Reservar' })).toHaveLength(2)
})

test('guarda en el carrito una reserva sin costo con las fechas de préstamo y devolución', async () => {
    const user = userEvent.setup()
    simularFetch()
    renderizarFechas()

    const botones = await screen.findAllByRole('button', { name: 'Reservar' })
    await user.click(botones[0])
    await screen.findByText('Stock disponible: 4')

    const items = leerCarrito()

    expect(items).toHaveLength(1)
    expect(items[0]).toMatchObject({
        clave: 'libro-1-1',
        tipo: 'reserva',
        libroId: 1,
        nombre: 'La Casa de los Espíritus',
        autor: 'Isabel Allende',
        fechaId: 1,
        dia: '21 de diciembre de 2026',
        fechaDevolucion: '28 de diciembre de 2026',
        fechaPrestamoISO: '2026-12-21',
        fechaDevolucionISO: '2026-12-28',
        precio: 0
    })
})

test('permite reservar varias fechas y cada una descuenta stock', async () => {
    const user = userEvent.setup()
    simularFetch()
    renderizarFechas()

    const botones = await screen.findAllByRole('button', { name: 'Reservar' })
    await user.click(botones[0])
    await screen.findByText('Stock disponible: 4')

    await user.click(screen.getAllByRole('button', { name: 'Reservar' })[0])
    await screen.findByText('Stock disponible: 3')

    expect(leerCarrito().map(item => item.clave)).toEqual(['libro-1-1', 'libro-1-2'])
})

test('al anular la reserva repone el stock y la quita del carrito', async () => {
    const user = userEvent.setup()
    simularFetch()
    renderizarFechas()

    const botones = await screen.findAllByRole('button', { name: 'Reservar' })
    await user.click(botones[0])
    await screen.findByText('Stock disponible: 4')

    await user.click(screen.getByRole('button', { name: 'Anular reserva' }))

    expect(await screen.findByText('Stock disponible: 5')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Reservar' })).toHaveLength(3)
    expect(leerCarrito()).toEqual([])
})

test('bloquea los botones mientras se procesa la reserva', async () => {
    const user = userEvent.setup()
    let resolverReduccion
    simularFetch({
        reducir: () => new Promise(resolver => { resolverReduccion = resolver })
    })
    renderizarFechas()

    const botones = await screen.findAllByRole('button', { name: 'Reservar' })
    await user.click(botones[0])

    screen.getAllByRole('button', { name: 'Reservar' }).forEach(boton => {
        expect(boton).toBeDisabled()
    })

    await act(async () => {
        resolverReduccion(responder({ data: { reducirStock: { stock: 4 } } }))
    })

    expect(await screen.findByText('Stock disponible: 4')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Reservar' })[0]).toBeEnabled()
})

test('cuando se acaba el stock las otras fechas pasan a "Sin stock" y la reservada sigue activa', async () => {
    const user = userEvent.setup()
    simularFetch({ stockInicial: 1 })
    renderizarFechas()

    const botones = await screen.findAllByRole('button', { name: 'Reservar' })
    await user.click(botones[0])

    expect(await screen.findByText('Stock disponible: 0')).toBeInTheDocument()

    const sinStock = screen.getAllByRole('button', { name: 'Sin stock' })
    expect(sinStock).toHaveLength(2)
    sinStock.forEach(boton => expect(boton).toBeDisabled())
    expect(screen.getByRole('button', { name: 'Anular reserva' })).toBeEnabled()
})

test('con stock cero todas las fechas aparecen como "Sin stock"', async () => {
    simularFetch({ stockInicial: 0 })
    renderizarFechas()

    const botones = await screen.findAllByRole('button', { name: 'Sin stock' })

    expect(botones).toHaveLength(3)
    botones.forEach(boton => expect(boton).toBeDisabled())
})

test('muestra un error si falla la reserva y deja el stock y el carrito igual', async () => {
    const user = userEvent.setup()
    simularFetch({ reducir: () => responder(null, false) })
    renderizarFechas()

    const botones = await screen.findAllByRole('button', { name: 'Reservar' })
    await user.click(botones[0])

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo actualizar la reserva.')
    expect(screen.getByText('Stock disponible: 5')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Reservar' })).toHaveLength(3)
    expect(leerCarrito()).toEqual([])
})

test('muestra el error que devuelve GraphQL al reservar', async () => {
    const user = userEvent.setup()
    simularFetch({
        reducir: () => responder({ errors: [{ message: 'No hay stock disponible.' }] })
    })
    renderizarFechas()

    const botones = await screen.findAllByRole('button', { name: 'Reservar' })
    await user.click(botones[0])

    expect(await screen.findByRole('alert')).toHaveTextContent('No hay stock disponible.')
    expect(screen.getByText('Stock disponible: 5')).toBeInTheDocument()
})

test('si falla al anular, la reserva sigue en el carrito', async () => {
    const user = userEvent.setup()
    simularFetch({ aumentar: () => responder(null, false) })
    renderizarFechas()

    const botones = await screen.findAllByRole('button', { name: 'Reservar' })
    await user.click(botones[0])
    await screen.findByText('Stock disponible: 4')

    await user.click(screen.getByRole('button', { name: 'Anular reserva' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo actualizar la reserva.')
    expect(screen.getByText('Stock disponible: 4')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Anular reserva' })).toBeInTheDocument()
    expect(leerCarrito()).toHaveLength(1)
})

test('el mensaje de error desaparece al intentar de nuevo', async () => {
    const user = userEvent.setup()
    let intentos = 0
    simularFetch({
        reducir: () => {
            intentos += 1
            return intentos === 1
                ? responder(null, false)
                : responder({ data: { reducirStock: { stock: 4 } } })
        }
    })
    renderizarFechas()

    const botones = await screen.findAllByRole('button', { name: 'Reservar' })
    await user.click(botones[0])
    expect(await screen.findByRole('alert')).toBeInTheDocument()

    await user.click(screen.getAllByRole('button', { name: 'Reservar' })[0])

    expect(await screen.findByText('Stock disponible: 4')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

test('muestra un error cuando falla la carga del libro', async () => {
    simularFetch({ cargar: () => responder(null, false) })
    renderizarFechas()

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo cargar la ficha del libro.')
    expect(screen.queryByText('Cargando de prueba')).not.toBeInTheDocument()
})

test('muestra el error que devuelve GraphQL al cargar el libro', async () => {
    simularFetch({
        cargar: () => responder({ errors: [{ message: 'Libro bloqueado.' }] })
    })
    renderizarFechas()

    expect(await screen.findByRole('alert')).toHaveTextContent('Libro bloqueado.')
})

test('indica cuando el libro no existe', async () => {
    simularFetch({
        cargar: () => responder({ data: { libro: null } })
    })
    renderizarFechas(99)

    expect(await screen.findByText('Libro no encontrado.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Reservar' })).not.toBeInTheDocument()
})