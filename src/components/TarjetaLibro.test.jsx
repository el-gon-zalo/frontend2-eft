import { afterEach, expect, test } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import '@testing-library/jest-dom/vitest'
import TarjetaLibro from './TarjetaLibro'

const libro = {
    id: 7,
    nombre: 'El Gran Gatsby',
    img: '/img/libros/el-gran-gatsby.jpg',
    autor: 'F. Scott Fitzgerald',
    categoria: 'Novela',
    precio: 10900,
    stock: 5
}

function renderizarTarjeta(datos = libro) {
    return render(
        <MemoryRouter>
            <TarjetaLibro libro={datos} />
        </MemoryRouter>
    )
}

afterEach(() => {
    cleanup()
})

test('muestra los datos del libro', () => {
    renderizarTarjeta()

    expect(screen.getByText('Novela')).toBeInTheDocument()
    expect(screen.getByText('El Gran Gatsby')).toBeInTheDocument()
    expect(screen.getByText('Autor: F. Scott Fitzgerald')).toBeInTheDocument()
    expect(screen.getByText('Precio: $10900')).toBeInTheDocument()
    expect(screen.getByText('Stock disponible: 5')).toBeInTheDocument()
})

test('muestra la portada del libro', () => {
    const { container } = renderizarTarjeta()

    expect(container.querySelector('img'))
        .toHaveAttribute('src', '/img/libros/el-gran-gatsby.jpg')
})

test('el botón "Ver detalle" lleva a la ficha del libro', () => {
    renderizarTarjeta()

    expect(screen.getByRole('link', { name: 'Ver detalle' }))
        .toHaveAttribute('href', '/libro/7')
})