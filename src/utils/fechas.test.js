import { expect, test } from 'vitest'
import { parsearFecha, sumarDias, formatearFecha, aISO } from './fechas.js'

test('parsearFecha convierte un texto ISO en una fecha local', () => {
    const fecha = parsearFecha('2026-12-21')

    expect(fecha.getFullYear()).toBe(2026)
    expect(fecha.getMonth()).toBe(11)
    expect(fecha.getDate()).toBe(21)
})

test('sumarDias suma días y cambia de mes y de año', () => {
    const resultado = sumarDias(new Date(2026, 11, 28), 7)

    expect(resultado.getFullYear()).toBe(2027)
    expect(resultado.getMonth()).toBe(0)
    expect(resultado.getDate()).toBe(4)
})

test('sumarDias no modifica la fecha original', () => {
    const original = new Date(2026, 11, 21)
    sumarDias(original, 7)

    expect(original.getDate()).toBe(21)
})

test('formatearFecha usa el formato largo en español de Chile', () => {
    expect(formatearFecha(new Date(2026, 11, 21))).toBe('21 de diciembre de 2026')
})

test('aISO completa mes y día con cero a la izquierda', () => {
    expect(aISO(new Date(2026, 0, 5))).toBe('2026-01-05')
    expect(aISO(new Date(2026, 11, 21))).toBe('2026-12-21')
})