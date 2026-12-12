# Vértice

Juego de vuelo y combate en tercera persona para navegadores con WebGL 2. Sobreviví a las oleadas en Bahía Norte con controles táctiles o por inclinación.

## Jugar

El archivo `index.html` incluye el juego y las texturas. Para servirlo localmente, ejecutá `python3 -m http.server 8080` y abrí http://localhost:8080. Para usar el giroscopio desde otro dispositivo, accedé por HTTPS y concedé permiso al sensor.

Deslizá la palanca derecha hacia arriba para acelerar y hacia abajo para frenar. Soltala para fijar la velocidad de 0 a 270 km/h. Con teclado, usá ↑ y ↓ para ajustar de a 5 km/h, Espacio para ir a fondo y Mayús izquierda para detenerte.

## Desarrollo

Con Node.js y npm instalados, ejecutá `npm ci` y después `npm run build` para regenerar `index.html` a partir de `shell.html`, `game.js` y los módulos del juego.

- `npm test` ejecuta las pruebas de controles, pantalla completa y combate con Chromium en Linux.
- `node bench.cjs index.html /tmp/vertice.png --turbo` mide el renderizado y comprueba la precarga del turbo.

Los créditos de las texturas están en [assets/README.md](assets/README.md).
