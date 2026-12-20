import { afterEach, expect, test, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import '@testing-library/jest-dom/vitest'
import Usuario from './Usuario'

vi.mock('../Cargando', () => ({
    default: () => <p>Cargando de prueba</p>
}))

const usuarioPrueba = {
    nombre: 'Camila Rojas Fuentes',
    correo: 'camila.rojas@correo.cl',
    prestamos: [
        {
            id: 1,
            fechaPrestamo: '2000-01-01',
            fechaDevolucion: '2000-01-08',
            libro: {
                nombre: 'La Casa de los Espíritus',
                autor: 'Isabel Allende',
                isbn: '978-956-325-514-0'
            }
        },
        {
            id: 2,
            fechaPrestamo: '2999-01-01',
            fechaDevolucion: '2999-01-08',
            libro: {
                nombre: 'El Hobbit',
                autor: 'J. R. R. Tolkien',
                isbn: '978-0-547-92822-7'
            }
        },
        {
            id: 3,
            fechaPrestamo: '2999-02-01',
            fechaDevolucion: '2999-02-08',
            libro: null
        }
    ]
}

function responder(datos, ok = true) {
    return { ok, json: async () => datos }
}

function renderizarUsuario(id = 1) {
    render(
        <MemoryRouter initialEntries={[`/usuario/${id}`]}>
            <Routes>
                <Route path="/usuario/:id" element={<Usuario />} />
            </Routes>
        </MemoryRouter>
    )
}

afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
})

test('muestra la carga y luego los datos del usuario con sus préstamos', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
        responder({ data: { usuario: usuarioPrueba } })
    ))
    renderizarUsuario()

    expect(screen.getByText('Cargando de prueba')).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Camila Rojas Fuentes' })).toBeInTheDocument()
    expect(screen.getByText('camila.rojas@correo.cl')).toBeInTheDocument()
    expect(screen.getByText('La Casa de los Espíritus')).toBeInTheDocument()
    expect(screen.getByText('Isabel Allende')).toBeInTheDocument()
    expect(screen.getByText('978-956-325-514-0')).toBeInTheDocument()
    expect(screen.getByText('1 de enero de 2000')).toBeInTheDocument()
    expect(screen.queryByText('Cargando de prueba')).not.toBeInTheDocument()
})

test('pide el usuario que indica la ruta', async () => {
    const fetchFalso = vi.fn().mockResolvedValue(
        responder({ data: { usuario: usuarioPrueba } })
    )
    vi.stubGlobal('fetch', fetchFalso)
    renderizarUsuario(3)

    await screen.findByRole('heading', { name: 'Camila Rojas Fuentes' })

    const [url, opciones] = fetchFalso.mock.calls[0]
    expect(url).toBe('/graphql')
    expect(JSON.parse(opciones.body).variables).toEqual({ id: 3 })
})

test('marca como vencidos solo los préstamos cuya devolución ya pasó', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
        responder({ data: { usuario: usuarioPrueba } })
    ))
    renderizarUsuario()

    await screen.findByRole('heading', { name: 'Camila Rojas Fuentes' })

    expect(screen.getAllByText('Vencido')).toHaveLength(1)
    expect(screen.getByText('8 de enero de 2000')).toBeInTheDocument()
})

test('muestra un texto cuando el libro del préstamo ya no existe', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
        responder({ data: { usuario: usuarioPrueba } })
    ))
    renderizarUsuario()

    expect(await screen.findByText('Libro no disponible')).toBeInTheDocument()
})

test('indica cuando el usuario no tiene préstamos', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
        responder({ data: { usuario: { ...usuarioPrueba, prestamos: [] } } })
    ))
    renderizarUsuario()

    expect(await screen.findByText('Este usuario no tiene préstamos.')).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
})

test('indica cuando el usuario no existe', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
        responder({ data: { usuario: null } })
    ))
    renderizarUsuario(99)

    expect(await screen.findByText('Usuario no encontrado.')).toBeInTheDocument()
})

test('muestra un error cuando falla la respuesta del servidor', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(responder(null, false)))
    renderizarUsuario()

    expect(await screen.findByRole('alert'))
        .toHaveTextContent('No se pudo cargar el usuario.')
})

test('muestra el mensaje de error que devuelve GraphQL', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
        responder({ errors: [{ message: 'Usuario bloqueado.' }] })
    ))
    renderizarUsuario()

    expect(await screen.findByRole('alert')).toHaveTextContent('Usuario bloqueado.')
})

test('siempre ofrece volver a la lista de usuarios', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
        responder({ data: { usuario: usuarioPrueba } })
    ))
    renderizarUsuario()

    expect(await screen.findByRole('link', { name: 'Volver a usuarios' }))
        .toHaveAttribute('href', '/usuarios')
})