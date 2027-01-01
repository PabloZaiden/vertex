# Continuidad de Vertex

## 2027-01-01 · Estado del plan

[Plan vigente](PLAN-AAA.md) actualizado sobre la versión jugable `e12b0e7`. Se separaron los sistemas publicados, las pruebas registradas y los pendientes de imagen, audio, jugabilidad y hardware. La próxima revisión empieza con el cruce bajo el puente de Black Tide frente a las seis referencias. Esta revisión solo cambia documentación. Se verificaron enlaces locales y correspondencia del HTML servido.

## 2026-12-31 · Entornos de campaña y Skybreak

[Comparador de Skybreak](skybreak/index.html) con seis cámaras idénticas sobre 2bc080c y la versión actual. Usar node tools/whiteout-review.cjs --sky para reproducirlas. Los conjuntos de detalle ahora actualizan sus matrices dinámicas y priorizan piezas cercanas al llenar el cupo. Se ven escaleras, azoteas, balcones, marquesinas y entradas. Las copas del parque usan ramas con hojas y hay senderos, bancos y luminarias. La prueba de vuelo usa eventos de puntero para que el joystick adquiera y suelte el contacto real de prueba.

Black Tide incorpora pasarelas y balizas en el puente. Whiteout separa la espuma de cada pilote y añade compresores. Redline tiene intercambiadores y rejillas incandescentes. Aftershock incorpora esmalte envejecido, manifolds, equipos de cubierta y bobinas de intensidad más estable. Los cuatro sectores comparten desgaste, fracturas y sombras de relieve orientadas según el sol local. La caché de terreno pasa a v3.

Pasaron build, gpu/prepare.test.cjs, display.test.cjs, touchStick.test.cjs, skybreak.test.cjs, campaignBalance.test.cjs y campaign.test.cjs para las cuatro misiones con daño inyectado. En Chromium WebGPU las 40 muestras de las cinco escenas registraron cero pipelines, texturas o buffers nuevos. Se cargaron por HTTP las 30 vistas de los comparadores. Las mediciones cubren esas cámaras y la revisión visual sigue siendo subjetiva. No se midió rendimiento en equipos físicos. Para futuras revisiones conservar estas capturas como referencia y comparar en los mismos encuadres antes de sustituirlas.

## 2026-12-31 · Revisión visual en vuelo

[Meridian](meridian/index.html) incluye el render anterior, el nuevo y el concepto. Aftershock tiene subestaciones con bobinas independientes, pasarelas, cableado, escaleras, radares y turbinas con balizas. El sol de la escena y del agua comparte dirección. El encuadre de cubierta se prepara antes de entregar el control porque la pasada a 22 m llegó a pedir seis buffers adicionales. [Whiteout](whiteout/index.html) suma bandejas de cables y luces bajo la antena. [Redline](redline/index.html) suma rejillas, conducciones y bridas en los extremos del circuito. [Black Tide](tide/index.html) cambia la luz, los reflejos, el balizamiento del puente y las terrazas.

Las 34 muestras de cámara registraron cero pipelines, texturas y buffers tardíos. Las 24 vistas de los comparadores cargaron por HTTP local.

Para repetir la revisión, ejecutar node tools/whiteout-review.cjs con --storm --pass, --pass, --fire y --bay por separado. Las imágenes se guardan en el directorio temporal. Se ejecutaron npm run build, display.test.cjs, touchStick.test.cjs, campaignBalance.test.cjs y campaign.test.cjs storm. El recorrido de campaña inyecta daño. La revisión gráfica usa WebGPU en Chromium con cámara controlada y el HUD oculto, además de la introducción y el combate de Aftershock con interfaz. Los conceptos son ilustraciones y siguen mostrando más microdetalle en rocas y superficies erosionadas. Queda contrastar la respuesta táctil en Safari físico cuando se disponga del equipo.

## 2026-12-31 · Joystick táctil

touchStick.js permite retomar el control con un toque nuevo, incluso tras perder la captura. El fin de contacto se escucha en la ventana. Pasó touchStick.test.cjs con dos contactos CDP, cancelación, captura fallida y eventos tardíos. Pendiente revisar el acabado frente al arte.

## 2026-12-31 · Zoom táctil

La protección empieza en shell.html antes de descargar el paquete y cubre también overlays, menú y márgenes. display.test.cjs pasó con gestos simulados, pantalla completa, guía y controles. Falta validar Safari físico. Sigue la recuperación del joystick.

## 2026-12-31 · Aftershock y preparación de la campaña

