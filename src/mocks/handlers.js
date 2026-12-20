import { http, HttpResponse, delay } from 'msw';
import { graphql } from 'msw/graphql';

const apiGraphQL = graphql.link('/graphql');

const dataLibros = [
    {
        id: 1,
        nombre: "La Casa de los Espíritus",
        img: "/img/libros/la-casa-de-los-espiritus.jpg",
        autor: "Isabel Allende",
        categoria: "Realismo mágico",
        anio: 1982,
        precio: 20000,
        descripcion: "Saga de la familia Trueba a lo largo de varias generaciones, entre lo íntimo y lo político, con elementos del realismo mágico.",
        isbn: "978-956-325-514-0",
        stock: 5,
    },
    {
        id: 2,
        nombre: "Cien Años de Soledad",
        img: "/img/libros/cien-anios-de-soledad.jpg",
        autor: "Gabriel García Márquez",
        categoria: "Realismo mágico",
        anio: 1967,
        precio: 14900,
        descripcion: "Saga de la familia Buendía a lo largo de siete generaciones en el mítico pueblo de Macondo. Obra cumbre del realismo mágico.",
        isbn: "978-0-307-47472-8",
        stock: 8,
    },
    {
        id: 3,
        nombre: "Veinte Poemas de Amor y una Canción Desesperada",
        img: "/img/libros/veinte-poemas-de-amor.jpg",
        autor: "Pablo Neruda",
        categoria: "Poesía",
        anio: 1924,
        precio: 9900,
        descripcion: "Poemario publicado en 1924, uno de los más leídos de la poesía en español. Retrata el amor juvenil, el deseo y la melancolía.",
        isbn: "978-84-206-3418-0",
        stock: 6,
    },
    {
        id: 4,
        nombre: "Hijo de Ladrón",
        img: "/img/libros/hijo-de-ladron.jpg",
        autor: "Manuel Rojas",
        categoria: "Novela",
        anio: 1951,
        precio: 12900,
        descripcion: "Novela chilena de 1951 que sigue la vida de Aniceto Hevia, un joven marginal. Es considerada una de las mejores novelas chilenas del siglo XX.",
        isbn: "978-956-12-1677-8",
        stock: 4,
    },
    {
        id: 5,
        nombre: "1984",
        img: "/img/libros/1984.jpg",
        autor: "George Orwell",
        categoria: "Distopía",
        anio: 1949,
        precio: 13900,
        descripcion: "Distopía sobre un Estado totalitario que vigila y manipula a sus ciudadanos. Presenta conceptos como el Gran Hermano y la neolengua.",
        isbn: "978-0-452-28423-4",
        stock: 7,
    },
    {
        id: 6,
        nombre: "Orgullo y Prejuicio",
        img: "/img/libros/orgullo-y-prejuicio.jpg",
        autor: "Jane Austen",
        categoria: "Romance clásico",
        anio: 1813,
        precio: 11900,
        descripcion: "Clásico de la literatura inglesa sobre Elizabeth Bennet y el señor Darcy, con una mirada irónica a las clases sociales y al matrimonio.",
        isbn: "978-0-14-143951-8",
        stock: 3,
    },
    {
        id: 7,
        nombre: "El Gran Gatsby",
        img: "/img/libros/el-gran-gatsby.jpg",
        autor: "F. Scott Fitzgerald",
        categoria: "Novela",
        anio: 1925,
        precio: 10900,
        descripcion: "Novela de la era del jazz sobre la obsesión del millonario Jay Gatsby por el pasado y el sueño americano.",
        isbn: "978-0-7432-7356-5",
        stock: 5,
    },
    {
        id: 8,
        nombre: "Matar a un Ruiseñor",
        img: "/img/libros/matar-a-un-ruisenior.jpg",
        autor: "Harper Lee",
        categoria: "Novela",
        anio: 1960,
        precio: 13500,
        descripcion: "Una niña del sur de Estados Unidos narra el juicio a un hombre negro acusado injustamente, mientras su padre abogado defiende la justicia.",
        isbn: "978-0-06-112008-4",
        stock: 2,
    },
    {
        id: 9,
        nombre: "El Hobbit",
        img: "/img/libros/hobbit.jpg",
        autor: "J. R. R. Tolkien",
        categoria: "Fantasía",
        anio: 1937,
        precio: 15900,
        descripcion: "Bilbo Bolsón se une a un grupo de enanos para recuperar un tesoro custodiado por el dragón Smaug. Precuela de El Señor de los Anillos.",
        isbn: "978-0-547-92822-7",
        stock: 6,
    },
    {
        id: 10,
        nombre: "El Principito",
        img: "/img/libros/el-principito.jpg",
        autor: "Antoine de Saint-Exupéry",
        categoria: "Infantil",
        anio: 1943,
        precio: 8900,
        descripcion: "Un piloto varado en el desierto conoce a un pequeño príncipe de otro planeta. Fábula sobre la amistad, el amor y la mirada de la infancia.",
        isbn: "978-0-15-601219-5",
        stock: 10,
    },
    {
        id: 11,
        nombre: "Fahrenheit 451",
        img: "/img/libros/fahrenheit-451.jpg",
        autor: "Ray Bradbury",
        categoria: "Ciencia ficción",
        anio: 1953,
        precio: 12500,
        descripcion: "En una sociedad donde los libros están prohibidos, el bombero Guy Montag se dedica a quemarlos hasta que empieza a cuestionarlo todo.",
        isbn: "978-1-4516-7331-9",
        stock: 4,
    },
    {
        id: 12,
        nombre: "Harry Potter y la Piedra Filosofal",
        img: "/img/libros/harry-potter-1.jpg",
        autor: "J. K. Rowling",
        categoria: "Fantasía",
        anio: 1997,
        precio: 16900,
        descripcion: "Harry descubre en su cumpleaños número once que es mago y entra al Colegio Hogwarts, donde enfrenta el misterio de la Piedra Filosofal.",
        isbn: "978-0-590-35340-3",
        stock: 9,
    }
];


