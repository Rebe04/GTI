import Echo from 'laravel-echo';

import Pusher from 'pusher-js';
window.Pusher = Pusher;

// El host y el esquema del WebSocket siguen a la pagina que se esta sirviendo.
// Antes venian quemados desde VITE_REVERB_HOST al compilar, asi que el bundle
// solo funcionaba desde una unica direccion: compilarlo con el .env de
// desarrollo dejaba a los navegadores intentando conectarse a localhost, sin
// ningun error visible en el servidor. Asi el mismo bundle sirve por IP, por
// nombre y por HTTPS. Las variables VITE_* siguen teniendo prioridad si se
// definen con un valor.
const reverbHost = import.meta.env.VITE_REVERB_HOST || window.location.hostname;
const reverbScheme =
    import.meta.env.VITE_REVERB_SCHEME || window.location.protocol.replace(':', '');

window.Echo = new Echo({
    broadcaster: 'reverb',
    key: import.meta.env.VITE_REVERB_APP_KEY,
    wsHost: reverbHost,
    wsPort: import.meta.env.VITE_REVERB_PORT ?? 8080,
    wssPort: import.meta.env.VITE_REVERB_PORT ?? 443,
    forceTLS: reverbScheme === 'https',
    enabledTransports: ['ws', 'wss'],
});
