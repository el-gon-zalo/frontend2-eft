import { afterEach, expect, test } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@testing-library/jest-dom/vitest'
import Contacto from './Contacto'

afterEach(cleanup)

async function llenarFormulario(user, correo = 'juan@ejemplo.cl') {
    await user.type(screen.getByLabelText('Nombre completo'), 'Juan Pérez')
    await user.type(screen.getByLabelText('Correo electrónico'), correo)
    await user.selectOptions(screen.getByLabelText('Motivo de contacto'), 'consulta')
    await user.type(screen.getByLabelText('Mensaje'), 'Tengo una consulta sobre los libros')
}

const enviar = (user) => user.click(screen.getByRole('button', { name: 'Enviar mensaje' }))

test('muestra el título, los campos y el botón', () => {
    render(<Contacto />)

    expect(screen.getByRole('heading', { name: '¿Necesitas ayuda?' })).toBeInTheDocument()
    expect(screen.getByLabelText('Nombre completo')).toBeInTheDocument()
    expect(screen.getByLabelText('Correo electrónico')).toBeInTheDocument()
    expect(screen.getByLabelText('Motivo de contacto')).toBeInTheDocument()
    expect(screen.getByLabelText('Mensaje')).toHaveAttribute('minlength', '10')
    expect(screen.getByRole('button', { name: 'Enviar mensaje' })).toBeInTheDocument()
})

test('al enviar un formulario válido muestra la confirmación', async () => {
    const user = userEvent.setup()
    render(<Contacto />)

    await llenarFormulario(user)
    await enviar(user)

    expect(screen.getByRole('status')).toHaveTextContent('¡Formulario completado!')
    expect(screen.queryByRole('button', { name: 'Enviar mensaje' })).not.toBeInTheDocument()
})

test('no envía el formulario vacío', async () => {
    const user = userEvent.setup()
    render(<Contacto />)

    await enviar(user)

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Nombre completo')).toBeInvalid()
})

test('no envía con un correo inválido', async () => {
    const user = userEvent.setup()
    render(<Contacto />)

    await llenarFormulario(user, 'juan')
    await enviar(user)

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Correo electrónico')).toBeInvalid()
})

test('permite escribir otro mensaje con los campos vacíos', async () => {
    const user = userEvent.setup()
    render(<Contacto />)

    await llenarFormulario(user)
    await enviar(user)
    await user.click(screen.getByRole('button', { name: 'Escribir otro mensaje' }))

    expect(screen.getByLabelText('Nombre completo')).toHaveValue('')
    expect(screen.getByLabelText('Correo electrónico')).toHaveValue('')
    expect(screen.getByLabelText('Motivo de contacto')).toHaveValue('')
    expect(screen.getByLabelText('Mensaje')).toHaveValue('')
})