const dataUsuarios = [
    { 
        id: 1, nombre: "Giorgio Arlandi Labbé",    
        correo: "giorgio.arlandi@correo.cl" 
    },
    { 
        id: 2, nombre: "Pablo Silva López",   
        correo: "pablo.silva@correo.cl" 
    },
    { 
        id: 3, nombre: "Jéssica González",   
        correo: "jessica.gonzalez@correo.cl" 
    },
    { 
        id: 4, nombre: "Sebastián Araya Díaz",    
        correo: "sebastian.araya@correo.cl" 
    },
    { 
        id: 5, nombre: "Francisca Moto Herrera",  
        correo: "francisca.soto@correo.cl" 
    }
];

const dataPrestamos = [
    { 
        id: 1, 
        usuarioId: 1, 
        libroId: 1,  
        fechaPrestamo: "2026-12-15", 
        fechaDevolucion: "2026-12-22" 
    },
    { 
        id: 2, 
        usuarioId: 1, 
        libroId: 3,  
        fechaPrestamo: "2026-12-17", 
        fechaDevolucion: "2026-12-24" 
    },
    { 
        id: 3, 
        usuarioId: 2, 
        libroId: 5,  
        fechaPrestamo: "2026-12-18", 
        fechaDevolucion: "2026-12-25" 
    },
    { 
        id: 4, 
        usuarioId: 3, 
        libroId: 9,  
        fechaPrestamo: "2026-12-10", 
        fechaDevolucion: "2026-12-17" 
    },
    { 
        id: 5, 
        usuarioId: 4, 
        libroId: 12, 
        fechaPrestamo: "2026-12-01", 
        fechaDevolucion: "2026-12-08" 
    }
];

let siguienteIdPrestamo = 6;

// El préstamo guarda solo ids; los datos del libro se buscan al mostrarlo
function armarPrestamo(p) {
    const libro = dataLibros.find(l => l.id === p.libroId);
    return {
        id: p.id,
        fechaPrestamo: p.fechaPrestamo,
        fechaDevolucion: p.fechaDevolucion,
        libro: libro
            ? { id: libro.id, nombre: libro.nombre, autor: libro.autor, isbn: libro.isbn }
            : null
    };
}


