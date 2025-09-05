import WooCommerce from "../config/woocommerce.js";

const ActualizaEstadoWoo = (id, estado) =>{
//  Recibe ID de pedido y actualiza a estado 
    try {
        const data ={ status : estado};
        WooCommerce.put(`orders/${id}`, data)
        .then((response) => {
            console.log(`Estado: Pedido Actualizado Correctamente`);
        })
        .catch((error) => {
            console.log(error.response.data);
        });
    } catch (error) {
        console.error(`No se pudo actualizar estado de Orden ${id}`);
        
    }    
}
export default ActualizaEstadoWoo;
