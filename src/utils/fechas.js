export function parsearFecha(iso) {
    const [anio, mes, dia] = iso.split('-').map(Number)
    return new Date(anio, mes - 1, dia)
}

export function sumarDias(fecha, dias) {
    const resultado = new Date(fecha)
    resultado.setDate(resultado.getDate() + dias)
    return resultado
}

export function formatearFecha(fecha) {
    return fecha.toLocaleDateString('es-CL', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    })
}

// No usa toISOString() porque corre la fecha por la zona horaria
export function aISO(fecha) {
    const anio = fecha.getFullYear()
    const mes = String(fecha.getMonth() + 1).padStart(2, '0')
    const dia = String(fecha.getDate()).padStart(2, '0')
    return `${anio}-${mes}-${dia}`
}