export const handlers = [
    // ---- Libros ----
    http.get("/api/libros", async ({ request }) => {
        await delay(1000);
        const categoria = new URL(request.url).searchParams.get('categoria');
        const resultado = categoria
            ? dataLibros.filter(l => l.categoria === categoria)
            : dataLibros;
        return HttpResponse.json(resultado);
    }),

    apiGraphQL.query('ObtenerLibro', ({ variables }) => {
        const libro = dataLibros.find(l => l.id === Number(variables.id));

        return HttpResponse.json({
            data: {
                libro: libro
                    ? {
                        nombre: libro.nombre,
                        img: libro.img,
                        autor: libro.autor,
                        categoria: libro.categoria,
                        anio: libro.anio,
                        precio: libro.precio,
                        descripcion: libro.descripcion,
                        isbn: libro.isbn,
                        stock: libro.stock,
                    }
                    : null
            }
        });
    }),

    // Se ejecuta al presionar "Agregar al carrito" (Libro.jsx)
    apiGraphQL.mutation('ReducirStock', async ({ variables }) => {
        await delay(300);
        const libro = dataLibros.find(l => l.id === Number(variables.id));

        if (!libro) {
            return HttpResponse.json({ errors: [{ message: 'Libro no encontrado.' }] });
        }
        if (libro.stock <= 0) {
            return HttpResponse.json({ errors: [{ message: 'No hay stock disponible.' }] });
        }

        libro.stock -= 1;

        return HttpResponse.json({
            data: { reducirStock: { stock: libro.stock } }
        });
    }),

    // Se ejecuta al presionar "Quitar" en el carrito (Carrito.jsx)
    apiGraphQL.mutation('AumentarStock', async ({ variables }) => {
        const libro = dataLibros.find(l => l.id === Number(variables.id));

        if (!libro) {
            return HttpResponse.json({ errors: [{ message: 'Libro no encontrado.' }] });
        }

        libro.stock += 1;

        return HttpResponse.json({
            data: { aumentarStock: { stock: libro.stock } }
        });
    }),

        // ---- Usuarios y préstamos ----
    http.get("/api/usuarios", async () => {
        await delay(500);
        const resultado = dataUsuarios.map(u => ({
            ...u,
            cantidadPrestamos: dataPrestamos.filter(p => p.usuarioId === u.id).length
        }));
        return HttpResponse.json(resultado);
    }),

    apiGraphQL.query('ObtenerUsuario', ({ variables }) => {
        const usuario = dataUsuarios.find(u => u.id === Number(variables.id));

        return HttpResponse.json({
            data: {
                usuario: usuario
                    ? {
                        nombre: usuario.nombre,
                        correo: usuario.correo,
                        prestamos: dataPrestamos
                            .filter(p => p.usuarioId === usuario.id)
                            .map(armarPrestamo)
                    }
                    : null
            }
        });
    }),

    // Se ejecuta al confirmar reservas en el carrito. No toca el stock,
    // porque ya se descontó al reservar.
    apiGraphQL.mutation('CrearPrestamo', async ({ variables }) => {
        await delay(300);
        const { usuarioId, libroId, fechaPrestamo, fechaDevolucion } = variables;

        const usuario = dataUsuarios.find(u => u.id === Number(usuarioId));
        const libro = dataLibros.find(l => l.id === Number(libroId));

        if (!usuario) {
            return HttpResponse.json({ errors: [{ message: 'Usuario no encontrado.' }] });
        }
        if (!libro) {
            return HttpResponse.json({ errors: [{ message: 'Libro no encontrado.' }] });
        }
        if (!fechaPrestamo || !fechaDevolucion || fechaDevolucion <= fechaPrestamo) {
            return HttpResponse.json({ errors: [{ message: 'Las fechas del préstamo no son válidas.' }] });
        }

        const duplicado = dataPrestamos.some(p =>
            p.usuarioId === usuario.id &&
            p.libroId === libro.id &&
            p.fechaPrestamo === fechaPrestamo
        );
        if (duplicado) {
            return HttpResponse.json({ errors: [{ message: 'Este préstamo ya existe.' }] });
        }

        const nuevo = {
            id: siguienteIdPrestamo++,
            usuarioId: usuario.id,
            libroId: libro.id,
            fechaPrestamo,
            fechaDevolucion
        };
        dataPrestamos.push(nuevo);

        return HttpResponse.json({
            data: { crearPrestamo: { id: nuevo.id } }
        });
    }),

    
];