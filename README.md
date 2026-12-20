# La Tiendita - EFT

Aplicación web de una librería desarrollada con React y Vite. Permite explorar un catálogo de libros, comprarlos, reservarlos en préstamo por fechas y consultar los préstamos de cada usuario. Los datos provienen de una API simulada con MSW, por lo que no necesita backend.

## Tecnologías

- React 19 y React Router
- Vite
- Bootstrap
- MSW (API REST y GraphQL simuladas)
- Vitest y Testing Library (pruebas unitarias)
- Cypress (pruebas e2e)

## Funcionalidades

- Catálogo de libros con filtro por categoría (máximo 10 resultados al filtrar).
- Ficha de cada libro: autor, ISBN, año, categoría, descripción, precio y stock.
- Compra: agregar un libro al carrito descuenta 1 de stock.
- Reserva: cada libro ofrece fechas de préstamo de 7 días, sin costo, que también descuentan stock.
- Carrito con dos secciones, compras (con total a pagar) y reservas (con fecha de préstamo y devolución).
- Quitar una compra o anular una reserva repone el stock.
- Confirmación de reservas a nombre de un usuario, que las convierte en préstamos.
- Listado de usuarios y detalle de sus préstamos (título, autor, ISBN, fechas), con marca de préstamos vencidos.
- Formulario de contacto con validaciones.

## Estructura del proyecto

src/
- App.jsx: rutas de la aplicación
- components/
  - Header, Hero, PiePagina, TarjetaLibro, Cargando
  - hooks/useCarrito.js: acceso al carrito
  - pages/: Inicio, Libros, Libro, FechasLibros, Carrito, Usuarios, Usuario, Contacto
- context/: CarritoContext y CarritoProvider (estado global del carrito)
- mocks/handlers.js: datos de ejemplo y API simulada (libros, usuarios, préstamos y stock)
- utils/fechas.js: funciones para manejar y formatear fechas

cypress/e2e/: pruebas end-to-end

## Rutas

- /               Inicio
- /libros         Catálogo de libros
- /libro/:id      Detalle del libro
- /libro/:id/fechas  Fechas disponibles para reservar
- /carrito        Carrito de compras y reservas
- /usuarios       Lista de usuarios
- /usuario/:id    Préstamos de un usuario
- /contacto       Formulario de contacto

## Instalación y uso

1. Instalar dependencias:

   npm install

2. Iniciar el servidor de desarrollo:

   npm run dev

3. Abrir http://localhost:5173

## Scripts

- npm run dev        Servidor de desarrollo
- npm run build      Compilación para producción
- npm run preview    Vista previa de la compilación
- npm run lint       Análisis del código con oxlint
- npm test           Pruebas unitarias con Vitest
- npm run coverage   Pruebas unitarias con informe de cobertura (carpeta coverage/)
- npm run e2e        Pruebas e2e con Cypress y cobertura (carpeta coverage-e2e/)
- npm run e2e:open   Cypress en modo interactivo

## Notas

- Los datos viven en memoria (MSW): al recargar la página, el carrito, el stock y los préstamos nuevos vuelven a su estado inicial.
- Las pruebas e2e usan el puerto 5174, por lo que se pueden ejecutar con npm run dev abierto en el 5173.
