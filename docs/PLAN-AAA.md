# Vertex · Plan de producción y criterios de cierre

**Corte del 1 de enero de 2027** · Versión jugable revisada `e12b0e7` · [Juego publicado](https://pablozaiden.github.io/vertex/) · [Historial de pruebas](HANDOFF.md) · [Cómo reproducirlas](DEVELOPMENT.md)

Skybreak y las cuatro misiones de campaña están implementados y publicados. **Quedan abiertos cuatro frentes.** La próxima tarea es comparar el vuelo rasante bajo el puente de Black Tide con el arte y corregir las diferencias en el juego. El rendimiento en dispositivos físicos queda postergado por decisión del usuario.

## Qué ya se puede jugar

| Escenario | Implementado | Evidencia visual local |
|---|---|---|
| Skybreak | Supervivencia independiente, oleadas, ciudad con tránsito, edificios destruibles, azoteas, parque y práctica de vuelo y combate. | [Seis vistas antes y después](skybreak/index.html) |
| Black Tide | Patrulla del puente, carguero móvil, dos depósitos, contraataque y Vesper con relés y núcleo vulnerable. | [Bahía, puente, puerto y ciudad](tide/index.html) |
| Whiteout | Tres antenas, barridos con umbral de 55 m, refuerzos y ataque a Boreal durante el escaneo. | [Fiordo, antena, grúa y muelle](whiteout/index.html) |
| Redline | Cuatro circuitos de refrigeración, sabotaje de tuberías como ruta alternativa y combate con Cinder. | [Caldera, torres y conductos](redline/index.html) |
| Aftershock | Parque eólico, tres subestaciones, dos escoltas Echo y combate final contra Warden. | [Estrecho, cubierta y turbinas](meridian/index.html) |

### Sistemas compartidos implementados

- **Piloto y combate.** Kestrel articulado con transformación reversible entre Jet, Hybrid y Robot. Armas, fijación de blancos, Warp, agarre, lanzamiento, esquiva y Overdrive contra hasta ocho rivales móviles. Manta, Reaper, Wasp, Sentinel y Eclipse tienen modelos orgánicos y poses de ataque. Hay visores del [piloto](http://localhost:8080/?inspect=1) y la [flota](http://localhost:8080/?inspect=fleet).
- **Controles.** Táctil, gyro, mando y teclado. Tres distancias de cámara, mirada independiente del rumbo e inversión vertical unificada. Protección contra doble toque y recuperación del joystick ante interrupciones.
- **Campaña.** Selección de misión, vuelo libre, introducciones salteables, objetivos, puntos de control, reintentos, dificultades, modificadores Iron y Blitz, rangos, récords y avance a la siguiente operación. [Reglas y controles](../README.md).
- **Imagen y sonido.** Materiales con desgaste, reflejos, espuma, luces, humo, estelas y derrumbes. Música adaptativa, mezcla espacial, alerta de misil única que acelera y sube de tono, subtítulos y 14 líneas de ATLAS. [Fuentes y licencias](../assets/README.md).
- **Motor.** WebGPU con Balanced por defecto, Lite para equipos limitados, opciones Native y Ultra, precarga de geometría y pipelines, caché de terreno, paquetes con reintentos, preferencias persistentes y exportación de diagnóstico.

## Pendientes por prioridad

Marcar una casilla cuando exista evidencia y enlazarla en [Continuidad](HANDOFF.md). Una implementación puede estar publicada y seguir pendiente de aceptación visual, jugable o en hardware.

### 1. Calidad visual · abierto, prioridad actual

Todos los entornos deben igualar o superar el arte durante el juego. Comparar encuadres equivalentes, primeros planos, vuelo bajo y movimiento con el personaje y el HUD. Conservar el antes y el después. Corregir silueta, escala, materiales, iluminación, atmósfera y detalle que desaparezca o titile al desplazarse.

- [ ] **Black Tide.** Contrastar las [seis referencias de Breakwater](breakwater/README.md). Grabar el cruce bajo el puente, el ataque a los depósitos, un agarre de Robot y Vesper. Revisar agua, acantilados, puerto y torres desde cerca.
- [ ] **Whiteout.** Comparar la escala de la antena, el hielo fracturado, la nieve en las laderas y el contacto del agua con los pilotes en la pasada del muelle.
- [ ] **Redline.** Revisar densidad industrial, calor de los hornos, vapor y profundidad de la caldera al recorrer los conductos y destruirlos.
- [ ] **Aftershock.** Comparar la luz rasante y el oleaje, pasar junto a las aspas y revisar el cableado, el desgaste y la escala de la cubierta durante el ataque.
- [ ] **Skybreak.** Revisar desde la calle hasta las azoteas la variedad de fachadas, tránsito, vegetación y cambios de detalle. El comparador de esta ciudad usa la versión anterior como referencia de regresión.
- [ ] **Personajes y efectos.** Revisar las transformaciones en cámara lenta desde cuatro ángulos, articulaciones e intersecciones. Reconocer cada rival y su anticipación sin HUD. Distinguir daño por pieza, impacto e intercepción a través del humo y mantener al blanco visible durante derrumbes.

### 2. Audio · faltan voces y escucha final

- [ ] Grabar e integrar la orden del carguero de Black Tide y las intervenciones de Aftershock. Hoy solo tienen subtítulos. El intento de generación anterior quedó bloqueado. Igualar voz, volumen y tratamiento de radio, actualizar el banco y su índice y documentar la procedencia.
- [ ] Comprobar sincronía al saltar la introducción y al reintentar. Mantener subtítulos con Voice apagado. Comparar turbinas, mecanismos, impactos y diálogo en auriculares y mono. Verificar que una salva múltiple conserve una sola alarma y que el sonido se recupere tras una pausa o caída de rendimiento.

### 3. Jugabilidad · falta validación de partidas reales

- [ ] Completar las cuatro misiones desde el inicio en Standard con controles normales y sin daño inyectado. Registrar duración, muertes, objetivos confusos, tácticas y uso de cada forma. Comprobar las rutas alternativas y el paso entre misiones.
- [ ] Repetir desde los puntos de control y comprobar restauración, puntaje, rangos y desbloqueos. Contrastar Cadet, Ace, Iron y Blitz. En Skybreak revisar la dificultad de las oleadas y la utilidad de las tres formas.
- [ ] Ajustar ritmo y dificultad según esos resultados y repetir los encuentros afectados. Cerrar cuando los objetivos se entiendan, los ataques se puedan anticipar y las partidas terminen sin bloqueos.

### 4. Estabilidad en dispositivos · postergado

- [ ] En Safari de iPhone y iPad comprobar doble toque en menú y partida, joystick con dos dedos, pérdida de captura, rotación, pausa y regreso desde otra app. Probar disparo simultáneo, gyro e inversión del eje Y.
- [ ] Medir al menos diez minutos por equipo con el perfil predeterminado. Incluir Balanced en iPhone y Lite en el iPad de menor memoria. Probar arranque frío y con caché, espera inmóvil, vuelta hacia la bahía, torres, transformaciones, salvas y derrumbes.
- [ ] Guardar registros antes y después. Objetivo de 60 FPS sostenidos, sin pérdida del dispositivo, degradación progresiva, cortes de audio ni cargas tardías. Revisar tiempos de cuadro y picos, memoria residente, nuevas asignaciones de GPU y temperatura. Medir tiempos y distancias en segundos y metros.

## Qué se verificó y hasta dónde

| Evidencia registrada en la última entrega jugable | Alcance |
|---|---|
| Compilación, pruebas de preparación WebGPU, pantalla y joystick | Chromium y gestos simulados. Safari físico sigue abierto. |
| Pruebas de Skybreak, balance y campaña | Las cuatro misiones pasaron la simulación con daño inyectado. La dificultad real requiere las partidas del punto 3. |
| 40 muestras WebGPU y 30 vistas de comparadores por HTTP | Cero pipelines, texturas o buffers nuevos en las muestras. La medición cubre esas cámaras. La aceptación artística y la memoria sostenida se revisan por separado. |

## Archivo de la propuesta anterior

Todo lo que sigue es histórico. Las secciones 03, 04 y 09 conservan criterios de diseño y evaluación para consulta. Blackout, el rescate del viaducto, las estimaciones y los hitos de aquella propuesta quedaron descartados. Los cuatro frentes anteriores definen el alcance vigente.

## 01 • Qué tiene que sentir el jugador

**Ser una persona con una fuerza descomunal que puede cambiar el destino de una ciudad.** En diez segundos tiene que poder pasar de volar entre torres a detenerse en el aire, mirar hacia abajo, elegir a quién proteger, caer sobre un atacante, pelear sobre el asfalto y despegar con él. El jugador conserva el control durante la secuencia. La calle recuerda lo ocurrido.

Tres pruebas para cada decisión de producción.

1. **Dominio del cuerpo.** Poder desplazarse en una dirección, mirar en otra y usar una tercera para atacar. La aceleración se ve en el torso, se escucha en el motor y se siente en la cámara. Soltar el control tiene un resultado previsible.
2. **Poder con consecuencias.** Destruir una estructura modifica las rutas del tráfico y del enemigo. Sostenerla cuesta una oportunidad de perseguir al responsable. Ambas opciones deben generar una escena interesante.
3. **Lugar reconocible.** Sin HUD, a ras de la calle y a 200 m de altura, el jugador identifica el barrio por su arquitectura, actividad y sonido.

Se conservan la identidad original de Vertex, la interfaz y voces en inglés, el RPG de acción accesible, los exteriores sin interiores jugables, los tres modos, el celular horizontal y el acceso por URL. El listón de una gran producción se evalúa por movimiento, densidad, dirección artística, respuesta y estabilidad en juego real. Una captura espectacular no aprueba una secuencia mediocre.

## 02 • Diagnóstico y decisiones de plataforma

| Sistema actual | Valor que conservamos | Cambio estructural |
|---|---|---|
| Three.js y WebGPU, HTML con paquete de recursos | Publicación simple, arranque probado, controles | Separar ejecutable, recursos y partidas. Carga por zonas y presupuesto de memoria |
| Armadura y enemigos construidos por piezas en código | Proporciones de referencia, anclajes, ataques | Modelos de producción, rig, clips animados, deformación, materiales y niveles de detalle |
| Ciudad modular, fachadas repetidas, agua y pavimento con reflejos | Cuadrícula, distritos, referencias de navegación | Dirección urbana por manzana, población, transporte, interiores simulados y daños localizados |
| Lógica de combate y presentación acopladas en game.js | Reglas, controles y pruebas existentes | Simulación independiente, estados explícitos, cámara y eventos de presentación |
| Misiones encadenadas, puntos de control, vuelo asistido | Persistencia y estructura de campaña | Encuentros con causas, decisiones, rutas, consecuencias y recuperación |
| Pruebas en Chromium con pasos simulados | Regresiones repetibles | Añadir mediciones en hardware, capturas comparables y partidas humanas completas |

**Decisión propuesta.** Mantener la URL actual como versión estable. Construir la siguiente en una rama y un entorno de prueba separado. Antes de elegir motor definitivo, usar el mismo bloque urbano, héroe y encuentro para comparar dos caminos con datos.

- **Web local.** Three.js modular con WebGPU como requisito. Prioridad si logra el estándar visual acordado con respuesta táctil y estabilidad térmica. Conservar el acceso directo en Safari y Chrome.
- **Alta fidelidad.** Si el techo gráfico es innegociable y la prueba web queda corta, construir una referencia nativa en Unreal Engine con los mismos recursos fuente. Para jugar esa versión desde el navegador habría que evaluar transmisión remota, latencia, sesiones simultáneas, regiones, costos y operación. GitHub Pages podría alojar la entrada web. El render remoto requiere infraestructura aparte.
- **Punto de decisión.** Comparar video sin cortes, tiempo entre toque y respuesta, legibilidad, memoria, temperatura, costo por hora jugada, tiempo de autoría de una manzana y facilidad de despliegue. Acordar plataforma con el dueño antes de migrar, contratar servicios o abandonar compatibilidad. Evitar producir dos juegos completos.

## 03 • Primera entrega que vale la pena jugar

### Blackout • El viaducto de Midtown

Una misión continua de 8 a 12 minutos, seis manzanas exteriores terminadas, una avenida, un viaducto elevado, una plaza, dos azoteas funcionales, un tramo de costa y skyline distante. Una única hora del día, tarde después de una tormenta. Un héroe final, tres familias enemigas y un comandante. Se juega con el mismo sistema de movimiento y daño que usará el mundo abierto.

| Momento orientativo | Acción y decisión del jugador | Evidencia de calidad |
|---|---|---|
| 0–1 min | Salir de una azotea, atravesar vapor, seguir una avenida y frenar junto a un tren | Manos y pies corrigen la inercia. Las ventanas reflejan el cielo. El tren desplaza sonido y aire. No hay tirón al acelerar |
| 1–3 min | Ver desde lejos un ataque al viaducto. Entrar por arriba o por debajo para separar a los atacantes | La amenaza existe antes de entrar al encuentro. Las columnas cortan visión. La cámara pasa bajo el puente sin atravesarlo |
| 3–5 min | Un vagón se desliza. Sostenerlo corrigiendo empuje y dirección o perseguir al atacante que se lleva el núcleo | Rescate físico con margen de error. Si se escapa el atacante, refuerza al jefe. Si cae el vagón, cambia la calle y aparece una oportunidad de evacuación |
| 5–7 min | Pelear a pie entre vehículos detenidos. Elevar a un rival, cambiar de objetivo o despegar con él | Pies firmes, contacto, reacción, peso y continuidad al cambiar de plano. Los civiles salen de la trayectoria |
| 7–10 min | Warden utiliza el viaducto como ancla. Romper sus vínculos desde ángulos distintos o hacer que su pulso los sobrecargue | Su segunda fase cambia el escenario y la distancia del combate. Hay una respuesta válida a pie y otra aérea |
| Salida | Elegir mejora, recorrer la zona dañada, escuchar el resultado en la radio y volver a jugar desde el punto de decisión | Daño, rutas, diálogo y recompensa reflejan la elección. Recargar conserva el resultado sin duplicar premios |

**La mecánica distintiva es redirigir el impulso.** El mismo control contextual sirve para sostener un vagón, atrapar a un enemigo en vuelo o frenar contra una fachada. Mantener agarra, orientar decide la trayectoria, soltar transfiere el impulso. El objetivo se destaca antes de tocar. El juego admite cancelar sin lanzar y ofrece asistencia regulable. Probar primero en geometría gris con un objeto y dos enemigos. Si se siente como mantener un botón sobre una marca, rediseñarla antes de animar.

**Prueba de salida.** Grabar tres partidas completas sin edición, una de rescate, una de persecución y una con errores y recuperación. Comparar con la versión pública en las mismas maniobras. Exigir diferencias perceptibles en silueta, peso, reacción, densidad urbana, voz, daños y libertad de decisión. No multiplicar distritos hasta aprobar esta entrega.

## 04 • Sensación de control, combate y cámara

### Movimiento

- Modelar estados de reposo, caminar, correr, salto, caída, apoyo, hover, vuelo, frenada, agarre, impacto y recuperación. Para cada transición definir entrada, velocidad heredada, orientación, duración, cancelación, colisión, animación, audio y estado de salida.
- En tierra, orientar la pelvis hacia la marcha y el torso hacia el objetivo. Acelerar y parar según inclinación del stick. Resolver pendientes, bordillos, escalones, giros de 180°, bordes de azoteas, esquinas, vehículos y escombros. Plantar los pies con cinemática inversa. Despegar desde carrera conserva el impulso.
- En hover, desplazamiento lateral, retroceso, ascenso y descenso precisos sin levantar ambos pulgares. Prototipar arrastre vertical sobre la zona de altura y alternativa con gesto en stick. Evitar conflictos con apuntado, freno y cambio de blanco.
- En vuelo, conservar palanca vertical persistente, velocidad máxima para romper contacto, giro rápido y evasión que conserva curva, rumbo e inclinación. Añadir frenada vectorial, apoyos breves sobre fachadas, salida rasante y asistencia suave en calles estrechas. El jugador puede desconectarla.
- Conservar gyro calibrado según orientación, multitáctil y control sin sensores. Separar el vuelo con gyro o stick izquierdo de la cámara con arrastre o stick derecho. La inversión vertical del vuelo no afecta la cámara. Probar rotaciones, cambio de mano, pérdida de foco, llamadas, volver del bloqueo y permiso denegado.

### Pelea

- Definir tres estilos viables con un mismo traje. El interceptor convierte velocidad en golpes, el especialista en control separa grupos y protege, el técnico combina ataques a distancia, devoluciones y sobrecarga. Cada estilo debe resolver la misión sin equipo obligatorio.
- Documentar por movimiento preparación, instante de contacto, área barrida, recuperación, coste, ventanas de cancelación y reacción por masa. Encadenar golpe, gancho, elevación, persecución aérea, patada, agarre, lanzamiento y remate contra una superficie. Permitir interrumpir una cadena para salvar a alguien.
- Mantener Rush, Chain, Return, Slam y Nova con señales coherentes. Mostrar la próxima acción antes de que cambie el botón. Una pulsación activa una intención. Evitar que un control mantenido devuelva automáticamente un ataque. Ajustar cola de entrada, asistencia y tiempos con datos reales.
- Convertir Nova en una decisión. Gastar parte de la carga en un impulso defensivo para proteger el entorno o reservarla para una descarga total. Energía obtenida por variedad, defensa y rescate. Evitar recompensar la repetición infinita.
- El mundo participa. Barreras frenan, automóviles se desplazan, paneles se desprenden, aterrizajes mueven agua y polvo, golpes contra muros rompen el revestimiento. Una pared sólida cancela la trayectoria. No compensar problemas de contacto ocultándolos con flashes.
- Construir un laboratorio repetible con blanco inmóvil, blanco lateral, dos rivales en altura, pelea bajo el puente y combate de espalda a una pared. Registrar daño por segundo, tiempo sin control, precisión, acciones ignoradas, blanco equivocado y estrategia dominante.

### Cámara y legibilidad

- Separar intención de apuntado, orientación del cuerpo y encuadre. Definir lentes y amortiguación para caminar, hover, persecución, frenada, combate cercano, agarre, jefe y Nova. Transiciones continuas al cambiar de estado.
- Resolver obstáculos con barrido de volumen, cambio de hombro y recuperación amortiguada. Evitar que un enemigo o poste ocupe toda la pantalla. Mantener visibles manos, víctima y salida de la maniobra. Evitar giros automáticos bruscos después de una baja.
- Vibración proporcional al impacto, impulso breve de cámara, pausa de contacto por clase de golpe y sonido sincronizado. Opciones de movimiento reducido, flashes, vibración y campo visual. Garantizar que se pueda apuntar sin efectos cinematográficos.
- HUD móvil contextual. Acciones ofensivas a izquierda, palanca, evasión y giro a derecha. Radar y alerta con dirección, altura y tiempo. Ocultar información secundaria al entrar en pelea. Evitar superponer marcador, vida y objetivo. Probar manos pequeñas, zurdos, pantallas con recorte, daltonismo, subtítulos y tamaños de letra.

## 05 • Enemigos, mundo y progresión

- Construir IA con percepción por visión y sonido, última posición conocida, búsqueda, retirada, reagrupación y cambio de táctica. Navegación terrestre y aérea conectada. Reservar posiciones alrededor del jugador para evitar amontonamiento. Recalcular al destruir cobertura. A distancia simular intención y ruta, activar detalle al acercarse sin aparecer en cámara.
- Primer trío de producción. Un cazador de azoteas anuncia su salto y puede ser interceptado. Un guardián protege a sus aliados desde una dirección y deja expuesta la espalda. Un saboteador se desplaza entre puntos críticos, huye al ser descubierto y sacrifica defensa para completar su objetivo. Cada uno necesita silueta, locomoción, señal sonora, reacción al daño y dos respuestas válidas.
- Director de combate con presupuesto de presión, turnos de ataques graves, descansos, rescate de situaciones injustas y dificultad regulable. Mantener una sola amenaza dirigida urgente a la vez como punto de partida. Medir tiempo de reacción efectivo incluyendo el tiempo en que la cámara oculta el origen.
- Seis comandantes con problemas diferentes. Warden controla estructuras, Phantom altera percepción, Leviathan coordina escoltas, Goliath modifica calles, Tempest impone cambios de altura y Nemesis responde a hábitos del jugador. Cada fase cambia reglas y poses. Construir primero Warden completo.
- Cada distrito necesita un lenguaje urbano, un conflicto, personajes recurrentes y una actividad propia. Midtown conecta trenes y viaductos, Greenbelt combina rescate y vegetación, Docklands grúas y carga, Old Town calles estrechas, Heights verticalidad y viento, Black Reach infraestructura energética. Abrir atajos y cambiar actividad al restaurarlos.
- Campaña por escenas y consecuencias. Escribir motivación del piloto, antagonista y relación con IRIS. Guion por encuentro, diálogo condicional, interrupciones, reanudación y silencios. Un fracaso parcial debe abrir una variante. Guardar antes de decisiones y ofrecer repetición. Evitar objetivos de permanecer quieto o escanear para llenar tiempo.
- Mundo libre con incidentes enlazados por causas, patrullas persistentes, rescates, rutas secretas y eventos derivados del daño. Survival reutiliza espacios con modificadores, objetivos y elección de mejoras entre oleadas. Mantener separados récords y poder permanente.
- Economía de mejoras con decisiones excluyentes reversibles, pruebas de equipamiento, cambios visuales y reembolso. Simular tres perfiles de gasto y evitar bloqueos por falta de créditos. Migrar partidas existentes con copia de respaldo.

## 06 • Producción audiovisual

| Área | Trabajo concreto | Criterio de aprobación |
|---|---|---|
| Dirección | Biblia visual, escala humana, paleta, referencias con derechos, lentes y pruebas bajo tres luces. Comparar seis encuadres en movimiento | El héroe se reconoce en contraluz y la ciudad conserva profundidad sin niebla excesiva |
| Héroe | Escultura de alta resolución, retopología, UV, mapas de normales y oclusión, metal y pintura multicapa, juntas flexibles, manos articuladas, propulsores, desgaste localizado y varias resoluciones | Primer plano de hombro, espalda, palma y casco sin huecos, placas flotantes ni piezas atravesadas |
| Animación | Esqueleto, controles, captura o animación manual profesional, anticipación, seguimiento, mirada, respiración, dedos, aterrizajes y transiciones aditivas. Corregir contactos en tiempo real | Ver a velocidad normal y a un cuarto de velocidad. Sin deslizamiento, saltos de pose ni puños que atraviesen el objetivo |
| Ciudad | Fachadas con profundidad, vestíbulos simulados, azoteas funcionales, comercios, señalización, cableado, rejillas, climatización, manchas, bordillos, charcos y basura | Recorrer cada calle a pie. Referencias de orientación visibles y repeticiones disimuladas desde altura |
| Vida | Vehículos con suspensión, ruedas, luces, cambios de carril y frenada. Peatones con destinos, grupos, miradas y evacuación. Trenes y actividad portuaria | Frente a un incidente, la gente se aparta y el tráfico busca salida. Al volver hay consecuencias |
| Destrucción | Paneles por zonas, fracturas preparadas, estructura portante simplificada, nube de polvo, escombros reutilizables, colisiones y persistencia por sector | Una abertura cambia visión y ruta. Daños locales preceden al colapso. El jugador nunca queda atrapado al recargar |
| Iluminación | Luz indirecta precalculada, sondas por calle, reflejos locales, sombras cercanas, contacto, exposición adaptativa, antialiasing temporal si resulta estable, corrección de color y brillo selectivo | Pasar del sol al bajo puente sin perder objetivos, estelas fantasma ni parpadeos |
| Efectos | Estelas emitidas desde articulaciones, calor, condensación, chispas por material, humo afectado por viento, ondas sobre agua y reacción de cristales. Límites de partículas y transparencias | La dirección y el momento del golpe se entienden aun sin HUD. Ningún efecto tapa la siguiente amenaza |
| Sonido | Grabaciones originales o licenciadas, capas de motor bajo carga, servo, viento, paso, metal, hormigón, cristal, oclusión, reverberación por zona, música adaptativa y voces dirigidas | Combatir con parlantes de celular y auriculares. Reconocer amenazas con ojos cerrados. Diálogo inteligible durante Nova |

**Flujo de arte obligatorio.** Guardar archivos fuente grandes en almacenamiento de producción con versiones. Registrar autor, licencia y permiso de redistribución antes de llevar derivados al repo público. Exportar a formatos de ejecución, validar escala, pivotes, anclajes, texturas, colisiones y niveles de detalle automáticamente. Para web, evaluar glTF, compresión de mallas y KTX2. Aprobar un recurso de cada clase dentro del juego antes de encargar lotes.

## 07 • Ingeniería y calidad

1. Capturar la base actual con repetición de entradas, semillas y tiempos fijos. Separar simulación, render, entrada, cámara, IA, misiones, audio y guardado. Crear visor de estados, colisiones, rutas, ventanas de ataque y coste por sistema.
2. Construir herramientas de autoría para encuentros, rutas, puntos de interés, diálogos y daños. Validar referencias rotas, objetivos imposibles y puntos de control sin salida. Diseñadores deben poder ajustar un encuentro sin editar la lógica global.
3. Dividir la ciudad en celdas. Precargar la primera zona, controles, efectos y variantes de shaders antes de jugar. Anticipar celdas según velocidad y dirección, incluir margen para el giro de 180°. Descargar recursos lejanos. Combinar objetos distantes y limitar simulación fuera de cámara.
4. Probar en Safari de iPhone y Chrome Android, con un equipo de referencia y otro de gama media por plataforma. Elegir modelos exactos al inicio. Registrar en frío y después de 20 minutos. Objetivos iniciales de 60 FPS en referencia y 30 sostenidos en gama media, con presupuesto de 16,7 y 33,3 ms por cuadro. Informar mediana, percentiles 95 y 99, peor pausa, memoria máxima y pérdida de contexto. Medir latencia táctil con cámara externa. Buscar menos de 100 ms en referencia y cero pausas de compilación superiores a 100 ms durante juego.
5. Medir carga con caché vacía y caliente, red limitada y retorno desde segundo plano. Fijar presupuesto de descarga y memoria según el equipo más limitado tras la prueba de arte. Priorizar silueta, controles y lectura de ataques. Cualquier reducción gráfica requiere comparación lado a lado.
6. Automatizar pruebas en cada candidato. Movimiento, toque simultáneo, gyro, cambios de orientación, permisos, guardados viejos, restauración tras cierre, derrota, victoria, misiones ramificadas, patrullas, daño y recarga. Pasar la campaña manualmente sin inyectar daño. Comparar capturas y videos en las mismas rutas.
7. Conservar producción en main. Probar candidatos fuera de main, identificar versión y recursos por hash, validar caché tras actualizaciones y ensayar vuelta a la última versión estable sin perder partidas. Telemetría de pruebas con consentimiento y datos mínimos.

## 08 • Orden de ejecución y presupuesto

Estimación exploratoria para dimensionar la ambición. Las etapas pueden solaparse. Revisar cada rango después de medir los primeros recursos terminados.

| Etapa | Trabajo y responsables principales | Condición para avanzar |
|---|---|---|
| 0 • 1–2 semanas | Dirección, ingeniería y QA. Congelar base, grabar recorridos, elegir equipos y rúbrica, inventariar derechos | Referencia repetible y lista priorizada de fallas |
| 1 • 4–8 semanas | Gameplay, cámara, animación y diseño. Prototipo gris del viaducto con impulso, agarre, dos rivales y rescate | Se disfruta repetirlo con arte provisional. Control y contacto aprobados |
| 2 • 6–12 semanas en paralelo | Arte, render y plataforma. Una calle, héroe final, un rival, cámara cercana y prueba de carga | Elegir plataforma con imágenes en movimiento y métricas reales |
| 3 • 4–9 meses tras las pruebas | Equipo multidisciplinario. Integrar misión, jefe, sonido, voces, ciudad viva, daños y dos desenlaces | Blackout supera evaluación externa y funciona en equipos objetivo |
| 4 • Preproducción ampliada | Producción y líderes. Terminar segundo barrio pequeño con las mismas herramientas y distinto lenguaje visual | Costo repetible por minuto jugable, manzana, rival y animación. Presupuesto del juego completo aprobado |
| 5 • Producción | Equipos de mundo, personajes, misiones, sistemas y presentación. Expandir los seis distritos por conjuntos jugables | Campaña de principio a fin, modos completos, progresión y contenido final |
| 6 • Alfa, beta y lanzamiento | QA, accesibilidad, rendimiento, localización, licencias y operación | Cero bloqueos de progreso o pérdidas de partida conocidos, rendimiento sostenido y recuperación verificada |

Para presupuestar la primera misión, modelar un equipo de 12–20 personas durante 6–12 meses como escenario inicial, unas 72–240 personas-mes. Incluir dirección y producción, ingeniería de gameplay y render, arte técnico, personajes, entorno, rig y animación, diseño de combate y niveles, interfaz, VFX, audio y QA. Algunas especialidades pueden contratarse por entrega. Calcular costo con tarifas reales por rol, equipo, captura, licencias, servicios y contingencia. El mundo completo a escala de una superproducción requiere años, recursos especializados y financiación aparte. Reestimar al conocer el costo del segundo barrio. No extrapolar una misión artesanal a toda la ciudad sin medir reutilización.

## 09 • Cómo decidimos si alcanzó la calidad

- Reunir al menos diez jugadores externos para la primera ronda exploratoria, con distintos niveles de experiencia. Observar sin explicar controles. Registrar el primer despegue, cambio de altura, defensa, cambio de objetivo y rescate. Preguntar qué creyeron que causó cada fallo.
- Metas iniciales de revisión. Ocho de diez dominan frenada, hover y aterrizaje sin ayuda. Siete de diez explican la decisión del viaducto y descubren al menos dos tácticas. Seis de diez eligen repetir al terminar. Repetir con otra muestra tras correcciones. Estos números orientan diseño, no predicen ventas.
- Evaluar del 1 al 5 control, impacto, cámara, animación, materiales, vida urbana, audio, legibilidad, estabilidad y ganas de repetir. Un 3 significa funcional con defectos visibles. Un 4 exige consistencia en una partida completa. Un 5 exige que evaluadores externos lo prefieran frente a referencias comerciales comparables. Exigir al menos 4 por área antes de ampliar producción.
- Si falla el control, volver al prototipo de movimiento. Si falla la imagen, rehacer recursos, luz o cámara en la calle de referencia. Si falla el presupuesto técnico, decidir plataforma o escala. Si nadie quiere repetir, revisar la mecánica central y la decisión de rescate. Añadir contenido queda en espera hasta corregir la causa.
