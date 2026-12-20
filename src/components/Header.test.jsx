import { afterEach, expect, test } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import '@testing-library/jest-dom/vitest'
import Header from './Header'

function renderizarHeader() {
    render(
        <MemoryRouter>
            <Header />
        </MemoryRouter>
    )
}

afterEach(() => {
    cleanup()
})

test('muestra los enlaces de navegación con sus rutas', () => {
    renderizarHeader()

    expect(screen.getByRole('link', { name: 'Inicio' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'Libros' })).toHaveAttribute('href', '/libros')
    expect(screen.getByRole('link', { name: 'Usuarios' })).toHaveAttribute('href', '/usuarios')
    expect(screen.getByRole('link', { name: 'Carrito' })).toHaveAttribute('href', '/carrito')
    expect(screen.getByRole('link', { name: 'Contacto' })).toHaveAttribute('href', '/contacto')
})

test('muestra el logo y el botón para desplegar el menú', () => {
    renderizarHeader()

    const logo = screen.getByRole('img', { name: 'Logo La Tiendita' })

    expect(logo).toHaveAttribute('src', '/img/logo.jpg')
    expect(screen.getByRole('button', { name: 'Toggle navigation' }))
        .toHaveAttribute('aria-expanded', 'false')
})