describe('Inicio', () => {
    it('carga la página principal', () => {
        cy.visit('/')
        cy.contains('La Tiendita').should('be.visible')
    })
})