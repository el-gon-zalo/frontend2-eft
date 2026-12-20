import Libros from './Libros'

function Inicio({ libros }) {
    return (
        <>
            <Libros libros={libros} />
        </>
    )
}

export default Inicio