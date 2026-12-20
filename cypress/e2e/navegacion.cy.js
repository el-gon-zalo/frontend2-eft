describe('Navegación', () => {
  beforeEach(() => {
    cy.visit('/contacto')
  })

  const irA = nombre => cy.contains('.navbar-nav a', nombre).click()

  it('navega a Libros', () => {
    irA('Libros')
    cy.location('pathname').should('eq', '/libros')
    cy.contains('Libros disponibles').should('be.visible')
  })

  it('navega a Carrito', () => {
    irA('Carrito')
    cy.location('pathname').should('eq', '/carrito')
    cy.contains('h1', 'Carrito').should('be.visible')
  })

  it('navega a Inicio y vuelve a Contacto', () => {
    irA('Inicio')
    cy.location('pathname').should('eq', '/')

    irA('Contacto')
    cy.contains('h1', '¿Necesitas ayuda?').should('be.visible')
  })
})