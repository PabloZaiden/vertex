# Preparar un entorno nuevo

[Estado y próxima prueba](HANDOFF.md) · [Controles](../README.md) · [Recursos y licencias](../assets/README.md)

## Instalación reproducible

El repositorio es público. Para clonar, compilar, probar y jugar localmente alcanza con Git, Node.js 24, npm y acceso a GitHub y al registro de npm. La primera instalación descarga las dependencias. Las texturas y el audio ya procesados están versionados. El juego corre en el navegador, con WebGPU y Web Audio, sin backend, cuenta de jugador, claves de API ni archivos de otra máquina.

Para las pruebas automatizadas usar Linux x86-64. El entorno de referencia se verificó en Ubuntu 24.04 con Node 24 y npm 11. El workflow también usa Node 24. Si usás nvm, después de clonar y antes de instalar las dependencias ejecutá `nvm install` y `nvm use` en el repositorio para leer [`.nvmrc`](../.nvmrc).

```sh
git clone --branch main https://github.com/PabloZaiden/vertex.git
cd vertex
git status -sb
node --version
npm --version
npm ci
npm run build
git diff --exit-code --stat -- index.html
npm start
```

- En un clon existente, primero revisar el estado y los commits de la rama. Si está limpio y corresponde actualizar, usar `git switch main` y `git pull --ff-only origin main`. Para una prueba aislada conviene un clon separado.
- `npm ci` instala las versiones del lockfile. Incluir las dependencias de desarrollo. Si el entorno omite esas dependencias, usar `npm ci --include=dev`. Three.js, esbuild, http-server, Playwright y Chromium llegan por npm. No se requiere una instalación global de estas herramientas.
- La compilación genera index.html, las partes comprimidas en vertex-pack/ y el paquete vertex-gpu.bundle.js con la lógica, los gráficos y el audio. En un clon limpio la comparación debe salir sin diferencias. Durante el desarrollo, revisar y guardar el cambio generado junto con sus fuentes. No editar el bundle a mano.
- `npm start` sirve el directorio por loopback, sin caché. Usar la URL que imprime, normalmente [127.0.0.1:8080](http://127.0.0.1:8080/). Para elegir otro puerto, `npm start -- -p 8090`. Se detiene con Ctrl+C. Tras editar, volver a ejecutar `npm run build` en otra terminal y recargar. No hay recompilación automática.
- Para jugar en otro dispositivo usar [Pages](https://pablozaiden.github.io/vertex/) o una previsualización HTTPS de confianza. En un entorno remoto reenviar el puerto de forma privada. El localhost del teléfono es el propio teléfono. El gyro necesita permiso y contexto seguro. Abrir el juego en una pestaña del navegador, activar audio con una interacción y probar en horizontal.

## Verificación

Desde la raíz del clon, con la instalación completa. El servidor puede estar apagado. Los tests de navegador cargan archivos locales y crean su propia sesión.

```sh
npm run build
npm test
```

El orden está en [package.json](../package.json). Para aislar un fallo, ejecutar la fila correspondiente.

| Comando | Qué comprueba |
| --- | --- |
| `node motion.test.mjs` | Orientaciones del teléfono, zona neutra, inversión y aislamiento de ejes. |
| `node display.test.cjs` | Pantalla completa y gestos simulados, distribución táctil, proximidad de Focus y ambos diagramas. |
| `node encounters.test.mjs` | Ataques y trayectoria de lanzamientos contra enemigo, fachada y calle. |
| `node audio.test.cjs` | Render de audio offline, niveles de impactos y colas, estrés y silencio al pausar. |
| `npm run test:raid` | Black Tide en Chromium con WebGPU. Revisa fases, misiles, destrucción, victoria, reinicio y compilación tardía. |
| `npm run test:campaign` | Prueba de presión, radio y reloj seguida de las tres operaciones en Chromium WebGPU. Cubre cinemáticas, derrota, checkpoints, barridos de radar, tuberías, victoria y reinicio con daño inyectado. |
| `npm run test:campaign:live` | Con el servidor local en 8080, abre el HTML compilado en Lite, salta la intro de Whiteout, pausa y lanza Redline. |
| `node skybreak.test.cjs` | Transformaciones, CORE, Warp, Nova, EMP, Rush, reparto de objetivos, antimisiles, gyro con foco y mando simulado. |
| `node movement.test.cjs` | Escala humana, descenso a calle y azotea, carrera, frenada, salto, dirección respecto de la cámara, despegue y cancelación. |
| `node combat.test.cjs` | Flight, Combat y Defense en paso fijo, salvas de una a tres amenazas, mando, colisiones y multitouch. |

| `node capital.test.cjs` | Formación, pérdida del líder, cubierta móvil, escudos, reactor, reinicio y cuarta oleada. |
| `node grapple.test.cjs` | Contacto de manos, puntería, impacto, cancelación, pausa y desconexión con un rival sujeto. |
| `node check.cjs` | Abre el `index.html` compilado, verifica Skybreak y el cambio a Hybrid, juega, recarga, comprueba preferencias, centrado automático, combate y palanca. |

Varias pruebas empaquetan los módulos con esbuild e instrumentan el punto `frame(last)` de `game.js`. Si se mueve el arranque, actualizar esos tests juntos. `check.cjs` prueba la salida de distribución. Los tests escriben capturas en `/tmp` y pueden tardar varios minutos con render por software. Ejecutarlos en serie. Si aparece un timeout, mirar primero el error de página, la captura y la carga de la máquina.

### Diagnóstico de instalación y rendimiento

- Las pruebas usan el ejecutable de `@sparticuz/chromium` mediante Playwright. Necesitan espacio en disco y un temporal ejecutable. En una imagen Linux mínima revisar librerías como `libnss3`, `libnspr4` y `libexpat1`. En otros sistemas usar un entorno Linux compatible para reproducir esta suite. El navegador interactivo del jugador es independiente.
- Solo para rehacer el banco de audio hacen falta Python 3, NumPy, SciPy, SoundFile, soporte de libsndfile para Ogg y el ZIP de Kenney especificado en [los créditos](../assets/README.md). Usar un entorno virtual. Verificar el hash del ZIP antes de ejecutar `python tools/foley.py /ruta/kenney_impact-sounds.zip`. Revisar `assets/foley.json` y `assets/foley.mulaw`, reconstruir y probar audio.

## Dónde modificar cada sistema

| Sistema | Puntos de entrada |
| --- | --- |
| Empaquetado y HUD | `build.cjs` inserta el cargador de `gpu/boot.js` en `shell.html`. `interface.js` completa controles y estilos. `display.js` gestiona gestos y pantalla completa. |
| Bucle y entradas | `game.js` integra `frame`, `tick`, `view` y la palanca. `motion.mjs` calibra el gyro. `controller.js` lee el mando y `padGuide.js` dibuja la guía. |
| Movimiento y vista | `locomotion.js` mueve al piloto. `orbit.js` mantiene los ángulos relativos, objetivo y cámara libre. `maneuver.js` anima la evasión. `radar.js` dibuja rumbo y amenazas. |
| Combate y agarres | `game.js`, `action.js`, `comets.js`, `hostiles.js`. Seguir el agarre desde `gripInput.js` hacia `grapple.js` y `throwPath.js`. |
| Habilidades y energía | `forms.js`, `abilities.js` y `coreFX.js`. |
| Modos y rivales | `sectors.js`, `campaign.js`, `installations.js`, `blackTide.js`, `bayDamage.js`, `bayWrecks.js`, `operations.js`, `skybreak.js`, `encounters.js`, `fleet.js`, `squadron.js`, `capital.js`, `vesper.js`, `fleetHardware.js`, `tools/forge-fleet.py`. |
| Presentación | `carapace.js`, `hardware.js`, `flight.js`, `gpu/main.js`, `turbine.js`. Ciudad en `cityKit.js`, `elevation.js`, `streets.js`, `cityDamage.js` y `fracture.js`. |

Los controles se guardan en `localStorage` bajo `pullFocus`, `pullFree`, `invX`, `invY`, `swap` y `sense`. Skybreak y las prácticas ignoran el perfil histórico de campaña.

## Publicación y recuperación de una sesión interrumpida

El [workflow Publish Vertex](../.github/workflows/pages.yml) corre cuando se sube a `main` o por ejecución manual. Hace `npm ci` y `npm run build`, y publica `_site/index.html`, `_site/vertex-pack/` y `_site/vertex-gpu.bundle.js`. Las pruebas se ejecutan aparte. Verificar la [lista de ejecuciones](https://github.com/PabloZaiden/vertex/actions/workflows/pages.yml) del commit concreto. Un push exitoso por sí solo no prueba que Pages esté actualizado.

Para consultar desde una terminal con GitHub CLI autenticado, usar estos comandos en la versión de `main` que se quiere verificar.

```sh
git status -sb
git rev-parse HEAD
git ls-remote origin refs/heads/main
gh run list --workflow pages.yml --commit "$(git rev-parse HEAD)" --limit 3
```

Si una ejecución está en curso, seguirla con `gh run watch ID --exit-status`. En caso de fallo, `gh run view ID --log-failed`. Para verificar los bytes publicados después del deploy, reconstruir esa revisión localmente y comparar con una descarga sin caché.

```sh
curl -fsSL "https://pablozaiden.github.io/vertex/?v=$(git rev-parse --short HEAD)" | cmp - index.html
```

Si difieren, comprobar rama, commit, estado del deploy y propagación de la caché antes de considerar otro push. Para contribuir se necesita acceso de escritura a GitHub. Credenciales y tokens permanecen fuera del repositorio.

## WebGPU

El build usa web-naga para generar WGSL a partir de las funciones de efectos. El compilador queda fuera del paquete del navegador. Servir los dos archivos juntos por HTTPS o localhost. La caché del paquete verifica el hash antes de ejecutarlo. La GPU prepara los pipelines por sesión.

Con el servidor local en 8080, ejecutar `npm run test:gpu` para comprobar la carga y la aproximación a las torres. Usar `?perf=1` en cualquier modo para exportar el registro.

Para comprobar también la segunda apertura, ejecutar `node gpu/test.cjs --balanced --towers --repeat`. La prueba arranca en un contexto limpio, valida los rangos de los buffers, recarga en el mismo contexto y comprueba que el terreno se leyó desde CacheStorage. El tiempo entre "Preparing meshes 0" y "Uploading geometry 0" mide la preparación de mallas. Comparar en el mismo equipo sin otras pruebas gráficas en paralelo.

Al cambiar la grilla, el algoritmo de terreno o la semilla de Breakwater, actualizar `terrainKey` en `bayLand.js`. Si cambia Three, revisar las sustituciones verificadas de `gpu/backend.cjs` antes de actualizar la versión. Los efectos propios y los buffers dinámicos mantienen los bindings por objeto.

### Recorrido de Breakwater

Con las dependencias instaladas, ejecutar `npm run test:bay` para verificar el cruce bajo el puente con el piloto en movimiento y las vistas cercanas sin enemigos. Usar `BAY_CAPTURE=/tmp/bay- npm run test:bay -- --lite` para guardar las tomas. La simulación avanza en segundos, independientemente del tiempo de render. Las capturas sirven para inspección visual.

Después de compilar y levantar el servidor local en el puerto 8080, ejecutar `node gpu/test.cjs --balanced` y `node gpu/test.cjs --lite` para comprobar las doce cámaras, las sombras y la ausencia de compilaciones tardías en el paquete HTTP. La prueba de combate y reinicio es `npm run test:raid`. SwiftShader no predice el rendimiento en hardware móvil.

### Whiteout

Regenerar el kit con `blender -b -t 4 -P tools/whiteout.py` y ejecutar `npm run build`. Con el servidor local activo, correr `node campaign.test.cjs ice`, `node tools/whiteout-review.cjs` y `node tools/whiteout-review.cjs --lite`. Revisar las capturas de ambas calidades antes de actualizar la comparación de Balanced con `for name in look quay crane fjord wide; do cp /tmp/art-$name.png docs/whiteout/$name.png; done`. Abrir [el comparador](whiteout/index.html).

Con `node tools/whiteout-review.cjs --pass` se agregan siete muestras del sobrevuelo del muelle a 19 m de altura y 60 m/s durante 2,1 s (`/tmp/art-pass-*.png`). La cámara sigue posiciones por tiempo transcurrido. El muestreo sirve para revisar detalle, encuadre y recursos tardíos, sin medir fluidez.

Actualizar la sexta vista del comparador después de la pasada en Balanced con `cp /tmp/art-pass-0.7.png docs/whiteout/pass.png`.

### Campaign art review

Build the original Redline industrial kit with `blender -b -t 4 -P tools/redline.py`. Run `npm run build` after asset or source changes.
Use `node tools/whiteout-review.cjs --pass`, `node tools/whiteout-review.cjs --fire` and `node tools/whiteout-review.cjs --bay` for Whiteout, Redline and Black Tide. Add `--lite` to check the reduced profile. Captures go to /tmp with art-, red- or tide- prefixes. The script checks for late WebGPU allocations in the instrumented paths. Review images separately against the references in docs/whiteout, docs/redline and docs/tide.


### Radio de campaña

`node radio.test.cjs` reproduce dos órdenes consecutivas de Redline con motor, alertas, disparos y explosiones en un OfflineAudioContext estéreo. La segunda interrumpe deliberadamente la primera. Verifica ambos arranques y el margen de pico. Deja una copia mono de escucha en /tmp/atlas-combat.raw (s16le 16 kHz). Usar `node audio.test.cjs` para la alerta y las pruebas de estrés y `node campaignBalance.test.cjs` para la secuencia de locuciones por sector.

### Aftershock

- `node tools/whiteout-review.cjs --storm --pass` guarda las vistas de Meridian y el paso a 22 m en archivos con prefijo `/tmp/strait-`. La prueba consulta pipelines, texturas y buffers tardíos después de esperar a la GPU.
- `node campaign.test.cjs storm ice` verifica las escoltas del Guardián y la ventana de ataque de Boreal con daño inyectado. `node campaignLive.test.cjs` verifica el HTML en Lite con tres sectores y preferencias guardadas.
- `node score.test.cjs` renderiza los cambios de sección y el silencio en los dos perfiles. `node career.test.cjs` comprueba rangos y desbloqueos. `node gpu/diagnostics.test.cjs` verifica la ventana temporal y exportación.
- `node gpu/memory.test.cjs --balanced --flight` requiere el servidor local en 8080. El contador suma solicitudes a WebGPU. El uso residente del proceso y el rendimiento sostenido deben medirse en los equipos de destino.

Para analizar capturas manuales usá `node tools/flight-audit.cjs vertex-webgpu-*.json`. Reporta FPS, la peor ventana móvil de 5 segundos, percentiles, coordenadas del peor intervalo y altas tardías de recursos. La tolerancia instrumental de 59,5 contempla el redondeo de las marcas de tiempo. Se exige al menos un minuto, ningún intervalo mayor a 20 ms y cero altas registradas. El informe sólo describe el tramo que contiene el archivo. Repetir en iPhone y iPad con audio, en combate y tras una pausa.
