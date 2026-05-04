exports.handler = async (event) => {
    const data = JSON.parse(event.body);
    
    if (data.resultado === 'APROBADA') {
        console.log("¡El pago se completó! ID:", data.idTransaccion);
        // Aquí actualizas tu base de datos o envías el producto
    }
    
    return { statusCode: 200, body: 'Recibido' };
};
