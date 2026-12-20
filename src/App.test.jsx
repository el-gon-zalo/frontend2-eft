import { afterEach, expect, test, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@testing-library/jest-dom/vitest'
import App from './App'

vi.mock('./components/Cargando', () => ({
    default: () => <p>Cargando de prueba</p>
}))

const libroPrueba = {
    id: 1,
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

function simularFetchExitoso() {
    vi.stubGlobal('fetch', vi.fn(async (url, opciones) => {
        if (url === '/graphql') {
            const { query } = JSON.parse(opciones.body)

            if (query.includes('ReducirStock')) {
                return responder({
                    data: { reducirStock: { stock: libroPrueba.stock - 1 } }
                })
            }

            return responder({ data: { libro: libroPrueba } })
        }

        if (url === '/api/usuarios') {
            return responder([])
        }

        return responder([libroPrueba])
    }))
}

function renderizarEn(ruta) {
    window.history.pushState({}, '', ruta)
    render(<App />)
}

afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
})

test('muestra la carga y luego los libros', async () => {
    simularFetchExitoso()
    renderizarEn('/libros')

    expect(screen.getByText('Cargando de prueba')).toBeInTheDocument()
    expect(await screen.findByText('La Casa de los Espíritus')).toBeInTheDocument()
    expect(screen.queryByText('Cargando de prueba')).not.toBeInTheDocument()
})

test('muestra un error cuando falla la carga', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(responder(null, false)))
    renderizarEn('/libro/1')

    expect(await screen.findByText(/No se pudo cargar los datos/))
        .toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Advertencia' }))
        .toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Carrito' }))
        .toBeInTheDocument()
})

test('agrega un libro al carrito y lo muestra con el stock reducido', async () => {
    const user = userEvent.setup()
    simularFetchExitoso()
    renderizarEn('/libro/1')

    expect(await screen.findByText('Stock disponible: 5')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /agregar al carrito/i }))

    expect(await screen.findByText('Stock disponible: 4')).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Ir al carrito' }))

    expect(await screen.findByText('La Casa de los Espíritus - Isabel Allende'))
        .toBeInTheDocument()
    expect(screen.getByText(/Total a pagar/)).toHaveTextContent('Total a pagar: $20.000')
    expect(screen.getByRole('link', { name: 'Proceder al pago' }))
        .toBeInTheDocument()
})