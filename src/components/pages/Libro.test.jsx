import { act } from 'react'
import { afterEach, expect, test, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import '@testing-library/jest-dom/vitest'
import Libro from './Libro'
import CarritoProvider from '../../context/CarritoProvider'

vi.mock('../Cargando', () => ({
    default: () => <p>Cargando de prueba</p>
}))

const libroPrueba = {
    nombre: 'La Casa de los Espíritus',
    img: '/img/libros/la-casa-de-los-espiritus.jpg',
    autor: 'Isabel Allende',
    categoria: 'Realismo mágico',
    anio: 1982,
    precio: 20000,
    descripcion: 'Saga de la familia Trueba.',
    isbn: '978-956-325-514-0',
    stock: 5
}

function responder(datos, ok = true) {
    return { ok, json: async () => datos }
}

// Responde según la operación GraphQL que reciba el fetch
function simularFetch({ cargar, reducir } = {}) {
    const alCargar = cargar ?? (() => responder({ data: { libro: libroPrueba } }))
    const alReducir = reducir ?? (() => responder({ data: { reducirStock: { stock: 4 } } }))

    const fetchFalso = vi.fn(async (url, opciones) => {
        const { query } = JSON.parse(opciones.body)
        return query.includes('ReducirStock') ? alReducir() : alCargar()
    })

    vi.stubGlobal('fetch', fetchFalso)
    return fetchFalso
}

function renderizarLibro(id = 1) {
    render(
        <CarritoProvider>
            <MemoryRouter initialEntries={[`/libro/${id}`]}>
                <Routes>
                    <Route path="/libro/:id" element={<Libro />} />
                </Routes>
            </MemoryRouter>
        </CarritoProvider>
    )
}

afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
})

test('muestra la carga y luego la ficha del libro', async () => {
    simularFetch()
    renderizarLibro()

    expect(screen.getByText('Cargando de prueba')).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'La Casa de los Espíritus' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Portada de La Casa de los Espíritus' }))
        .toHaveAttribute('src', '/img/libros/la-casa-de-los-espiritus.jpg')
    expect(screen.getByText('Isabel Allende')).toBeInTheDocument()
    expect(screen.getByText('ISBN: 978-956-325-514-0')).toBeInTheDocument()
    expect(screen.getByText('Año de publicación: 1982')).toBeInTheDocument()
    expect(screen.getByText('Categoría: Realismo mágico')).toBeInTheDocument()
    expect(screen.getByText('Descripción: Saga de la familia Trueba.')).toBeInTheDocument()
    expect(screen.getByText('Precio: $20.000')).toBeInTheDocument()
    expect(screen.getByText('Stock disponible: 5')).toBeInTheDocument()
    expect(screen.queryByText('Cargando de prueba')).not.toBeInTheDocument()
})

test('pide el libro que indica la ruta', async () => {
    const fetchFalso = simularFetch()
    renderizarLibro(7)

    await screen.findByRole('heading', { name: 'La Casa de los Espíritus' })

    const [url, opciones] = fetchFalso.mock.calls[0]
    expect(url).toBe('/graphql')
    expect(JSON.parse(opciones.body).variables).toEqual({ id: 7 })
})

test('ofrece los enlaces a las fechas, a los libros y al carrito', async () => {
    simularFetch()
    renderizarLibro(3)

    await screen.findByRole('heading', { name: 'La Casa de los Espíritus' })

    expect(screen.getByRole('link', { name: 'Ver fechas disponibles para reservar' }))
        .toHaveAttribute('href', '/libro/3/fechas')
    expect(screen.getByRole('link', { name: 'Volver a libros' }))
        .toHaveAttribute('href', '/libros')
    expect(screen.getByRole('link', { name: 'Ir al carrito' }))
        .toHaveAttribute('href', '/carrito')
})

test('agrega el libro al carrito, reduce el stock y bloquea el botón', async () => {
    const user = userEvent.setup()
    simularFetch()
    renderizarLibro()

    await user.click(await screen.findByRole('button', { name: 'Agregar al carrito de compras' }))

    expect(await screen.findByText('Stock disponible: 4')).toBeInTheDocument()
    expect(screen.getByText('Libro agregado al carrito.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ya está en el carrito' })).toBeDisabled()
})

test('muestra "Agregando..." mientras espera la respuesta del servidor', async () => {
    const user = userEvent.setup()
    let resolverReduccion
    simularFetch({
        reducir: () => new Promise(resolver => { resolverReduccion = resolver })
    })
    renderizarLibro()

    await user.click(await screen.findByRole('button', { name: 'Agregar al carrito de compras' }))

    expect(screen.getByRole('button', { name: 'Agregando...' })).toBeDisabled()

    await act(async () => {
        resolverReduccion(responder({ data: { reducirStock: { stock: 4 } } }))
    })

    expect(await screen.findByRole('button', { name: 'Ya está en el carrito' })).toBeDisabled()
})

test('muestra "Sin stock" y deshabilita el botón cuando no quedan ejemplares', async () => {
    simularFetch({
        cargar: () => responder({ data: { libro: { ...libroPrueba, stock: 0 } } })
    })
    renderizarLibro()

    expect(await screen.findByRole('button', { name: 'Sin stock' })).toBeDisabled()
    expect(screen.getByText('Stock disponible: 0')).toBeInTheDocument()
})

test('muestra un error si falla al agregar y deja el stock igual', async () => {
    const user = userEvent.setup()
    simularFetch({ reducir: () => responder(null, false) })
    renderizarLibro()

    await user.click(await screen.findByRole('button', { name: 'Agregar al carrito de compras' }))

    expect(await screen.findByRole('alert'))
        .toHaveTextContent('No se pudo agregar el libro al carrito.')
    expect(screen.getByText('Stock disponible: 5')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Agregar al carrito de compras' })).toBeEnabled()
})

test('muestra el error que devuelve GraphQL al agregar', async () => {
    const user = userEvent.setup()
    simularFetch({
        reducir: () => responder({ errors: [{ message: 'No hay stock disponible.' }] })
    })
    renderizarLibro()

    await user.click(await screen.findByRole('button', { name: 'Agregar al carrito de compras' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('No hay stock disponible.')
    expect(screen.getByText('Stock disponible: 5')).toBeInTheDocument()
})

test('muestra un error cuando falla la carga del libro', async () => {
    simularFetch({ cargar: () => responder(null, false) })
    renderizarLibro()

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo cargar la ficha del libro.')
    expect(screen.queryByText('Cargando de prueba')).not.toBeInTheDocument()
})

test('muestra el error que devuelve GraphQL al cargar el libro', async () => {
    simularFetch({
        cargar: () => responder({ errors: [{ message: 'Libro bloqueado.' }] })
    })
    renderizarLibro()

    expect(await screen.findByRole('alert')).toHaveTextContent('Libro bloqueado.')
})

test('indica cuando el libro no existe', async () => {
    simularFetch({
        cargar: () => responder({ data: { libro: null } })
    })
    renderizarLibro(99)

    expect(await screen.findByText('Libro no encontrado.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Volver a libros' })).toBeInTheDocument()
})