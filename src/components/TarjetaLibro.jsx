import { useState } from "react"
import { Link } from 'react-router-dom'

function TarjetaLibro({libro}) {

    return <div className="card mt-4 card-primaria">
        <p className="badge badge-primario">{libro.categoria}</p>
        <img src={libro.img} className="card-img-top"/>
        <div className="card-body">      
                  
            <h5 className="card-title">
                <p className="fs-3 fw-bold texto-primario" aria-current="page">{libro.nombre}</p>
            </h5>
            <p className="card-text text-secondary">Autor: {libro.autor}</p>
            <p className="card-text fs-5">Precio: ${libro.precio}</p>

            <p className="card-text text-secondary small">Stock disponible: {libro.stock}</p>


            <div className="mt-auto pt-4">
                <Link to={"/libro/" + libro.id} className="btn btn-todos">
                    Ver detalle
                </Link>
            </div>

            
        </div>
    </div>
}

export default TarjetaLibro