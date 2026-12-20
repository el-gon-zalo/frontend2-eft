describe('Carrito', () => {
    beforeEach(() => {
        cy.visit('/libros')
    })

    it('agrega un libro al carrito y lo muestra con su total', () => {
        cy.contains('a', 'Ver detalle').click()
        cy.contains('Stock disponible: 5').should('be.visible')

        cy.contains('button', 'Agregar al carrito').click()

        cy.contains('Libro agregado al carrito.').should('be.visible')
        cy.contains('Stock disponible: 4').should('be.visible')
        cy.contains('button', 'Ya está en el carrito').should('be.disabled')

        cy.contains('a', 'Ir al carrito').click()

        cy.location('pathname').should('eq', '/carrito')
        cy.contains('La Casa de los Espíritus - Isabel Allende').should('be.visible')
        cy.contains('Total a pagar').should('contain', '$20.000')
        cy.contains('a', 'Proceder al pago').should('be.visible')
    })

    it('quita el libro del carrito, repone el stock y bloquea el pago', () => {
        cy.contains('a', 'Ver detalle').click()
        cy.contains('button', 'Agregar al carrito').click()
        cy.contains('Stock disponible: 4').should('be.visible')
        cy.contains('a', 'Ir al carrito').click()

        cy.contains('button', 'Quitar').click()

        cy.contains('Aún no tienes compras ni reservas en el carrito.').should('be.visible')
        cy.contains('button', 'Proceder al pago').should('be.disabled')

        // El stock se repuso: la ficha vuelve a mostrar 5 ejemplares
        cy.contains('a', 'Ver libros').click()
        cy.contains('a', 'Ver detalle').click()
        cy.contains('Stock disponible: 5').should('be.visible')
        cy.contains('button', 'Agregar al carrito').should('be.enabled')
    })

    it('reserva una fecha, la ve en el carrito sin costo y confirma el préstamo', () => {
        cy.contains('a', 'Ver detalle').click()
        cy.contains('a', 'Ver fechas disponibles para reservar').click()

        cy.contains('button', 'Reservar').click()
        cy.contains('Stock disponible: 4').should('be.visible')
        cy.contains('button', 'Anular reserva').should('be.visible')

        cy.contains('a', 'Ver carrito').click()

        cy.contains('Préstamo: 21 de diciembre de 2026').should('be.visible')
        cy.contains('Devolución: 28 de diciembre de 2026').should('be.visible')
        cy.contains('Sin costo').should('be.visible')
        cy.contains('button', 'Proceder al pago').should('be.disabled')

        cy.contains('button', 'Confirmar reservas').click()

        cy.location('pathname').should('match', /^\/usuario\/\d+$/)
        cy.contains('h1', 'Giorgio Arlandi Labbé').should('be.visible')
        cy.contains('td', 'La Casa de los Espíritus').should('be.visible')
        cy.contains('td', '21 de diciembre de 2026').should('be.visible')
    })
})