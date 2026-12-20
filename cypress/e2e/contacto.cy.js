describe('Contacto', () => {
  it('no envía un mensaje de menos de 10 caracteres', () => {
    cy.visit('/contacto')
    cy.get('#nombre').type('Juan Pérez')
    cy.get('#correo').type('juan@ejemplo.cl')
    cy.get('#motivo').select('consulta')

    cy.get('#mensaje').focus()
    cy.realType('Hola')
    cy.contains('button', 'Enviar mensaje').click()

    cy.get('#mensaje').should($campo => {
      expect($campo[0].validity.tooShort).to.be.true
    })
    cy.contains('¡Formulario completado!').should('not.exist')
  })
})