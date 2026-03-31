import axios from 'axios';

// Creamos un núcleo (Service) de Axios que nos ahorrará re-escribir la URL
const api = axios.create({
<<<<<<< HEAD
    baseURL: 'https://purificapp-web-production.up.railway.app/api', // Apunta a nuestro Express
=======
    baseURL: 'purificapp-web-production.up.railway.app/api', // Apunta a nuestro Express
>>>>>>> 2ef0227f39f6b1ed15925e018cfe47b480f23950
    headers: {
        'Content-Type': 'application/json'
    }
});

// MAGIA DE LOS TOKENS JWT
// Este "Interceptor Central" revisa cada petición antes de salir...
// Automáticamente insertará el Token en el Header, de manera que el Backend nos deje pasar sin rechazos.
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            // Pasaparte sellado con autorización Bearer (Estándar de la industria)
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export default api;
