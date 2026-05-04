const axios = require('axios'); //[cite: 1, 4]
const qs = require('querystring'); //

exports.handler = async (event) => {
    // Solo permitir peticiones POST
    if (event.httpMethod !== 'POST') {
        return { statusCode: 405, body: 'Método no permitido' };
    }

    try {
        const { token, amount } = JSON.parse(event.body); //[cite: 1]

        // PASO 1: Obtener Token de Acceso OAuth2
        // Endpoint corregido para la región de El Salvador
        const authResponse = await axios.post('https://id.wompi.sv/connect/token', 
            qs.stringify({
                grant_type: 'client_credentials',
                client_id: process.env.WOMPI_APP_ID, //[cite: 1]
                client_secret: process.env.WOMPI_API_SECRET, //[cite: 1]
                audience: 'wompi_api' //[cite: 1]
            }), {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
            }
        );

        const accessToken = authResponse.data.access_token;

        // PASO 2: Realizar el cobro (Transacción de Compra)
        // Endpoint corregido para procesar el token de tarjeta
        const paymentResponse = await axios.post('https://api.wompi.sv/EnlacePago/Api/Transaccion/Compra', {
            tarjetaToken: token, //[cite: 1]
            monto: amount, //[cite: 1]
            moneda: 'USD', //[cite: 1]
            configuracion: {
                // URL de éxito configurada para tu proyecto Geekwave[cite: 1]
                urlRetorno: "https://geekwavep.netlify.app/" 
            }
        }, {
            headers: { 'Authorization': `Bearer ${accessToken}` } //[cite: 1]
        });

        return {
            statusCode: 200,
            body: JSON.stringify({ 
                status: 'success', 
                data: paymentResponse.data 
            })
        };

    } catch (error) {
        // Manejo de errores detallado[cite: 1]
        return {
            statusCode: 400,
            body: JSON.stringify({ 
                status: 'error', 
                message: error.response ? error.response.data : error.message 
            })
        };
    }
};