Se puede jugar [Aftershock](http://localhost:8080/?explore=bay&sector=storm&launch=1) después de Redline o desde el menú. El estrecho de Meridian tiene turbinas animadas, espuma de contacto, tres subestaciones y un enfrentamiento con Warden. Hay que eliminar a ambos Echo antes de dañarlo. En Whiteout, volar bajo durante el barrido de Boreal abre una ventana de ataque. El reloj usa segundos y la dificultad queda vinculada al intento. Iron se habilita con una misión superada y Blitz con tres distintas.

La banda sonora instrumental tiene tres secciones en bucle y una coda. La mezcla cede espacio a ATLAS. Aftershock y la orden del carguero de Black Tide siguen con subtítulos solamente. El generador de voz bloqueó la solicitud. Los derrumbes incorporan demora por altura, rebotes y humo en planos superpuestos. El monitor de depuración usa un búfer circular y conserva el formato de descarga.

[Comparador de Meridian](meridian/index.html). Se revisaron cuatro vistas y siete muestras de vuelo bajo a 22 m. Se corrigieron la forma del canal, la cubierta, los pilotes, las aspas y la espuma. Quedan diferencias con el concepto en la densidad industrial y el contraste de la luz rasante. Las 23 pestañas de los cuatro comparadores cargaron por HTTP. Las capturas no acreditan el rendimiento de equipos físicos.

Se ejecutaron la compilación, npm test, menu.test.cjs, raid.test.cjs, campaignBalance.test.cjs y campaign.test.cjs. Se repitieron las pruebas de los dos jefes nuevos y la revisión del último cambio de Meridian. Las pruebas de campaña inyectan daño. Las pruebas adicionales de música, carrera y telemetría se corrieron por separado y se incorporaron al comando de pruebas. Las vistas medidas de Meridian y las fases medidas de Black Tide registraron cero pipelines, texturas y buffers tardíos.

Se verificaron por HTTP en Lite la salida de Whiteout, el salto de su introducción, el cambio a Redline con introducción automática y la entrada a Aftershock. Se conservaron Ace y Music desactivada. Se escuchó el ensayo de radio con cambio deliberado de orden, turbina, combate, música y alertas. El pico de la mezcla estéreo fue de 0,542 sobre 1.


Black Tide Balanced en Chromium con SwiftShader, lienzo de 1833 × 1145. La primera prueba agotó la espera del HUD durante la introducción. Se ajustó la prueba para omitir la escena y cronometrar desde el HUD. Al cargar y después de 65 segundos se observaron 28.032 buffers, 62.050.048 bytes solicitados de buffers y unos 162 MiB de texturas. Son totales acumulados de solicitudes, no memoria residente. El siguiente control requiere hardware real. Verificar combates completos y estabilidad en iPhone e iPad, analizar Save debug con `node tools/flight-audit.cjs registro.json` y comprobar la mezcla por los parlantes del dispositivo.

## 2026-12-30 · Mezcla y entorno

Las 14 voces de ATLAS se remasterizaron desde la toma original. El banco de 24 kHz tiene un índice por muestra en assets/atlas.json. Se decodifica el sector activo. La voz atenúa el fondo después de la compresión y deja libre la alerta de misiles. El sonido de las estaciones sigue la posición y el estado de las instalaciones. La orden de suministros de Black Tide continúa sólo con subtítulos. Sound bloqueó el pedido de corrección.

Se revisaron las vistas de los tres comparadores y el vuelo bajo de Whiteout. Hay luz de interior en las ventanas de la bahía, una línea de agua en el hielo y soportes, vapor independiente y canales incandescentes en la refinería. Pasaron las pruebas de radio, audio, balance y campaña. El render de prueba de radio con combate alcanzó un pico de 0,52 sobre 1 en estéreo. Queda validar inteligibilidad con los parlantes de iPhone y iPad y estabilidad en sesiones largas.

## 2026-12-30 · Campaña, puntos 11–15

- [Whiteout](whiteout/index.html) tiene estratos y grietas en el hielo, nieve y nuevos volúmenes en el frente glaciar.
- [Redline](redline/index.html) incorpora referencia propia, kit de Blender, torres y circuitos de refrigeración, vapor, contraluz y coladas de lava. Se despejó el canal central y se invalidó su terreno en caché.
- [Black Tide](tide/index.html) incluye frente portuario, terrazas, coronamientos, follaje y franja intermareal. [Antes y después del puerto](tide/index.html#dock).
- ATLAS encadena las tres operaciones con 14 locuciones en inglés. La orden del carguero en Black Tide quedó en texto porque ese tramo del audio generado salió en silencio. La opción Voice se conserva. El reloj excluye las escenas y las pausas. El mejor tiempo requiere salir desde el principio.
- Menos refuerzos en la segunda fase y la entrada al jefe por debajo de 35 de vida. Whiteout admite hasta tres oleadas de radar y conserva al comandante. Redline presenta a Cinder, con intercambiadores, ataque de proximidad al exponer el núcleo y hangares que quedan fuera de combate si se cortan los cuatro alimentadores. Esa ventaja y los 500 puntos se conservan en el checkpoint.

Validación local en Chromium con SwiftShader. Se revisaron 5 ángulos y 7 muestras de vuelo bajo en Whiteout, 4 ángulos en Redline y 7 en Black Tide, sin creación tardía de pipelines, texturas ni buffers en los contadores de esos recorridos. Se abrieron las 18 pestañas de revisión. Las pruebas de campaña inyectan daño y cubren las tres victorias, reintentos, sabotaje y navegación. campaignBalance.test.cjs simula presión, reloj y llamadas de audio.

Pasaron npm run build, npm test, campaign.test.cjs, raid.test.cjs, campaignBalance.test.cjs y campaignLive.test.cjs. Se verificó por HTTP el HTML final en Lite con cambio de Whiteout a Redline.

Próxima revisión en dispositivo físico. Jugar las tres operaciones seguidas en iPhone y en Lite en iPad, comprobar estabilidad, volumen de radio y tiempo real hasta cada jefe. Queda contrastar detalle fino y densidad de la refinería, las laderas y las fachadas en movimiento con las referencias. Los tests automatizados no acreditan paridad visual ni 60 FPS en celular.

## 2026-12-29 · Whiteout

Tercera pasada industrial. [Comparar el muelle antes y después](whiteout/index.html#dock). Se sumaron un bastidor detrás del reflector, escalera de mantenimiento, módulos con carpinterías y ventilación, defensas portuarias, cabina y aparejo de grúa. La cubierta usa sombras de contacto y luz de trabajo calculadas en el material. Pasaron build, campaign.test.cjs ice, campaignLive.test.cjs por HTTP, las cinco vistas en Balanced y Lite, siete muestras de vuelo bajo y la carga de las siete pestañas del comparador. El GLB pasó de 669 KiB a 1,5 MiB. Medir en iPhone e iPad y revisar las laderas contra la referencia antes de avanzar de escenario.

Whiteout incorpora un kit propio de Blender, antenas con infraestructura de servicio, hielo fracturado, nieve y luz de amanecer. Comparar la aproximación y cuatro vistas de detalle en [la revisión visual](whiteout/index.html). El criterio general figura en AGENTS.md.

Pasaron el build, la campaña ice con daño inyectado y cinco vistas WebGPU en Balanced y Lite sin recursos tardíos en los contadores instrumentados. Se verificaron las imágenes y el deslizador en Chromium.

Segunda pasada de arte. Remodelamos los séracs en Blender, abrimos surcos en la roca, acercamos el promontorio al muelle y ajustamos nieve, bruma, ángulo del plato y composición. El muelle tiene pilotes en cada esquina, refuerzos y tuberías. El comparador incluye Low pass. Las cinco vistas en Balanced y Lite y siete muestras de sobrevuelo en Balanced registraron cero pipelines, texturas y buffers tardíos en Chromium con SwiftShader. Revisar el detalle de las laderas, el acabado de los módulos y la fluidez en iPhone e iPad antes de aprobar Whiteout y pasar a Redline.

## 2026-12-29 · Campaña e interfaz

El menú 3D permite entrar a Black Tide, Whiteout, Redline y Skybreak. Las operaciones usan `?explore=bay` y un sector opcional `ice` o `fire`. Agregar `&launch=1` para lanzar directamente o `&free=1` para explorar. `sectors.js` elige el entorno antes de preparar WebGPU. `campaign.js` maneja planos de cámara, comunicaciones subtituladas, voz sintética del navegador y resultados. En cada operación se puede reintentar desde las fases 2 y 3. El checkpoint reconstruye la fase y conserva puntos y bajas, sin guardar el estado exacto de la simulación. Al ganar se habilita el siguiente destino. Las misiones también se pueden seleccionar libremente.

Whiteout en Kestrel Sound permite esquivar los barridos manteniéndose a 55 m o menos y termina con una caza de transmisores. Redline en Ember Caldera permite romper cuatro circuitos por la torre o por el tramo señalado de tubería antes de combatir la segunda nave capital. Los mapas usan los mismos sistemas de agua, iluminación, fractura y reservas de enemigos. Cada uno tiene su propia grilla de colisión y terreno en caché.

Pruebas locales en Chromium con SwiftShader. Pasaron npm test, el menú, la incursión Black Tide, las tres campañas con daño inyectado y la navegación HTTP Lite desde Whiteout a Redline con el HTML compilado. En las capturas de las tres campañas no se registraron nuevos shaders, buffers ni texturas después de la carga. Esto cubre los recursos instrumentados de WebGPU. No mide todas las asignaciones del navegador.

Siguiente validación en dispositivo físico. Jugar de principio a fin en iPhone Balanced e iPad Lite, cronometrar partidas humanas, comprobar voz disponible, estabilidad, visibilidad a ras de agua y detalle de las instalaciones de cerca. Las pruebas automáticas no demuestran paridad visual con Black Tide ni 60 FPS en esos equipos.

## 2026-12-28 · Memoria de Bahía

Balanced táctil limita el lienzo 3D a 2,1 MP antes de iniciar WebGPU, mantiene el mismo tamaño de HDR en vuelo salvo cambio de ventana y usa 960 px para la fuente de iluminación y 1280 para sombras. Lite, Native, Ultra y Skybreak conservan sus presupuestos. La misión prepara los modelos de los refuerzos, los tres misiles hostiles y hasta 48 impactos simultáneos (24 en Lite). Dos lotes de instancias reutilizan los fragmentos. Al agotar impactos se recicla el más antiguo.

En Chromium con SwiftShader, ventana 951 × 594 y DPR 3, las texturas solicitadas hasta Ready bajaron de 377 a 162 MiB. Las solicitudes de buffers y texturas no crecieron en la muestra de 65 s. Repetir con node gpu/memory.test.cjs --balanced --flight y node raid.test.cjs con y sin --lite. El recorrido comprueba cero creaciones de buffers y texturas tras la carga, incluidas destrucciones, Vesper, reinicio y salva. Save debug incluye flightBuffers, flightBufferBytes y flightTextures. Estos contadores no miden memoria residente, objetos JS o recursos internos de Safari. Falta verificar una misión prolongada en el teléfono que perdió el dispositivo.

## 2026-12-28 · Vesper en tres fases

En /?practice=capital, la cuarta oleada de Skybreak y Black Tide, romper el primer relé activa Lance. La trayectoria queda marcada durante los últimos 0,72 segundos. Romper el segundo expone el núcleo. A 32 puntos o menos el reactor entra en sobrecarga y usa Surge a corta distancia. La barra suma núcleo y relés. Las aletas se desprenden por etapas. Los sistemas opcionales siguen afectando la movilidad, las salvas y los refuerzos. Rush aéreo ahora alcanza relés y núcleo, hace 10 de daño e interrumpe al emisor activo durante cuatro segundos. EMP también cancela la carga.

Pruebas de arma con cobertura, evasión y daño en tres intervalos de simulación, encuentros, práctica con Rush y reinicio, Black Tide con capturas de ambas armas y comparación HTTP del build. Revisar el margen de esquiva y la lectura de alertas simultáneas en teléfono físico antes de ajustar dificultad.

## 2026-12-28 · Calidad ambiental

Breakwater suma aletas y coronamientos en fachadas, jardineras, luz de rebote, vegetación con sombreado de copa, nieve y sombras de relieve horneadas, roca con grano de cerca, espuma fragmentada, iluminación en aguas someras y una franja de sal en el hormigón. Lite omite la geometría adicional de los edificios. El terreno usa la revisión v2. Los cambios de altura empiezan fuera de la zona de siembra de árboles y rocas para conservar la secuencia aleatoria de la ciudad. Se compararon 203.682 alturas de la zona central con eff96e1 sin diferencias. Skybreak agrega profundidad tras el vidrio al mirar de costado y sombra bajo las losas.

Para repetir las capturas usar BAY_CAPTURE=/tmp/bay- npm run test:bay y node bayTour.test.cjs --lite. Se agregaron vistas de montaña, vidrio y línea de marea. También se probaron Skybreak, sombras y resolución y se verificó el HTML compilado por HTTP. Siguiente control en Safari físico, comparar un vuelo entre torres y una pasada baja sobre la espuma. SwiftShader permite revisar imágenes y compilaciones tardías pero no medir el rendimiento del teléfono.

## 2026-12-28 · Impactos y tácticas de escuadrón

Los impactos distinguen ala y fuselaje, transmiten impulso y pueden desprender piezas y desestabilizar la propulsión. Rush contra una pared daña la estructura y deja expuesto al rival. Torres de Skybreak y depósitos del puerto ceden en etapas y recuperan su geometría al reiniciar. Los restos en caída siguen siendo inocuos.

El escuadrón comparte avistamientos, investiga disparos y busca en la última trayectoria conocida. Los atacantes anticipan el rumbo y alternan flancos con una pausa tras la pareja de ataques. Wasp cubre aliados heridos. La evasión comprueba obstáculos y busca cobertura.

Se ejecutó npm test y se verificaron la simulación de encuentros, Skybreak, Black Tide en Balanced y Lite, las vistas de la bahía y la copia servida localmente. Chromium con render por software permite verificar comportamiento y composición. Queda medir en Safari físico el costo de los derrumbes simultáneos y probar en /?practice=squad si la pausa entre salvas alcanza para contraatacar.

## 2026-12-26 · Alertas y picos de combate

Una sola alerta sigue el menor tiempo al impacto. El tono sube de 692 a 968 Hz entre pulsos y aumenta la cadencia. Cada bip termina con al menos 85 ms de silencio antes del siguiente. Se reserva espacio para Dodge y el relevo entre misiles conserva la cadencia. La alerta usa una envolvente suave, sin ruido ni modulación de amplitud, por fuera del compresor del combate. En la salva de dos misiles en mono el pico aislado bajó de 0,438 a 0,147. Se probó una salva escalonada y se escuchó la mezcla mono con motor. Las alertas tienen cupo independiente. La mezcla prepara explosiones a tres distancias y limita sonidos simultáneos. Las voces de velocidad fija vencen por reloj de audio aunque JavaScript tarde en procesar onended.

Pasaron node audio.test.cjs (incluye saturación con callbacks retenidos), node encounters.test.mjs, npm run build y la comparación HTTP local. Se escuchó la aproximación con motor y explosión en mezcla mono. El render offline no mide cortes físicos de salida. Falta validar una salva en Safari con /?practice=squad y comprobar la recuperación del audio tras una caída de rendimiento real.

## 2026-12-26 · Punto 4 · Sonido de vuelo y combate

El mezclador de Web Audio usa velocidad, aceleración, altura, forma y poscombustión. La estructura del avión dispara el encastre intermedio y el cierre al alcanzar la pose. El rival móvil y el misil en vuelo más cercanos tienen voces continuas con paneo relativo a cámara y Doppler por velocidad radial. La bahía tiene ambiente de mar, puerto y ciudad. La reflexión bajo el puente depende del tramo intacto. La cámara de inspección silencia el pilotaje.

Se separaron las alertas de cabina del filtro de EMP y de la atenuación del mundo. Se reforzaron cañón, impactos de material, cola de explosión según distancia, Nova y Overdrive. El banco de ambiente viaja con el paquete. Ver assets/README.md.

Probar /?explore=bay&free=1 bajo el puente y en el puerto, /?practice=flight para transformar y /?practice=squad para esquivar bajo fuego. node audio.test.cjs compara señales estéreo y mono en Chromium. Pasaron npm test, el recorrido de nueve tomas de la bahía y Black Tide. La prueba HTTP de Skybreak Lite verificó las dos etapas sonoras al cambiar con teclado y botón. En la bahía con SwiftShader se acotó el intervalo del reloj de prueba para verificar los encastres porque el juego descarta interrupciones superiores a 250 ms. Falta escuchar en parlantes de iPhone y iPad y medir el costo de la mezcla durante una salva en Lite.

## 2026-12-23 · Punto 3 · Breakwater Bay

El paso bajo el puente suma cerchas, tuberías, pasarelas y defensas modeladas en Blender. El puerto tiene grúas con poleas y cableado, buques con movimiento de casco y transportadores. La ciudad incorpora balcones, interiores con paralaje, persianas, cruces y una línea ferroviaria. El tren y los transportadores son ambientación y no cuentan como objetivos. Se preservó la secuencia aleatoria de la misión.

Los árboles, las rocas y el mapa de profundidad costera usan los triángulos del preset activo. La espuma responde a la costa, las estelas al estado de los cargueros y la sombra del agua a los tramos que se derrumban. Se retiró la lluvia, incluido el selector y las variantes de shaders. La cámara de inspección precarga las dos orientaciones de la piel de los enemigos.

Pasaron en Chromium con SwiftShader el recorrido de nueve tomas, Black Tide con reinicio, el menú, y las doce vistas del paquete HTTP en Balanced y Lite sin compilaciones tardías. Pasaron también los controles de límites de vehículos, sombras, preparación y resolución. Las pruebas HTTP se hicieron durante la iteración. Tras los últimos retoques se verificaron el build, el contacto de las ruedas y el recorrido completo sin lluvia.

Repetir el cruce con `npm run test:bay` y la misión con `npm run test:raid`. El recorrido mantiene el piloto real durante el cruce y después coloca la cámara en seis puntos de detalle. Ver docs/DEVELOPMENT.md para las opciones y las pruebas del paquete. Pendiente la revisión visual y térmica en Safari de iPhone y iPad, especialmente bajo el puente, entre torres y en el puerto. Mantener el objetivo de 60 FPS sin medir rendimiento móvil a partir de SwiftShader.

## 2026-12-22 · Carga HTTP

El visor falló en iPhone durante la descarga. El build genera partes gzip en vertex-pack/ con verificación y reintentos individuales. Pages debe incluir esa carpeta. Con el servidor local activo, node gpu/boot.test.cjs abrió /?inspect=fleet después de interrumpir una petición y reparó una entrada dañada al reabrir. Falta confirmar en Safari del teléfono.

## 2026-12-22 · Criaturas de Skybreak

Manta, Reaper, Wasp, Sentinel y Eclipse tienen anatomía orgánica creada en Blender con herramientas propias. Las membranas, las mandíbulas y las extremidades usan superficies suaves con pigmentación por vértice y relieve local en gpu/surfaces.js. fleetHardware.js conecta la respiración, las señales de carga, el punto de disparo y las piezas desprendibles. El detalle lejano usa las mallas Lite. Los tres enemigos terrestres o pesados restantes conservan su diseño.

Abrir /?inspect=fleet y alternar Attack para revisar las poses. Usar /?practice=squad para probar los cinco en combate. Regeneración de recursos en assets/README.md. Se revisaron las capturas Balanced y Lite en Chromium con SwiftShader, los anclajes y cambios de detalle en fleetDetail.test.cjs, el daño y los desprendimientos en skybreak.test.cjs y el agarre en grapple.test.cjs. Falta medir en teléfono y comprobar la lectura de los ataques sin interfaz. El siguiente punto del plan conversado es el entorno, empezando por el vuelo rasante bajo el puente.

## 2026-12-22 · Kestrel

Se integraron 13 conjuntos originales de Blender al protagonista procedural. La versión Lite omite biseles. Las dos comparten articulaciones, acabado de paneles y la misma secuencia de transformación reversible. Regeneración en assets/README.md. El mecanismo y los anclajes viven en kestrel.js, skybreak.js y flightRig.js.

Abrir /?inspect=1 para girar, acercar y recorrer la transformación. Para revisar la silueta en vuelo usar /?practice=flight y para probar Overdrive usar /?practice=combat. El visor no cambia los controles de juego.

Pruebas locales en Chromium con SwiftShader: tools/airframe-review.cjs (12 vistas), visor compilado en Balanced y Lite, aproximación a las torres en Balanced (131 pipelines, 0 tardíos), movimiento, Skybreak, combate, agarre y Vesper. Pendiente medir en iPhone y en el iPad con Lite. Próximo control visual en dispositivo real: comprobar la silueta de las alas plegadas con la cámara cercana y al esquivar.

## 2026-12-21 · Robot y Overdrive

Robot llega a 180 km/h, Hybrid a 75. En Robot aéreo, mantener Drive (X/□ o H) y soltar para encadenar hasta ocho golpes por 100 CORE. Grab sigue en touch, pasa a J y a ↓ cuando está disponible. Rush sigue gratis. Probar en /?practice=combat con CORE lleno.

Build, pruebas de Overdrive con intervalos variables, Skybreak con tres blancos en Chromium, combate, Grab, interfaz y audio. Pendiente validar vibración con mando físico y ajustar velocidades y daño en el teléfono.

## 2026-12-21 · Inversión táctil y Lite automático

Invert Y-axis unifica el stick táctil, el mando y W/S. Al migrar se prioriza el ajuste táctil anterior. Hover, caminar, cámara y gyro conservan sus ejes. Lite automático se decide antes de crear WebGPU. Los enlaces con calidad explícita y la elección manual prevalecen. La detección es heurística y usa memoria y procesadores lógicos declarados, con umbral propio para iPad. Si faltan señales, sigue Balanced.

Pruebas con Skybreak, selección de calidad y preferencias en Chromium simulando un iPad. Confirmar en el equipo físico qué perfil sugiere en una sesión sin preferencias.

## 2026-12-21 · Lite para vuelo sostenido

Lite limita el 3D a 520.000 píxeles sin reescalar durante el vuelo, reduce texturas y elimina sombras dinámicas. Bay conserva oleaje y cielo reflejado, sin trazado de reflejos en pantalla, oclusión ambiental ni bloom de la bahía. Simplifica árboles, terreno, agua y detalle lejano. Skybreak reduce el mapa de entorno. Balanced conserva sus ajustes.

Build, preparación GPU, sombras, Black Tide completo con `node raid.test.cjs --lite` y 65 segundos reales por nivel en Chromium con SwiftShader mediante `node gpu/memory.test.cjs --flight` y la variante `--city`. En Bay, 6.391 buffers y 43 MiB estimados en texturas. En Skybreak, 3.380 y 57 MiB. Sin nuevas asignaciones observadas entre Ready y el muestreo final. Esto no mide memoria residente ni reproduce la velocidad real de un iPad. Verificar un vuelo largo en el dispositivo afectado.

## 2026-12-20 · Bay Lite y pérdida de dispositivo en la última transferencia

El iPad informó dispositivo destruido sin motivo al subir 3552/3580 en Lite. En Bay sin enemigos con viewport 1080×724 y DPR 2, Chromium mostró más de 17 mil buffers antes del último lote. Lite ahora agrupa sectores de árboles y rocas al doble de lado y calcula la iluminación ambiental con una copia de 512 px de ancho. El panorama visible y el del agua siguen a resolución original. Puede cambiar la nitidez de los reflejos en materiales y la distancia de transición entre niveles de detalle.

Build y prueba local con `node gpu/memory.test.cjs`. Las asignaciones acumuladas estimadas de texturas bajaron de 193 a 118 MiB y las mallas de 3580 a 2168. No equivale a medir memoria residente. Falta verificar en el iPad con `?explore=bay&free=1&quality=lite`. Safari no identificó el motivo de la desconexión.

## 2026-12-20 · Preferencias del menú y acceso Lite

Lite se lee antes de inicializar WebGPU. El enlace `?quality=lite` guarda la opción incluso si el equipo falla antes del menú. Cambiar el check aplica el nuevo presupuesto al cargar el nivel elegido. El inicio normal recuerda Free flight y respeta los enlaces de práctica. El almacenamiento es local al navegador. Se conservan los ajustes previos de Debug, Gyro, ejes, sensibilidad y cámara.

Pruebas de recuperación, carga Lite de las torres, preferencias y selección de niveles en Chromium. Falta verificar pérdida de dispositivo y reintento en el iPad real.

## 2026-12-20 · Recuperación de WebGPU

La segunda captura del iPad muestra pérdida del dispositivo después de Ready. Se conserva el motivo que entrega WebGPU y se detiene el loop. Retry with lower memory recarga el nivel desde el inicio con `?quality=lite`. Limita el canvas a 1,25 MP, sombras de Bay a 1024 y lotes de compilación y transferencia a 64 y 96 objetos. Balanced permanece como opción predeterminada.

`node gpu/recovery.test.cjs` fuerza device.destroy en Chromium tras cargar Skybreak, pulsa el botón y verifica vuelo en 1.248.975 píxeles. La causa real en Safari sigue sin confirmar. Probar en el iPad con la ruta Lite y registrar el mensaje si vuelve a perderse el dispositivo.

## 2026-12-20 · Dos niveles y Free flight

El menú abre Bay o Skybreak con enemigos por defecto. Marcar Free flight antes de elegir el nivel permite recorrerlo sin enemigos y con armas. En Bay se usa `?explore=bay&free=1`, en Skybreak `?practice=flight`. Los ejercicios siguen en Debug. La inversión vertical sin foco se llama No focus.

Validado con build, display y menú en Chromium con controles táctiles simulados. Se probaron las cuatro combinaciones, presencia de enemigos y disparo de misiles. Queda confirmar en iPad el arranque y el cambio de escenario.

## 2026-12-20 · Preparación de mallas y carga en iPad

Las instancias estáticas usan atributos por geometría para compartir programas sin compartir transformaciones ni colores entre objetos distintos. Los efectos con bindings propios y las instancias dinámicas conservan su ruta original. El build verifica las sustituciones en Three. Las transferencias iniciales usan rangos alineados y evitan mapear buffers vacíos. El mensaje de error incluye la etapa. Se precarga el material de los fragmentos metálicos.

La bahía guarda posiciones, normales y colores del terreno en CacheStorage después de la primera generación. El paquete verificado sigue compartido entre modos. Al cruzar entre ciudad y bahía se sigue creando un dispositivo nuevo y sus pipelines se preparan antes del vuelo. La caché es opcional y las aperturas sin almacenamiento regeneran el terreno.

Comparación local en Chromium con SwiftShader, Balanced, aproximación a las torres, sin otras pruebas gráficas simultáneas. Preparación de mallas de 39,95 a 4,28 s, navegación hasta Ready de 64,94 a 29,52 s, pipelines de 211 a 110. Una corrida por versión. El tiempo del dispositivo real puede variar.

Pruebas en Chromium con SwiftShader y controles táctiles simulados. Build, preparación, sombras, display, Black Tide completo sin compilaciones tardías, explosión de ciudad (`node gpu/impact.test.cjs`) y recarga de la bahía (`node gpu/test.cjs --balanced --towers --repeat`). Próximo paso en el iPad físico, abrir el menú y Bay dos veces. Si vuelve a fallar, registrar la etapa y el rango exacto. El error de Safari sigue pendiente de confirmación en ese dispositivo.

## 2026-12-19 · Black Tide

Bay inicia la incursión en Breakwater. Interceptar a tres cazas, destruir el carguero y los dos depósitos marcados, romper los dos escudos de Vesper y destruir su núcleo. Tras la victoria se puede seguir volando. Debug ofrece Switch to empty bay. También se puede abrir `?explore=bay&free=1`. Las vistas de prueba con `start` se mantienen sin enemigos.

El combate utiliza la misma escena WebGPU que la costa. Los módulos del jefe se preparan antes de jugar. `blackTide.js` controla las fases. `bayDamage.js` resuelve impactos por volumen, resistencia y caída de piezas agrupadas. `bayWrecks.js` maneja escombros, brasas y espuma. Los escombros son visuales y la caída de estructuras usa transformaciones cinemáticas. Se eliminaron los sistemas viejos de escolta, patrullas de campaña, escaneo de distritos, golpes, insignias y comparación de reflejos. Se conservan prácticas de combate y pruebas de compatibilidad de partidas antiguas.

Validación en Chromium con SwiftShader. Build, display, preparación GPU, sombras, encuentros, movimiento, combate, agarre, Skybreak, Vesper, paso entre torres del HTML compilado y `npm run test:raid`. La prueba de misión usa una simulación instrumentada y posiciones controladas para revisar objetivos, derrumbes, victoria, reinicio y salvas. Próxima prueba en iPhone con Debug durante el combate junto a las grúas y el jefe. Verificar tiempos, visibilidad del marcador, navegación entre depósitos y dificultad en vuelo real.

## 2026-12-19 · Menú único, armamento y flota

Bay abre la bahía, Skybreak inicia el combate y Free flight abre la ciudad vacía. Al cruzar entre entornos se recarga la escena y se inicia el vuelo automáticamente. Debug persiste localmente y habilita diagnóstico, exportación, cámara libre de la bahía y selección manual de prácticas. Se puede abrir directamente con `?perf=1`. En la bahía los proyectiles y efectos pertenecen a la escena visible y se precargan con ella. Las estructuras de la bahía siguen sin daño destructible.

En Balanced se genera una malla reducida por articulación para los enemigos lejanos, compartida por modelo. Hay dos umbrales de distancia para evitar alternancias cerca del límite. Ultra, la vista cercana y el agarre usan los paneles completos. Se evitan escrituras de texto y clases sin cambios en los indicadores de enemigos.

Pruebas locales con Chromium y SwiftShader. Build, controles del HTML compilado (check.cjs), movimiento, Skybreak, menú con disparo en los tres modos (`npm run test:menu`), paso entre torres en Balanced y `node fleetDetail.test.cjs`. En el encuadre inicial de ocho enemigos se pasó de 604.527 a 478.659 triángulos y de 331 a 313 llamadas de dibujo. Falta medir FPS reales en iPhone con Debug y revisar el cambio de detalle al acercarse a una formación.

## 2026-12-18 · WebGPU Balanced para todo Vertex

Una sola entrada en `index.html`. El build genera además `vertex-gpu.bundle.js` que publica el workflow junto al HTML. Requiere WebGPU en HTTPS o localhost. Al cambiar de entorno se recarga la página para preparar el paquete gráfico de la otra escena. En la ciudad se mantienen los efectos del combate y las pasadas HDR. El build convierte los programas de efectos a WGSL con web-naga. Revisar el adaptador de backend si se actualiza Three. El caché guarda el paquete verificado. Cada sesión prepara sus pipelines.

En inicio y pausa, Invert flight Y cambia el sentido de la palanca táctil, mando y teclado. Se guardan Focus y Free flight por separado. El gyro se configura aparte. En la bahía táctil Balanced el avión recibe sombra del escenario y queda fuera de los objetos que proyectan sombras almacenadas entre actualizaciones, para evitar sombras de su pose anterior.

Probados movimiento, combate, inversión en ambas direcciones, Skybreak, Vesper, escuadrón, agarres, audio, orientación, pantalla y llegada a las torres en Chromium con las pruebas de simulación y render. La estabilidad del avión y el rendimiento con muchos misiles requieren confirmación en el iPhone. Usar `?perf=1` y Save debug para informar cualquier compilación tardía.

## 2026-12-18 · Balanced en WebGPU

El registro de Ultra dio 35,2 FPS globales y 25,6 en el cuartil con más triángulos, sin compilaciones tardías. No aísla el costo de cada efecto. Se conserva Ultra como referencia. Probar `quality=balanced&start=towers` con Save debug en iPhone. Usa detalle por distancia, sombras móviles en touch, sin MSAA, reflejos de 16 pasos, contacto de 8 muestras y bloom de tres lecturas. La resolución interna baja por escalones tras 900 ms con media superior a 17,3 ms, hasta 76%. Recupera un nivel tras 8 segundos de fluidez sostenida.

Pasaron ambos builds, bayResolution.test.mjs, gpu/shadow.test.cjs, gpu/prepare.test.cjs y gpu/test.cjs --balanced --towers en SwiftShader con Late 0 al inicio. Revisada captura inicial. Falta medir estabilidad a 60 y cambios de escala en el dispositivo.

## 2026-12-18 · Referencia Ultra en WebGPU

En la bahía, `quality=ultra` fija resolución nativa con MSAA 4×, sombras 4096² actualizadas en cada render, geometría lejana completa, filtrado anisotrópico, reflejos de 32 pasos, oclusión de contacto y bloom HDR. `start=towers` permite comparar con `quality=native` a 185 m y 145 km/h. Ver enlaces en README.

Pasaron ambos builds, gpu/prepare.test.cjs, gpu/shadow.test.cjs, bayResolution.test.mjs y gpu/test.cjs con --towers para --native y --ultra. Capturas comparadas en Chromium SwiftShader a 1240×680 con la misma cámara inicial y Late 0. Se interrumpió la prueba extensa de doce vistas por el costo del render por software. Falta medir en iPhone el cruce manual con Save debug antes de decidir optimizaciones. Objetivo de 60 FPS sostenidos.

## 2026-12-18 · Titileo y resolución de la bahía WebGPU

La cámara ortográfica del sol alteraba la selección de detalle durante el render principal. Ahora conserva las instancias elegidas por la cámara del jugador. La reproducción con cámara fija pasó de 2/0/2/0 piezas a 2/2/2/2. El indicador de FPS muestra la resolución interna. Se mantiene el perfil móvil por defecto. Para comparar a resolución nativa agregar `&quality=native` al enlace WebGPU.

Pasaron ambos builds, `node gpu/shadow.test.cjs`, `node gpu/prepare.test.cjs`, `node bayResolution.test.mjs` y `node gpu/test.cjs --native`. En Chromium con SwiftShader dos pases de sombra no modificaron visibilidad ni cantidades, el recorrido cubrió las tres formas y doce vistas a 1240×680 sin compilación tardía. Falta validar visualmente el titileo en iPhone y medir el coste de la resolución nativa.

## Cámara de seguimiento · 15 de diciembre de 2026

El botón con cámara, Z o View en Xbox y Create/Share en PlayStation (botón estándar 8) alternan Near, Medium y Far. Medium conserva el encuadre previo de cada forma. La preferencia se guarda en vertex.cameraDistance y se comparte entre formas y modos. La cámara libre de Explore mantiene su control independiente. Se actualizaron README y diagrama. Pasaron npm run build, node display.test.cjs, node combat.test.cjs y git diff --check. Se probaron mando simulado, touch, teclado y guardado. Verificar en mando físico si el sistema operativo reserva Create/Share.

## Breakwater Bay · Unión del cielo · 15 de diciembre de 2026

Se eliminó el espejo lateral del panorama y se separaron las proyecciones delantera, trasera y cenital. Se comparó el shader en Chromium hacia el sol, tormenta, cenit y parte trasera, con distintos tiempos de animación. Pasaron npm run build y git diff --check. Falta confirmación en Safari físico. Mantener la revisión de arquitectura en la bahía.

## Breakwater Bay · Inspección cercana · 15 de diciembre de 2026

Explore conserva la entrada de vuelo rasante. View/P ahora recorre doce ubicaciones. Las últimas seis permiten inspeccionar muelle, pilas de carga, portones, azoteas, jardines de las torres y caída de agua. Para evaluar el arte usar también el modo Camera a altura humana y desde ángulos oblicuos. No cambiar de nivel sin aprobación.

Se añadieron materiales de superficie con escala en metros y vidrio con textura interior y paralaje en bayFinishes.js, herrajes y chapa plegada en bayCargo.js, follaje en bayGrove.js, variación de azoteas, accesos, estructuras de las grúas, depósito y cubiertas de barcos en bayArchitecture.js. Se reexportó el puente de Blender, se trabajaron barrancos, pinos y cascadas, y se añadió oclusión de contacto con la profundidad de la escena. Las ventanas simulan los ambientes. No se modelaron interiores transitables. La cámara libre atraviesa geometría para inspección y la colisión de vuelo sigue simplificada.

Verificación de esta pasada con npm run build, git diff --check, pruebas de bahía y capturas de Chromium en el HTML servido. Se comprobó cruce bajo el puente, modo libre, retorno al piloto, aterrizaje y alturas del muelle, depósito y carga. Falta validación artística del usuario. Sin pruebas físicas en celular.

## Breakwater Bay · Revisión de arte en tiempo real · 15 de diciembre de 2026

La prioridad sigue siendo visual. Comparar la entrada rasante de Explore y la segunda posición de View con 02 y 01. Se remodelaron las torres en Blender y se cambió la cámara de Jet solo en la bahía. El panorama de tormenta y la textura de basalto son originales. El puerto, el camino elevado, las terrazas, el tránsito, la espuma y las corrientes de aire se construyen en los módulos de bahía. `bayAir.js` dibuja cascadas, bruma y aves. `bayLens.js` resuelve MSAA y difusión en luz lineal. La tormenta lejana está en el panorama. No hay lluvia local. Para reexportar las mallas consultar assets/README.md.

Se revisaron las seis vistas con Chromium, se compiló con npm run build y se amplió bay.test.cjs para comprobar el vuelo bajo el tablero antes del cambio a cámara libre y del aterrizaje a 54 m. Las colisiones de los edificios siguen siendo aproximadas. La validación artística de la bahía le corresponde a Pablo antes de pasar a la siguiente zona. No se hizo ajuste para celular.

## Breakwater Bay · Primera pasada jugable · 15 de diciembre de 2026

Abrir Explore o `?explore=bay`. Solo la bahía, sin oleadas. Camera (B) congela el pilotaje, View (P) recorre seis cámaras y Hide UI (U) se revierte con doble toque o U. Ver README para desplazamiento. En Blender se generaron los módulos del puente y las torres con `tools/build-bay.py`. El GLB y el panorama se empaquetan en el HTML. La escena separada usa `breakwater.js`, `bayArchitecture.js`, `bayLand.js` y `baySea.js`. El agua refleja la escena en una segunda pasada.

Se revisaron las seis vistas en Chromium y se corrigieron el horizonte y las ondulaciones. Se ejecutaron el build y la prueba de bahía con viewport táctil, sin enemigos, cámara libre, retorno al piloto y aterrizaje en el tablero a 54 m. Falta probar en celular físico. Comparar con las referencias 01 y 02 antes de dar por aprobado el entorno. Priorizar detalle de roca y bosque, puerto y vehículos, contacto de los edificios con el terreno y colisiones laterales. El cielo usa un panorama, no hay lluvia ni nubes volumétricas. No avanzar a la siguiente zona sin aprobación.

## Breakwater · Prioridad visual · 15 de diciembre de 2026

Primero igualar o superar el arte conceptual en 3D. Optimizar después. Se eliminó la lluvia antigua junto con su control y preferencia. Cuando se diseñe el nuevo efecto será opcional. Se recompiló el HTML y se comprobó la ausencia del efecto anterior.

## Breakwater · Etapa 1 · 15 de diciembre de 2026

Se generaron seis originales de 1672 × 941 y una [galería](breakwater/index.html). Leer los [criterios de aprobación del 3D](breakwater/README.md). El próximo paso es validar el vuelo bajo el puente en tiempo real y en celular físico. No se modificó el juego. Evitar escoltas y objetivos que dependan de mantener con vida a terceros.

## Skybreak · Perfect Dodge · 14 de diciembre de 2026

En Practice → Defense con Hybrid, tocar Dodge con unos 0,8 s de margen. Durante el segundo de cámara lenta, la cámara inclina el horizonte y encuadra al primer misil que cruza. La estela ámbar y el sonido panorámico marcan el paso. El giro deja filamentos y distorsión periférica. Con movimiento reducido se omiten estos efectos de cámara y los arcos. Se mantienen las ventanas de evasión y la trayectoria de salida.

Comparadas capturas de Defense antes y después a los 12, 30, 47 y 65 cuadros, a 60 Hz simulados. La pasada completó con 100 de vida. Verificar en celular físico si se distinguen alertas posteriores durante una salva múltiple.

## Skybreak · Efectos de combate · 14 de diciembre de 2026

En Practice → Combat probar Nova, EMP y Warp por separado con CORE lleno. En Defense comparar una evasión en la ventana roja con un impacto recibido. discharge.js agrupa los arcos del Dodge, los frentes de presión, las descargas del EMP y las chispas de impacto en una malla reutilizable. Los misiles tienen cuerpo y escape más visibles sin cambios de daño o colisiones. El golpe de cámara dura 0,34 s y respeta la preferencia de movimiento reducido.

Pasaron build, encounters.test.mjs, skybreak.test.cjs y capital.test.cjs. Se compararon capturas de Chromium a 844 × 390 y el HTML servido localmente coincide con la compilación. Pendiente medir rendimiento en celular físico durante salvas y revisar visibilidad contra el sol.

## Skybreak · Hybrid con 10 misiles · 14 de diciembre de 2026

Hybrid comparte 10 unidades entre Missiles y Anti. Conserva la recarga completa en 4 s, equivalente a 0,4 s por unidad. Jet y Robot siguen con 5 y 6. Se regeneró index.html y se actualizó skybreak.test.cjs para verificar reparto, impactos, recarga y transferencia de carga parcial al transformar. Probar en Practice → Squad si queda suficiente reserva defensiva después de atacar.

## Skybreak · Alerta de proximidad y estela de Warp · 14 de diciembre de 2026

Probar Practice → Defense. La amenaza más cercana sin cobertura marca el ritmo de un pulso sonoro y un arco direccional. El tono sube y el arco se vuelve rojo al entrar en la ventana de cada forma. DODGE aparece junto a los rombos si la acción está disponible. Anti silencia las amenazas cubiertas. Se conserva el tiempo numérico para comparar. En escritorio se inicia con Play y se conserva la activación automática del mando. En celular se puede elegir el gyro.

En Practice → Combat pasar a Jet, alinear rivales y mantener Warp al menos medio segundo. La cámara se abre para mostrar una estela helicoidal que sigue la trayectoria y se disipa en 2,15 s. El barrido de 7,3 m de radio aplica 22 de daño por rival o módulo una sola vez durante el paso y derriba las torres destructibles alcanzadas. La luz residual no causa daño adicional.

Pruebas de cadencia, audio, límites del barrido, colapso de torre, disipación y reinicio en encounters.test.mjs, audio.test.cjs y skybreak.test.cjs. Revisadas capturas de la pasada y de dos amenazas en 844 × 390 y menú de escritorio. Falta probar con altavoces de celular físico y medir si se puede esquivar sin leer el contador antes de retirarlo.

## Skybreak · Escuadrones y Vesper · 14 de diciembre de 2026

En Practice → Squad los cinco rivales se separan, cierran una pinza y cubren al líder o a un compañero dañado. La fase aparece en el HUD. Derribar a Eclipse interrumpe los nuevos ataques del grupo durante 3,6 s. Otra baja da 1,8 s. Los proyectiles que ya salieron siguen en vuelo.

En Practice → Vesper o cada cuarta oleada, romper los dos generadores celestes para exponer el reactor. Los hangares lanzan refuerzos, las torretas alternan ataques y cada propulsor aporta movimiento. En Robot usar Land sobre las franjas para viajar en cubierta. Al caer la nave, el piloto en cubierta despega. En Practice la escolta se retira y se puede repetir el encuentro. En Skybreak los rivales supervivientes siguen peleando.

Pasaron npm test y la prueba ampliada de Vesper. Se compiló el HTML y se revisaron capturas a 844 × 390. La prueba capital.test.cjs recorre ambos entrenamientos y fuerza la cuarta oleada. Comprueba la cobertura del casco central, el aterrizaje, la deriva, los propulsores, el orden de los escudos, la caída, el reinicio y la pérdida de mando. Aplica daño directo a los módulos para aislar las fases.

Pendiente probar en celular físico una partida completa, en especial selección de módulos en vuelo y rendimiento al caer Vesper. El volumen de colisión aproxima la quilla y la cubierta central. Las aletas y las superestructuras son decorativas. Próximo paso sugerido medir cuánto tarda en caer el primer escudo con Jet e Hybrid antes de cambiar resistencias o frecuencia de refuerzos.

## Skybreak · Ataque principal y especial de Robot · 14 de diciembre de 2026

RB/R1 activa Missiles o Rush. A/✕ activa Burn o Gun. X/□ activa Warp, Nova o Grab. La pantalla táctil conserva las ubicaciones y el teclado conserva E, F y H. En los menús se confirma con A/✕.

En Practice → Combat pasar a Robot. Rush marca un solo rival a 110 m como máximo, cuesta 0 CORE, inflige 3 de daño y se recupera en 1,5 s. Se puede encadenar Grab sin esperar esa recuperación. Grab cuesta 24% y empieza a 42 m o menos. Un toque hace un lanzamiento hacia abajo. Mantener sin mover el stick durante medio segundo desde el contacto elige un segundo rival entre los visibles al iniciar el agarre. Mover el stick o arrastrar anula la asistencia y deja apuntar manualmente. La guía calcula el mismo recorrido asistido que el lanzamiento.

Se comprobaron los botones con mando simulado, diagramas y controles táctiles, dos embestidas con RB y CORE vacío contra un Reaper, el impacto único y la combinación con Grab en Chromium. Queda probar con mando físico si la duración de la recuperación permite encadenar demasiadas embestidas contra un mismo rival.

## Skybreak · Selección de destino de Warp · 14 de diciembre de 2026

En Practice → Combat pasar a Jet y mantener Warp. La carga audiovisual empieza al presionar. Soltar antes de 0,5 s cancela sin gastar CORE. Con Auto Focus siguiendo a un rival, tocar a izquierda o derecha sobre la escena, deslizar desde Warp o mover un stick lateralmente cambia de objetivo. Al soltar, el Jet toma el rumbo hacia la posición elegida en ese instante. Sin objetivo automático se conserva la dirección manual.

Pasaron npm run build, skybreak.test.cjs y display.test.cjs. Se verificaron el inicio inmediato, la cancelación, el segundo toque, ambos sentidos del stick y el rumbo de salida en Chromium. Queda evaluar en pantalla táctil y mando físicos el umbral del gesto al alternar objetivos.

## Skybreak · Carga y salida de Warp · 14 de diciembre de 2026

En Practice → Flight mantener Warp unos 2,5 s y soltar. A los 0,5 s entra el zoom. Durante dos segundos aumenta la vibración con el reloj real mientras la simulación baja hasta el 11%. Las toberas ganan brillo, cae el tono del motor y crece una segunda capa grave. Al salir, el pase de cámara estira la ciudad según profundidad. Con movimiento reducido se omiten el zoom, el temblor y la distorsión de Warp.

Pasaron npm run build, skybreak.test.cjs y audio.test.cjs. Se revisaron capturas de crucero, carga y salida en Chromium y niveles del audio offline. Falta probar fluidez y mezcla en teléfono real, especialmente durante la salida sobre edificios.

## Skybreak · CORE, cámaras y habilidades · 14 de diciembre de 2026

Auto Focus arranca activo. Mientras sigue a un rival, el gyro deja de pilotear y el stick sigue disponible. Al salir del foco se toma la posición actual del teléfono como neutra. Las cámaras interpolan entre Jet lejos, Hybrid intermedia y Robot cerca. Se quitaron los controles de salto y Punch. Robot conserva el arma a cualquier distancia. El mando usa izquierda y derecha para forma, arriba para aterrizar o despegar, abajo para el próximo objetivo, LB para Anti, Y para EMP, RB para Burn o Gun y A para Warp, Nova o Grab.

En `forms.js` se define un solo CORE. Arranca en 50% en partida y 100% en Practice. Recarga en 90 s y suma dos puntos por baja o Dodge exitoso. El costo inicial de Burn es 10 por segundo, Grab 12, Rush 24, EMP 75 y Warp o Nova 100. La munición compartida sigue aparte. `abilities.js` gestiona el tiempo y los impactos, `coreFX.js` genera los efectos. Se retocaron las salidas de los misiles, el escape, la apertura de las toberas y el audio de las salvas.

Para probar, entrar en Flight y mantener Warp medio segundo como mínimo antes de soltar. En Combat alejarse más de 100 m para comparar Nova con y sin daño propio. En Defense activar EMP después de que el primer misil haya salido. Reiniciar la práctica devuelve el CORE completo.

Pasaron npm run build y npm test, incluido el HTML compilado. Se verificaron el render de audio offline, el cierre de locks, los costos, el radio de Nova, el umbral de Warp, el gyro simulado y los dos juegos de botones táctiles. Se revisaron capturas de Chromium. En teléfono y mando físicos queda medir el costo de los efectos, probar la mezcla con los parlantes del teléfono y comparar la frecuencia real de uso de las habilidades en varias oleadas antes de cambiar el balance.

## Skybreak · Transformaciones y Rush · 14 de diciembre de 2026

Los dos botones táctiles muestran las formas disponibles. La cruceta cambia de forma con izquierda y derecha, y de objetivo con abajo. El teclado permite elegir con 1, 2 y 3. Los valores de prueba están en `forms.js`. Jet prioriza velocidad y Dodge con 5 cargas. Hybrid tiene 20 y gira más lento en vuelo con empuje. Robot tiene 6 defensivas y comparte su resistencia entre golpes, Grab y Rush. Cambiar conserva el porcentaje de carga y la recuperación de resistencia.

Para reproducir, entrar en Practice → Combat y tocar Robot. Un toque de Rush arroja al primer rival hacia abajo. Mantener hasta ver 1 GRAB y 2 THROW y soltar para lanzar al primero contra el segundo. El alcance es de 110 m y los obstáculos pueden cortar el lanzamiento.

Se verificaron el build, las ventanas de Dodge al límite de cada forma, el hover, el gyro simulado, la conversión de carga, la resistencia, los controles y ambos lanzamientos en Chromium. Falta comparar en teléfono y mando físicos varias rondas de Defense y Squad. Revisar si conviene quedarse en Jet aun con cinco cargas y si se entiende el tiempo de recuperación de Rush.

## Skybreak · Estela animada del Jet · 14 de diciembre de 2026

Las toberas reales y las puntas articuladas de las alas alimentan la estela. Las botas solo emiten cuando el cuerpo está visible. Cada trayectoria conserva posiciones en el mundo y genera secciones circulares con turbulencia y caída de brillo por edad. El chorro responde al empuje y la condensación al giro. Se usa el tiempo de simulación para acompañar la evasión. Reiniciar o detenerse limpia las posiciones anteriores.

Pasaron npm run build y skybreak.test.cjs con comprobaciones de ambas toberas, longitud y reinicio a pasos de 30, 60 y 120 Hz. Se compararon vistas a 175 km/h, en giro y a máxima velocidad, se capturaron 54 fotogramas con cámara de prueba y se verificó el HTML local. Pendiente medir rendimiento sostenido en Safari físico durante giros y salvas.

## Skybreak · Lectura del misil y cámara de evasión · 14 de diciembre de 2026

Practice → Defense conserva tres segundos de aviso. Anti se puede reservar desde el lock inicial. El misil sale al segundo, acelera durante dos segundos y admite Dodge en los últimos 1,5 s. El rombo pasa de ámbar punteado a sólido durante el vuelo inicial y a rojo al entrar en la ventana de evasión sin cobertura. Los arcos de seguimiento se desvanecen de cerca. Una evasión efectiva reduce la velocidad de simulación al 24 % y la recupera gradualmente durante el último tramo de un segundo de cámara lenta. El encuadre se acerca al protagonista salvo con movimiento reducido.

Pasaron build, encounters.test.mjs, skybreak.test.cjs y combat.test.cjs. Se comprobó la transición de zoom y su recuperación con pasos de 1/60 s y se revisaron capturas de Defense en Chromium. Pendiente probar en teléfono físico el contraste de la estela en distintos fondos y el paso cercano con Jet a fondo.

## Skybreak · Aviso y evasión de misiles · 14 de diciembre de 2026

En Practice → Defense, el aviso de tres segundos comprende dos con rombo ámbar y uno de vuelo visible. La posición de salida se toma del rival al lanzar. Anti durante el aviso reserva munición de inmediato y dispara al salir el misil. Si el rival cae o es agarrado antes de lanzar, el aviso se cancela. La munición reservada sigue la recarga normal. Dodge antes del rojo mantiene el seguimiento. Dentro del último segundo rompe cada lock elegible, aplica una pausa parcial de 240 ms y deja pasar el misil sin explosión. Las amenazas cubiertas muestran cian salvo que ya sea tarde para interceptar.

Pasaron npm run build, encounters.test.mjs, skybreak.test.cjs y combat.test.cjs. Verificados el límite de un segundo, dos amenazas desfasadas, salida sin explosión, cancelación previa, Anti anticipado y tardío y las tres salvas del ejercicio. Se revisaron capturas en Chromium y el HTML local. Falta evaluar en teléfono físico la legibilidad de la estela y el instante de la cámara lenta a velocidad máxima.

## Skybreak · Soltar el joystick con gyro · 14 de diciembre de 2026

En vuelo con empuje, al soltar el stick táctil el gyro toma la orientación actual del dispositivo como neutra y conserva el ángulo de la nariz. Al mover el teléfono, la inclinación se aplica desde ese ángulo. Hover, reinicio y Recenter limpian la referencia de inclinación. Se mantiene el mapeo existente.

Antes del ajuste se reprodujo el rebote en Hybrid. Pasaron npm run build, motion.test.mjs y skybreak.test.cjs con eventos táctiles y sensor simulado en las tres formas, incluida la vuelta al neutro y una prueba sin gyro en Hybrid. Se verificó el HTML servido localmente. Falta repetir en Safari físico la secuencia de pasar de hover a vuelo, tirar del stick hacia abajo y soltarlo sin mover el dispositivo.

## Skybreak · Flota y práctica Squad · 14 de diciembre de 2026

Practice → Squad o `?practice=squad` inicia en Hybrid contra las cinco clases de las oleadas actuales, sin refuerzos. Reaper abre las cuchillas de los hombros y cruza bajo. Wasp bate las alas y trepa. Sentinel frena con los paneles abiertos y retrocede. Manta conserva las pasadas alternadas. Eclipse expande el aro y acelera en la segunda fase. Hay avisos sonoros distintos con las grabaciones ya incluidas, salida desde el brazo, retroceso y escapes que responden a la velocidad. Se conservan los controles, las reservas y el daño base. Los modelos archivados de la campaña quedan fuera de Squad.

El disparo libre detecta secciones móviles por esferas, con desgaste por lado. El disparo fijado sigue al centro del rival. En ambos casos la vida global puede causar desprendimientos. Al 62,5 % de vida se pierde una cubierta y al 25 % un ala. Los impactos directos sobre un lado pueden adelantar ambas etapas. El contacto de cada pieza se retira al desprenderla. El fuselaje, el aro de Eclipse y los fragmentos caen sin provocar daño adicional. Siguen vigentes los límites de cuatro fuselajes y 24 fragmentos. El remate con agarre conserva su tratamiento propio.

Se ejecutaron npm run build y las nueve pruebas. La primera ejecución de check.cjs agotó el tiempo de carga. Se repitió con registro de errores y completó el recorrido táctil. Se repitieron skybreak.test.cjs y audio.test.cjs tras los ajustes. Se verificaron 15 capturas cercanas, el menú Squad, seis segundos de combate, la fase II, contacto de ala, límite de restos, reinicio y niveles de los avisos en audio fuera de línea. El servidor local entregó el HTML generado.

Próximo paso en teléfono físico, comparar el aviso de cada clase desde la cámara de juego y el costo de varias bajas en una salva completa. Escuchar los cinco avisos con el parlante del teléfono y ajustar el balance con la alerta de peligro.

## Skybreak · Manta y daño progresivo · 14 de diciembre de 2026

Las Manta de una formación arrancan por lados y alturas alternados. Al cargar despliegan las alas e iluminan los extremos. Tras disparar cruzan durante 1,26 s y cambian de lado. En combate, seguir una Manta intacta y espaciar tres impactos de 3 puntos para revisar los cambios. Con 5 de 8 pierde una cubierta y humea. Con 2 pierde el ala principal del mismo lado, se inclina y reduce su movilidad. El lado se estima desde la posición del jugador. Las etapas dependen de la vida y las piezas no tienen colisiones individuales.

Pasaron npm run build y las nueve pruebas de npm test. Skybreak verifica formación, aviso, pasada, desprendimientos, baja única, choque y reinicio. Se revisaron cinco capturas en primer plano y se comprobó que el servidor local entrega el index.html generado.

La baja es inmediata. Hasta cuatro fuselajes caen con humo y estallan al chocar o desaparecen a los cuatro segundos. Los restos son visuales. Un enemigo agarrado conserva el remate anterior. Sin cambios de controles. Próximo paso en teléfono físico, verificar que la carga se reconozca a distancia sin HUD y medir el costo de varias caídas durante una salva antes de pasar a Reaper.

## Skybreak · Maniobras y confirmación de impacto · 14 de diciembre de 2026

Jet tiene alerones diferenciales, aerofrenos, timones, flexión amortiguada y escape que responde al empuje. En Jet e Hybrid las compuertas se abren al marcar. Cada salida visual usa el ala correspondiente al momento del disparo. Robot usa los hombros. Los antimisiles muestran destellos celestes y los misiles ámbar. La salida visual converge con el recorrido de colisión en hasta 180 ms. Se conservaron la puntería, el daño y los tiempos. Los impactos a distancia sacuden levemente la cámara, inclinan al rival y muestran una marca breve sobre él. La respuesta nueva respeta la preferencia de movimiento reducido.

Pasó la suite de nueve pruebas durante el desarrollo. Tras ajustar el movimiento diferencial, el despliegue de los misiles y el brillo cercano se repitieron el build y skybreak.test.cjs con verificaciones de alerones, apertura y cierre, despliegue e impacto. Se revisaron 54 cuadros con cámara cercana, cambio de rumbo, frenada, salva y defensa. El servidor local entregó el mismo index.html generado. Próximo paso en teléfono físico, revisar legibilidad desde la cámara de juego y rendimiento de las salvas completas. Comprobar salidas muy cerca de fachadas porque el tramo visual inicial y la colisión siguen recorridos distintos.

## Skybreak · Superficies y ópticas · 14 de diciembre de 2026

La cabina ahora muestra asiento, arnés, laterales y tablero a través del cristal ahumado. Robot y Hybrid comparten un visor curvo con ópticas que acompañan la inclinación, conductos en las articulaciones y ventilación de pecho nueva. Manta combina blindaje de acero con detalles de bronce, cables y una lente central. La chapa de Poly Haven se proyecta en el espacio local de cada pieza para que el desgaste siga el movimiento. Fuente y empaquetado en assets/README.md. Las transferencias y el cristal quedan fuera del mapa de sombras opacas.

Se compararon capturas de Jet, Hybrid, Robot y Manta antes y después desde la misma cámara, con el posprocesado de vuelo. Pasaron las nueve pruebas de npm test durante la revisión. Tras ajustar las sombras de los materiales transparentes se ejecutó npm run build. El HTML final se comprobó con bench.cjs y el servidor local. En el cuadro 13 las llamadas de dibujo pasaron de 214 a 225 y los triángulos de 545.497 a 553.185. El costo del muestreo adicional de texturas en teléfono queda por medir. La forma sigue estilizada. El mecanismo de transformación conserva cambios de escala y falta verificar las uniones desde todos los ángulos. Próximo paso propuesto, comprobar las transiciones con Manta cerca en teléfono y comparar una malla de referencia con geometría interna y oclusión horneada.

## Skybreak · Modelo articulado · 14 de diciembre de 2026

Jet tiene un fuselaje de secciones curvas, cabina de material físico, tomas y tramos de ala articulados. Dos vástagos conectan el lomo con los motores durante el cambio de forma. Hybrid y Robot comparten casco, hombreras móviles, antebrazos vinculados al codo y placas de torso y piernas. Manta lleva aletas dobles, óptica central y nuevas protecciones. Los perfiles, cojinetes y la textura de juntas, relieve y rugosidad se generan en plating.js. No cambian colisiones ni controles.

Revisión visual con cámara de inspección del juego desde dos ángulos por forma y rival. Se corrigió el cruce de las puntas de ala detrás del casco. El resultado sigue siendo estilizado. La transformación todavía usa cambios de escala y falta revisar intersecciones en movimiento y modelar la cabina por dentro. Próxima comparación sugerida en celular con Manta cerca, cambios de forma y veinte estelas. Medir temperatura y tiempo por cuadro antes de extender el detalle al resto de la flota.

Pasaron las nueve pruebas de npm test durante la revisión. Tras los últimos ajustes de hombros y plegado, se regeneró index.html, se inspeccionó Robot y se midió el HTML final con bench.cjs. En el cuadro 13 se pasó de 200 a 214 llamadas de dibujo y de 521.541 a 545.497 triángulos. SwiftShader compartió recursos con las pruebas, por lo que el tiempo no es representativo del teléfono.

## Skybreak · Arte y sonido de combate · 14 de diciembre de 2026

Se mantuvieron escenario, controles, daño y tiempos de juego. Jet tiene turbinas animadas por velocidad y alerones con respuesta a inclinación y giro. Hybrid y Robot comparten blindaje segmentado nuevo. Manta, Wasp y Sentinel mueven las alas durante la carga. Los dos bandos comparten el nuevo modelo visual de proyectil. Las explosiones grandes usan varias capas con profundidad dentro del límite de 64 instancias.

La primera mezcla recibió una devolución de sonido a lata. La segunda usa muestras PCM de 16 bits para marcas, alertas, salvas, defensa y ráfagas. Cuatro variantes de marca y de ráfaga, cierre al llegar a veinte, lanzamientos agrupados por cantidad y separación estéreo. Se redujo la repetición de impactos metálicos. Créditos e instrucciones en assets/README.md. El banco anterior sigue para otros efectos. El motor y el viento se generan en estéreo.

Pasaron npm run build y las nueve pruebas de npm test. Se repitió audio.test.cjs tras el último ajuste de ecualización. Validación visual con capturas de las tres formas, Manta y una explosión. En el cuadro 13 de bench.cjs, de 188 a 200 llamadas de dibujo y de 514.653 a 521.541 triángulos. SwiftShader varió mucho incluso sin cambios. En cuadros alternados las medianas estuvieron a menos de 3 % entre sí. No inferir rendimiento en teléfono de estas mediciones. Audio offline a 32 y 44,1 kHz. La secuencia de veinte marcas con ráfaga, salva, alerta, defensa e impactos llegó a 0,82 de pico y quedó en silencio tras pausar. Falta escucha humana en equipo físico.

Siguiente paso según el plan vigente de docs/PLAN-AAA.md. Revisar los efectos aislados y en combate en el teléfono. Producir un modelo articulado común de alta fidelidad para las tres formas y una Manta de referencia. Las mallas actuales siguen siendo procedurales y durante la transformación todavía se escalan piezas para plegarlas. Medir estabilidad térmica y tiempo por cuadro en el equipo objetivo.

## Skybreak · 14 de diciembre de 2026

Skybreak es el único juego principal. Practice usa exclusivamente el personaje y los controles de Skybreak. Flight arranca en Jet sin enemigos. Combat arranca en Hybrid con tres blancos móviles que no disparan. Defense arranca en Hybrid con ataques de una, dos y tres amenazas. Las rutas son `?practice=flight`, `?practice=combat` y `?practice=defense`. Se retiraron la campaña, el mapa, el hangar, la progresión y los modos anteriores. Los enlaces antiguos abren Skybreak. No se borra el almacenamiento histórico del navegador.

Jet mantiene entre 35 y 270 km/h y marca más rápido. A 205 km/h puede cortar la persecución. Hybrid llega a 160, se mueve en hover a 14 m/s y recupera el esquive en 0,85 s. Robot llega a 90 y a corta distancia cambia Gun por Punch. En vuelo permite agarrar con Grab, H o A / ✕ y lanzar al soltar. Los tres tienen giro evasivo completo, un cargador compartido de veinte misiles y recarga continua de uno cada 0,2 s. Anti consume una unidad por amenaza y prioriza las más urgentes. Al defenderse durante un marcado se recortan las marcas que exceden el saldo.

Focus busca en un radio de 1.200 m en cualquier dirección. Conserva el seguimiento aunque haya obstáculos. Si el rival muere o sale del radio pasa a otro. En vuelo con empuje las tres formas invierten el eje vertical del joystick táctil. Al soltar mantienen la inclinación y el rumbo. En hover se camina en el aire a altura constante, con avance, retroceso y giro como a pie. Missiles reparte las marcas incluso con foco automático. Para concentrarlas, tocar un enemigo directamente. Los anillos animados indican la cantidad asignada. Con blancos visibles y el cargador lleno se adquieren veinte marcas en menos de tres segundos. Una salva múltiple sobre un blanco mantiene el seguimiento incluso durante su esquive. Los edificios siguen bloqueando la trayectoria.

La cámara de Jet se alejó un 22 %. Los rombos sobre el piloto pasan de ámbar a rojo al lanzamiento, a celeste durante la intercepción y parpadean si hace falta esquivar. Cada control táctil conserva su propio dedo. Probar el gesto de mantener el stick al soltar Missiles en Safari y Chrome móviles.

La zona de vuelo triplica cada dimensión horizontal. La bahía incorpora distritos de geometría simplificada con colisiones. El aterrizaje sigue limitado a la ciudad central. Próximo paso en celular y mando físicos, evaluar la transición automática entre Gun y Punch, el tiempo entre ataques y el costo gráfico de los distritos.

Sin marcas, soltar Missiles dispara uno hacia la mira. El recorrido puede cruzar un enemigo o impactar una fachada. Gun hace 1/6 de punto por impacto. El audio de ráfaga, marcas y alerta de lock se sintetiza en turbine.js.
Pasaron el build y las nueve pruebas, incluido el HTML compilado. Se comprobaron el mínimo de 35 km/h, hover a altura constante, disparo sin lock contra un blanco, seis impactos por punto y niveles de audio. En la bahía con SwiftShader se acotó el intervalo del reloj de prueba para verificar los encastres porque el juego descarta interrupciones superiores a 250 ms. Falta escuchar el resultado en teléfono físico y evaluar la sensibilidad del vuelo.

Tilt inicia el vuelo directamente y centra el gyro con la primera lectura. Recenter ajusta el centro durante el vuelo. Tilt settings permite configurar los ejes y la sensibilidad. Pasaron `npm run build` y las nueve pruebas de `npm test`, incluido el HTML compilado. Se verificó el gyro simulado, el foco a 960 m detrás del jugador, la inversión táctil en las dos formas y la recarga de 0 a 20 en 4 s.

Se verificaron el build, movimiento, Skybreak, combate, agarre, controles, pantalla y audio. Defense sincroniza cada tanda. Falta probar los tres entrenamientos en teléfono físico.

Se retiraron la selección de trajes, Nova y la ruta anterior de combate. Las pruebas de agarre usan el Robot de Skybreak. Validar en teléfono el cambio de modo con el stick inclinado y el gasto simultáneo de munición al lanzar antimisiles durante un marcado.

## Historial anterior

**Corte del 13 de diciembre de 2026.** La base de desarrollo es [main](https://github.com/PabloZaiden/vertex/tree/main). El último cambio de jugabilidad de este corte es [e39f0af](https://github.com/PabloZaiden/vertex/commit/e39f0af). La integración conserva los nueve commits que estaban en `feature/blackout-grapple`. Si hay commits posteriores, revisar su efecto antes de usar este diagnóstico.

**Cambio de presentación posterior:** se agregó el icono original de Vertex como `logo.svg`, favicon y recurso de inicio para iPhone; `shell.html` enlaza los tres y `index.html` se recompiló. `npm ci` y `npm run build` pasaron. Falta comprobar la apariencia en pestañas y en la pantalla de inicio de un iPhone real. Los controles y la próxima prueba de cámara descritos abajo siguen pendientes.

Se actualizaron las referencias al repositorio y a GitHub Pages tras el cambio de nombre a `vertex`. Ambos destinos respondieron con HTTP 200. Se conserva la clave histórica del récord para mantener las partidas existentes.

[Arrancar el entorno](DEVELOPMENT.md) · [Jugar](https://pablozaiden.github.io/vertex/) · [Controles](../README.md) · [Plan de largo plazo](PLAN-AAA.md)

**Joystick en vuelo con gyro.** Se eliminó la condición que ocultaba el joystick al acelerar. En Chromium, la prueba de dos dedos a 160 km/h falló antes del cambio y pasó después con el sensor simulado en dirección opuesta. Pasaron el build y las ocho pruebas, incluida la del HTML compilado al repetirla con las fuentes instaladas. Falta comprobar en teléfono real la transición al soltar el joystick con el celular inclinado.

**Ajuste táctil posterior.** En vuelo, a mitad de recorrido la entrada pasó del 50 % al 32,5 % del máximo y en el borde conserva el 100 %. Pasaron npm run build y npm test, con pruebas de altura y sensibilidad con y sin foco. Evaluar en celular las correcciones pequeñas a 160 km/h.

**Menú de inicio y pausa.** Full Game agrupa Campaign, Free Roam y Survival. Practice agrupa Movement, Target Focus y Air Grab. Al cambiar de modo se reinicia la partida activa y se conserva el progreso guardado. En la misma sesión vuelve a la última elección de cada sección. Se mantienen los enlaces directos y en HTTP se sincroniza el parámetro `practice` sin recargar.

Se verificaron el build, la navegación del HTML compilado en Chromium, la interfaz móvil y el cambio de práctica con un capítulo guardado. La prueba de combate falló en el giro con sensor simulado mientras corría otro Chromium y pasó al repetirla sola. Falta validar la navegación en un celular real.

## Pruebas previas de movimiento

**Hover y mando.** En hover el avance sigue la orientación de la cámara, incluida la altura. Retroceso y laterales usan la misma referencia. En vuelo con mando, soltar el derecho conserva la mirada y soltar el izquierdo conserva el rumbo y la inclinación. El arrastre táctil mantiene el retorno anterior. Pasaron build, movement.test.cjs y combat.test.cjs con mando simulado. Probar en mando real con y sin foco.

**Giro y marcha.** Sin empuje, la inclinación y el stick mantienen el giro del vuelo. En hover la amplitud regula el avance hasta 7 m/s y se conserva la inclinación vertical del vuelo. A pie se puede avanzar, doblar o retroceder. El arrastre sigue siendo mirada libre. Se afinaron las placas del traje, se articularon las botas y se resolvió el apoyo con cinemática inversa de dos segmentos. Pasaron `npm run build`, las nueve pruebas de `npm test` y una segunda ejecución de `movement.test.cjs` con medición de ambas suelas tras ajustar la fase de zancada. Se revisaron capturas de perfil y de espalda. Próxima prueba en celular real con y sin gyro, prestando atención al giro lento y la frenada al volver al neutro.

**Vuelo, calle y despegue.** El usuario dio por bastante buena la dirección en vuelo y priorizó la escala y el movimiento a pie. En esta rama el traje pasó de unos 3,36 a 1,88 m frente a autos de 4,42 m de largo y 1,40 m de alto. La escala también afecta la cámara, los apoyos, los contactos del agarre, los objetivos de calle y azotea y la altura de los impactos. Las casetas de techo forman parte de la colisión. Se conservan los botones.

Abrir `?practice=movement` en el servidor local. Empezar a 17 m, aterrizar en la avenida, doblar la cámara 90°, caminar y correr hacia adelante, soltar, saltar y acelerar en carrera. Repetir con Launch para entrar en hover y con Abort en descenso. El giro del stick izquierdo cambia el rumbo en los tres estados. La cámara y el foco no dirigen la marcha. En vuelo la cámara sigue siendo independiente.

Pasaron `npm run build` y las nueve pruebas de `npm test`. Tras el último ajuste de visibilidad del Hound se recompiló y se repitió `node campaign.test.cjs`. Se revisaron las capturas del aterrizaje, carrera junto a autos y azotea en Chromium a 844 × 390.

La prueba nueva `node movement.test.cjs` verifica la secuencia en Chromium y guarda capturas de calle, carrera y azotea. Queda probar en teléfono y mando reales el frenado ante autos, el giro corto y el empalme de carrera a vuelo. La marcha resuelve las rodillas y los tobillos sobre el plano del piloto. Falta resolver desniveles distintos bajo cada pie. Los autos usan volúmenes simples y parte del mobiliario sigue siendo visual. Antes de retomar el combate, comparar esos puntos con el mismo recorrido.

**Otra prueba pendiente en hardware real.** El usuario probó un mando y detectó que el stick derecho también cambiaba el rumbo y heredaba la inversión del vuelo. Se corrigió en `e39f0af`. La simulación cubre la separación. Falta el veredicto del jugador sobre esa versión en mando y teléfono. Si la sesión arranca sin hardware, se puede reproducir la secuencia en Chromium, revisar la cámara y preparar una comparación. Registrar por separado qué se simuló y qué se probó físicamente.

### Decisiones que ya tomó el usuario

| Situación | Comportamiento esperado |
| --- | --- |
| Vuelo libre | En mando, stick izquierdo para dirigir el traje. Tirar hacia abajo sube, empujar hacia arriba baja. El usuario eligió esa inversión por defecto en vuelo libre y con foco. Los dos ajustes siguen disponibles en pausa. |
| Cámara libre | Stick derecho o arrastre sobre una zona libre. Arriba mira arriba. Mirar a un costado debe dejar intacta la trayectoria, incluso disparando. En vuelo con arrastre táctil la implementación espera 1,15 s desde que se suelta la cámara y vuelve suavemente detrás del traje. En reposo mantiene la vista. Al desplazarse en hover o a pie vuelve como en vuelo. El tiempo de retorno es un ajuste a evaluar. |
| Celular | En vuelo el joystick táctil sigue visible con gyro. Arriba sube y abajo baja, con o sin foco. La respuesta es progresiva en ambos ejes. Al tocarlo toma el control del traje y al soltarlo vuelve el gyro. Arrastrar en una zona libre mueve la cámara. La inversión y sensibilidad del gyro se calibran aparte. Al flotar y a pie el joystick sirve para desplazamiento fino, incluso con gyro. |
| Focus / R3 / T | Cámara sobre el rival, sin dirigir el vuelo hacia él. Mantener durante esquiva y giro de 180°. Cambiar de blanco con la cruceta horizontal o tocando otro rival. Reasignar al morir, a más de 245 m o tras 1,1 s sin línea de visión. Con Free se vuelve detrás del piloto. La flecha cian del radar indica el rumbo del traje. |
| Distribución | Palanca vertical de velocidad persistente de 0 a 270 km/h, Focus, joystick, esquiva, giro, salto y aterrizaje a la izquierda. Acciones de combate y escaneo a la derecha. B / ○ esquiva, LB / L1 aterriza o despega. B vuelve atrás en los menús. |
| Mando | Al detectar actividad de un gamepad con mapeo estándar, ocultar controles táctiles y conservar radar y datos de combate. Al tocar la pantalla o desconectar, restaurarlos. Abrir **Controller** en inicio o pausa para ver el diagrama de Xbox o PlayStation con entradas en vivo. |

Esta decisión sobre cámara reemplaza la indicación anterior de dirigir al personaje con el arrastre. El gesto capturado por **Grab** sigue apuntando el lanzamiento. El disparo puede usar el blanco fijado aunque el traje viaje en otra dirección.

### Prueba manual de la próxima sesión

Usar una ventana nueva o un perfil de prueba si se necesita reproducir los valores por defecto. El navegador recuerda las preferencias. En una versión local, usar las mismas rutas con el origen del servidor local.

1. **[Tres blancos](https://pablozaiden.github.io/vertex/?practice=focus).** Sin foco, llevar la velocidad a unos 160 km/h. Mantener el stick del mando atrás y a la izquierda (en táctil, arriba y a la izquierda) mientras se mira abajo y a la derecha. Comprobar que se gana altura y que la flecha del radar y la trayectoria siguen al traje. Soltar solo el derecho. Observar si el retorno de cámara interfiere con apuntar o produce un salto.
2. **Con foco.** Fijar un rival lateral, acelerar, disparar, esquivar en curva y girar 180°. Verificar que el enemigo siga encuadrado, que el traje pueda alejarse y que al soltar el foco conserve el rumbo. Repetir al matar un rival y al pasar tras una torre. Los tres blancos de práctica no atacan. Para amenazas reales usar Survival.
3. **Móvil.** Repetir primero con dos dedos y después con inclinación y arrastre. Probar cámara del teléfono a ambos lados, recalibrar después de rotar y comprobar la alternativa sin permisos. Con mando, cambiar a táctil y desconectar durante un agarre. Verificar que no quede un ataque pulsado.
4. **[Agarre aéreo](https://pablozaiden.github.io/vertex/?practice=grip).** Un Reaper a corta distancia. Tocar Grab para un golpe hacia abajo. Mantener para sujetar, orientar, soltar contra una fachada y repetir cancelando con Dodge. En mando usar Y / △ y cualquiera de los sticks. Revisar manos, encuadre, trayectoria prevista, contacto y duración del sonido. En combate normal probar también el choque con otro enemigo.
5. **Sesión normal.** Arrancar en frío, acelerar por primera vez, frenar a hover, aterrizar en calle y azotea, caminar, combatir y volver a despegar. Repetir en caliente. Comparar respuesta, tirones, legibilidad, sonido y temperatura con el mismo recorrido y dispositivo.

Para cada hallazgo anotar commit, dispositivo, SO, navegador, mando u orientación, valores de inversión, ruta, maniobra, esperado, observado y frecuencia. Adjuntar video continuo o capturas comparables cuando sea posible. Conservar el punto de partida antes de cambiar algo.

## Qué funciona y qué evidencia tenemos

**Comprobación de la base anterior.** En un clon limpio de `e39f0af` sobre Ubuntu 24.04 x86-64, con Node 24.24.0 y npm 11.21.3, pasaron `npm ci`, `npm run build` y los ocho programas de `npm test`. El HTML recompilado coincidió byte por byte con el versionado. Esta integración agrega documentación, selección de Node y un comando de servidor. Mantiene el mismo juego.

| Área | Estado jugable y evidencia |
| --- | --- |
| Modos | Campaign, Free Roam y Survival. Seis distritos de North Bay. La campaña tiene 27 etapas. La prueba recorre la campaña con navegación y daño determinista en parte del recorrido. Comprueba progreso y recompensas. La dificultad y la diversión requieren partidas humanas. |
| Mundo y progresión | Mapa, navegación asistida, contratos, patrullas, escoltas, persecuciones, rescates, jefes, equipamiento, XP y créditos. Las mejoras se comparten entre campaña y modo libre. Supervivencia conserva su récord aparte. Hay tráfico y edificios que reciben daño y pueden colapsar. |
| Combate | Misiles con salvas, golpes encadenados, ruptura de guardia, contraataque, esquiva, Nova, agarre y lanzamiento. Avisos direccionales y radar. Pruebas de oleadas, separación de enemigos, daño, cámara y agarre. El usuario valoró la mecánica de agarre. |
| Controles | El último conjunto de pruebas cubre dos sticks, joystick más arrastre, entrada de inclinación simulada, giro, aceleración sostenida, cámara fijada, cambio de blanco, desbloqueo y desconexión. Los tests inyectan datos de mando y sensores en Chromium. |
| Audio e imagen | Banco de audio local, motor continuo, capas de impactos y colas distintas por material. Pruebas de señal, pausa y saturación. Ciudad y armadura generadas con código, texturas locales, precarga de materiales. Hay medidas de render disponibles en el benchmark. |

### Deudas y límites conocidos

- El usuario percibió los sonidos como artificiales y demasiado cortos incluso tras una primera mejora. Después se alargaron las colas. Falta evaluación auditiva del resultado final, con parlantes de móvil y auriculares, especialmente durante golpes seguidos y vuelo.
- La sensación de peso, el combate a pie y la transición entre vuelo, hover, suelo y agarre siguen siendo prioridades. Evitar que el traje se sienta como un avión. Comprobar que el control fino en tierra sea intuitivo cuando la cámara mira a un lado.
- El aspecto actual sigue lejos de la referencia solicitada. Revisar silueta y articulación del traje, enemigos diferenciables, contacto de las animaciones, fachadas a nivel de calle, autos, iluminación, destrucción y reflejos. Los reflejos de pantalla pierden lo que sale del encuadre.
- El Blackout jugable actual empieza con una nave Kite, un bloqueo callejero, una incursión, una persecución y Warden. La misión del viaducto, el tren y las consecuencias persistentes que describe el plan siguen pendientes. Hay una prueba aislada de redirección del impulso con un enemigo.
- Quedan por medir el primer acelerón en dispositivo, la estabilidad sostenida y el costo térmico. Los tests de escritorio no certifican FPS, latencia de Bluetooth, permisos de Safari, pantalla completa ni calidad percibida. Los perfiles son locales a cada origen. Una instalación nueva no recupera la partida del equipo anterior automáticamente.

## Hacia dónde va el juego

Vertex es un RPG de acción de superhéroe en tercera persona, con armadura propia, ciudad densa inspirada en Nueva York, exteriores jugables y combate vertical. La prioridad es el navegador móvil. Mantener campaña y exploración libre con objetivos que impliquen actuar, defender, rescatar o perseguir. Evitar misiones pasivas de esperar en un marcador y una dificultad punitiva. La velocidad máxima debe permitir romper contacto. Los rivales deben existir a distancia, atacar, maniobrar y dar margen para reaccionar.

La ambición visual es cercana al fotorrealismo. El usuario compartió [este tráiler](https://youtu.be/deRSjAu9Ouw) como referencia de movimiento y puesta en escena. Mencionó Spider-Man 2 de PS5 para nivel visual, y Arkham y Spider-Man para ritmo de combate. Mantener identidad propia y recursos gratuitos o creados para Vertex. Priorizar cambios perceptibles en una secuencia jugable completa. El presupuesto de producción del plan es exploratorio. No hay compras ni migración de motor acordadas.

### Orden sugerido tras probar los controles

1. Cerrar el problema de mayor impacto reproducible de la prueba de cámara o agarre. Añadir una regresión que falle antes de corregirlo y comparar la misma maniobra después.
2. Registrar una toma base de vuelo, frenada, aterrizaje, agarre, golpe y despegue. Usarla para revisar peso, continuidad y mezcla. Medir la misma calle en el mismo equipo. No sacrificar la calidad visual para presentar una mejora de rendimiento.
3. Prototipar el viaducto de Midtown en geometría simple, con un objeto y dos enemigos. Reutilizar la transferencia de impulso y probar la elección entre salvar el vagón o perseguir al atacante. Terminar una calle de referencia para evaluar calidad y costo antes de extenderla.
4. Seguir las [secciones 03 y 09 del plan](PLAN-AAA.md) para la misión de 8 a 12 minutos. Comparar rescate, persecución y recuperación tras un error en tres partidas sin cortes. Ampliar distritos después de validar la experiencia.

## Historial útil para investigar regresiones

| Commit | Cambio |
| --- | --- |
| `b8e21e7` | Base anterior de Pages y workflow de publicación. |
| `a6103cf` | Reaper articulado, captura aérea, lanzamiento y práctica repetible. |
| `804f3cb`, `76137df` | Audio por material, cámara de foco, R3, reasignación y colas de sonido. |
| `9ea623d`, `571b214` | Independencia del rumbo bajo foco, disposición táctil e inversión del vuelo. |
| `dab13c3`, `b089b1b` | Mando completo, diagrama, Focus junto a la palanca e intercambio de B y LB. |
| `d0a2130`, `e39f0af` | Plan y servidor local. Separación de mirada y vuelo que se está probando. |
