import { afterEach, expect, test } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import '@testing-library/jest-dom/vitest'
import Libros from './Libros'

const librosPrueba = [
    { id: 1, nombre: 'La Casa de los Espíritus', img: '/img/1.jpg', autor: 'Isabel Allende', categoria: 'Realismo mágico', precio: 20000, stock: 5 },
    { id: 2, nombre: 'Cien Años de Soledad', img: '/img/2.jpg', autor: 'Gabriel García Márquez', categoria: 'Realismo mágico', precio: 14900, stock: 8 },
    { id: 3, nombre: 'El Hobbit', img: '/img/3.jpg', autor: 'J. R. R. Tolkien', categoria: 'Fantasía', precio: 15900, stock: 6 },
    { id: 4, nombre: 'El Gran Gatsby', img: '/img/4.jpg', autor: 'F. Scott Fitzgerald', categoria: 'Novela', precio: 10900, stock: 5 }
]

function renderizarLibros(libros = librosPrueba) {
    render(
        <MemoryRouter>
            <Libros libros={libros} />
        </MemoryRouter>
    )
}

afterEach(() => {
    cleanup()
})

test('muestra todos los libros al iniciar', () => {
    renderizarLibros()

    expect(screen.getByText('Libros disponibles')).toBeInTheDocument()
    expect(screen.getByText('La Casa de los Espíritus')).toBeInTheDocument()
    expect(screen.getByText('Cien Años de Soledad')).toBeInTheDocument()
    expect(screen.getByText('El Hobbit')).toBeInTheDocument()
    expect(screen.getByText('El Gran Gatsby')).toBeInTheDocument()
})

test('el menú de categorías está cerrado y se abre y cierra con el botón', async () => {
    const user = userEvent.setup()
    renderizarLibros()

    const boton = screen.getByRole('button', { name: /filtrar por categoría/i })

    expect(boton).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('button', { name: 'Todas' })).not.toBeInTheDocument()

    await user.click(boton)

    expect(boton).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('button', { name: 'Todas' })).toBeInTheDocument()

    await user.click(boton)

    expect(boton).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('button', { name: 'Todas' })).not.toBeInTheDocument()
})

test('lista cada categoría una sola vez y en orden alfabético', async () => {
    const user = userEvent.setup()
    renderizarLibros()

    await user.click(screen.getByRole('button', { name: /filtrar por categoría/i }))

    const items = screen.getAllByRole('listitem').map(li => li.textContent)

    expect(items).toEqual(['Todas', 'Fantasía', 'Novela', 'Realismo mágico'])
})

test('filtra los libros por la categoría elegida y cierra el menú', async () => {
    const user = userEvent.setup()
    renderizarLibros()

    await user.click(screen.getByRole('button', { name: /filtrar por categoría/i }))
    await user.click(screen.getByRole('button', { name: 'Realismo mágico' }))

    expect(screen.getByText('La Casa de los Espíritus')).toBeInTheDocument()
    expect(screen.getByText('Cien Años de Soledad')).toBeInTheDocument()
    expect(screen.queryByText('El Hobbit')).not.toBeInTheDocument()
    expect(screen.queryByText('El Gran Gatsby')).not.toBeInTheDocument()

    expect(screen.queryByRole('button', { name: 'Todas' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Realismo mágico ▾' })).toBeInTheDocument()
})

test('la opción "Todas" vuelve a mostrar todos los libros', async () => {
    const user = userEvent.setup()
    renderizarLibros()

    await user.click(screen.getByRole('button', { name: /filtrar por categoría/i }))
    await user.click(screen.getByRole('button', { name: 'Fantasía' }))

    expect(screen.queryByText('El Gran Gatsby')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Fantasía ▾' }))
    await user.click(screen.getByRole('button', { name: 'Todas' }))

    expect(screen.getByText('El Gran Gatsby')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /filtrar por categoría/i })).toBeInTheDocument()
})

test('marca como activa la categoría seleccionada', async () => {
    const user = userEvent.setup()
    renderizarLibros()

    await user.click(screen.getByRole('button', { name: /filtrar por categoría/i }))
    await user.click(screen.getByRole('button', { name: 'Novela' }))
    await user.click(screen.getByRole('button', { name: 'Novela ▾' }))

    expect(screen.getByRole('button', { name: 'Novela' })).toHaveClass('activa')
    expect(screen.getByRole('button', { name: 'Fantasía' })).not.toHaveClass('activa')
})

test('al filtrar por categoría muestra como máximo 10 libros', async () => {
    const user = userEvent.setup()
    const muchos = Array.from({ length: 12 }, (_, i) => ({
        id: i + 1,
        nombre: `Libro ${i + 1}`,
        img: `/img/${i + 1}.jpg`,
        autor: 'Autor de prueba',
        categoria: 'Novela',
        precio: 10000,
        stock: 3
    }))
    renderizarLibros(muchos)

    expect(screen.getAllByRole('link', { name: 'Ver detalle' })).toHaveLength(12)

    await user.click(screen.getByRole('button', { name: /filtrar por categoría/i }))
    await user.click(screen.getByRole('button', { name: 'Novela' }))

    expect(screen.getAllByRole('link', { name: 'Ver detalle' })).toHaveLength(10)
    expect(screen.getByText('Libro 10')).toBeInTheDocument()
    expect(screen.queryByText('Libro 11')).not.toBeInTheDocument()
})

test('muestra un mensaje cuando no hay libros', () => {
    renderizarLibros([])

    expect(screen.getByText('No hay libros en esta categoría.')).toBeInTheDocument()
})