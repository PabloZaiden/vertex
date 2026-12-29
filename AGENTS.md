# Vertex · Inicio para una sesión nueva

Este repositorio es `PabloZaiden/vertex`. El juego se llama **Vertex**. La base compartida es `main`. Se puede retomar desde un clon independiente, sin el chat anterior ni el workspace donde se creó.

1. Leé [Continuidad de Vertex](docs/HANDOFF.md). Incluye el último cambio jugable, las decisiones de producto, las pruebas en curso y la próxima tarea sugerida.
2. Revisá `git status -sb`, `git log -5 --oneline --decorate` y, si hay remoto, `git fetch origin`. Compará con `origin/main` antes de repetir una operación interrumpida. Conservá el trabajo local que encuentres.
3. Para instalar y validar usá [Desarrollo y publicación](docs/DEVELOPMENT.md). Para jugar o verificar el mapeo actual consultá el [README](README.md). Para decisiones de alcance leé el [plan de producción](docs/PLAN-AAA.md), en especial las secciones 03, 04 y 09.

## Criterios de trabajo

- Conversación en español rioplatense. Interfaz, instrucciones del juego y voces en inglés. Priorizar navegador y celular, con mando, teclado y controles táctiles. Usar recursos propios o gratuitos con licencia documentada en [assets/README.md](assets/README.md).
- El usuario prefiere una mejora acotada que se sienta terminada. Elegí una interacción, fijá cómo reproducirla y compará antes y después. Cuidá calidad gráfica y rendimiento juntos. Si el usuario pide ideas o planificación, respetá el alcance de ese pedido.
- Separación vigente desde `e39f0af` — el stick izquierdo o el gyro pilotean. El stick derecho y el arrastre controlan la mirada con ejes normales. El foco sigue al rival sin alterar el rumbo. El lanzamiento de un enemigo tiene su propio gesto.
- Editá los módulos fuente y `shell.html`. Generá `index.html` con `npm run build` y versionalo junto con los cambios que lo afecten. Las pruebas de simulación y las del HTML compilado cubren cosas distintas.
- Cada push a `main` publica el juego. Verificá el resultado del workflow y de la URL cuando el encargo incluya publicar. Para probar experimentos localmente alcanza con el servidor de desarrollo.
- Al terminar cada cambio, verificá que la instancia local sirva la versión actual y dejá el enlace de prueba en la respuesta final. Incluí el acceso directo a la práctica relevante cuando corresponda.
- Al cerrar una etapa, actualizá [HANDOFF.md](docs/HANDOFF.md) con el cambio, las pruebas ejecutadas, los límites pendientes y el siguiente paso. Si cambian controles, sincronizá la guía del juego, el diagrama y el README. Evitá datos privados, rutas personales y enlaces que dependan de una sesión anterior.
- La referencia de calidad visual para todo Vertex es igualar o superar el concept art en el juego. Comparar capturas reales con el arte en encuadres equivalentes, en vuelo bajo y en primer plano. Revisar siluetas, escala, materiales, iluminación, atmósfera y detalle en movimiento. Resolver las diferencias visibles antes de pasar al escenario siguiente. La validación funcional por sí sola no acredita calidad visual.
