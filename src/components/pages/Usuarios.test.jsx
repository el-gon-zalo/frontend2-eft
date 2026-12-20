import { afterEach, expect, test, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import '@testing-library/jest-dom/vitest'
import Usuarios from './Usuarios'

vi.mock('../Cargando', () => ({
    default: () => <p>Cargando de prueba</p>
}))

const usuariosPrueba = [
    { id: 1, nombre: 'Camila Rojas Fuentes', correo: 'camila.rojas@correo.cl', cantidadPrestamos: 2 },
    { id: 2, nombre: 'Matías González Silva', correo: 'matias.gonzalez@correo.cl', cantidadPrestamos: 1 },
    { id: 3, nombre: 'Valentina Muñoz Pérez', correo: 'valentina.munoz@correo.cl', cantidadPrestamos: 0 }
]

function responder(datos, ok = true) {
    return { ok, json: async () => datos }
}

function renderizarUsuarios() {
    render(
        <MemoryRouter>
            <Usuarios />
        </MemoryRouter>
    )
}

afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
})

test('muestra la carga y luego la lista de usuarios', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(responder(usuariosPrueba)))
    renderizarUsuarios()

    expect(screen.getByText('Cargando de prueba')).toBeInTheDocument()
    expect(await screen.findByText('Camila Rojas Fuentes')).toBeInTheDocument()
    expect(screen.getByText('camila.rojas@correo.cl')).toBeInTheDocument()
    expect(screen.getByText('Matías González Silva')).toBeInTheDocument()
    expect(screen.queryByText('Cargando de prueba')).not.toBeInTheDocument()
})

test('muestra la cantidad de préstamos en singular y plural', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(responder(usuariosPrueba)))
    renderizarUsuarios()

    expect(await screen.findByText('2 préstamos')).toBeInTheDocument()
    expect(screen.getByText('1 préstamo')).toBeInTheDocument()
    expect(screen.getByText('0 préstamos')).toBeInTheDocument()
})

test('cada usuario tiene un enlace a su detalle de préstamos', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(responder(usuariosPrueba)))
    renderizarUsuarios()

    const enlaces = await screen.findAllByRole('link', { name: 'Ver préstamos' })

    expect(enlaces).toHaveLength(3)
    expect(enlaces[0]).toHaveAttribute('href', '/usuario/1')
    expect(enlaces[1]).toHaveAttribute('href', '/usuario/2')
    expect(enlaces[2]).toHaveAttribute('href', '/usuario/3')
})

test('muestra un error cuando falla la carga de usuarios', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(responder(null, false)))
    renderizarUsuarios()

    expect(await screen.findByRole('alert'))
        .toHaveTextContent('No se pudo cargar la lista de usuarios.')
    expect(screen.queryByText('Cargando de prueba')).not.toBeInTheDocument()
})