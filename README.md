# Tándem · experiencia digital de onboarding (versión 7)

Aplicación web de Tándem, la partida de onboarding de proyectos de LUPE. Sigue el documento
«Tándem · Metodología única de onboarding»: los mismos 7 pasos y la apertura, los mismos tiempos,
las 73 cartas con sus códigos y textos, Cinco dedos, el mapa de coincidencias y las dos fichas.

## Cómo se construye

```bash
npm install
npm run build        # genera dist/index.html, un solo archivo autocontenido
npm run typecheck    # TypeScript estricto
node build.mjs --tests && node --test dist-tests/*.mjs   # pruebas de dominio
node dev/e2e.mjs 390        # partida completa de 3 personas en un teléfono
node dev/e2e10.mjs          # partida remota de 10 personas en escritorio
node dev/e2e-drag.mjs       # arrastre con mouse y con el dedo
node dev/sweep.mjs          # desbordes de 320 a 1440 px
```

Stack: React 18, TypeScript, Tailwind CSS, Motion (framer-motion), Lucide, Zustand con persistencia
local, jsPDF con Inter y Space Grotesk embebidas. Se compila con esbuild a un único HTML porque se
publica como página de Claude; los componentes no dependen del empaquetador y pasan a Next.js sin
cambios (cada pantalla es un componente cliente). Se analizó la versión anterior (JavaScript sin
framework, un archivo): se conservaron el catálogo, las reglas, el arrastre y el PDF con jsPDF, y se
reconstruyó en React y TypeScript para separar la lógica metodológica de la interfaz.

## 1. Arquitectura de información

- **Inicio**: iniciar una partida, continuar la última, ver la demo, «Cómo se juega» (pasos, Cinco
  dedos y el mazo de 73 cartas), partidas guardadas en este dispositivo, registrar el código del kit
  y pedir el kit impreso.
- **Nueva partida**: proyecto (nombre, organización o cliente, fecha) → equipo (líder y de 3 a 10
  personas) → modalidad (presencial o remota; facilitación del líder o externa; en presencial, elegir
  pasando el dispositivo o cargando los códigos del kit) → recorrido (duración estimada y cartas guía).
- **Partida**: apertura y pasos 1 a 7, con barra superior (proyecto, paso, progreso, timer del paso),
  recorrido lateral en escritorio (tiempo total y equipo) y barra inferior (Cinco dedos, Pendientes,
  Acuerdos y Continuar). Hojas contextuales: Cinco dedos, pendientes, ficha de juego en vivo, carta
  ampliada con dorso, menú (pausa, sonido, salir, borrar).
- **Resultado**: composición final, descargas en PDF y, según cómo cerró, contacto con LUPE.

## 2. Recorrido

Bienvenida → configuración (unos 2 minutos) → apertura (5 min) → objetivo con cartas que se revelan
de a una y cierre con Cinco dedos → impacto por áreas, una pregunta a la vez en el teléfono →
elección privada por turnos con pantalla tapada (o códigos por el chat o desde el kit) y ronda de
lectura → revelación animada del mapa, cuatro preguntas y tres criterios validados con Cinco dedos →
lugar, funciones, chequeo del equipo y tándems → tres no negociables y prendas → compromisos,
lectura de la ficha, no negociables de memoria, último Cinco dedos y firmas → pantalla final y PDF.

## 3. Sistema visual

- Mesa de juego en negro carbón (#141414) con grano sutil; papel blanco cálido (#F7F5EF) para cartas
  y fichas; kraft para los no negociables.
- Seis colores de expectativas: azul #527BEE, verde #42B883, amarillo #F4CE46, violeta #9C6CE0
  (ajustado desde #9564DB para contraste AA con texto carbón), naranja #EF9145, rojo #E75B60. Cada
  color tiene un símbolo propio (lamparita, diana, sol, anillos, brote, balanza) y su nombre, así la
  información no depende solo del color.
- Familias de funciones con símbolo del documento: Rumbo (brújula), Obra (martillo), Saber (farol),
  Lazos (puente).
- Tipografía: Space Grotesk para titulares y códigos; Inter para instrucciones y textos.
- Personajes: 16 ilustraciones vectoriales originales del taller de oficios, planas y geométricas,
  con el objeto de cada función según el brief de ilustración, edades, cuerpos y tonos de piel
  diversos, dos personajes femeninos y dos masculinos por familia. Son SVG generados en código
  (src/art/characters.ts) y sirven de avatar desde el paso 5 y en los PDF.
- Movimiento: 150 a 350 ms; giro de cartas, cartas que se levantan al elegirse, revelación del mapa,
  confirmaciones. Respeta «reducir movimiento». Sonido opcional, apagado por defecto.

## 4. Componentes

| Brief | Código |
|---|---|
| GameSession, GameStepper | `screens/GameSession.tsx` (barra superior y recorrido lateral) |
| SessionTimer | `SessionTimerPill` en `screens/GameSession.tsx` |
| GuideCard, ObjectiveCard, ExpectationCard, CharacterCard, NonNegotiableCard | `ui/cards.tsx` (base `CardShell` con frente, dorso y estados) |
| CoincidenceMap | `ui/CoincidenceMap.tsx` (columnas, resumen y versión en papel) |
| ParticipantTurn | `screens/steps/Step3.tsx` |
| RoleAssignment, TeamComposition, TandemPair | `screens/steps/Step5.tsx` |
| FiveFingers | `ui/FiveFingers.tsx` |
| PendingDecision | `ui/Sheets.tsx` y el camino «Falta información» de Cinco dedos |
| CommitmentForm, AgreementSignature | `screens/steps/Step7.tsx` |
| GameReport | `screens/Final.tsx` y `ui/Ficha.tsx` |
| PDFExporter | `pdf/exporter.ts` |

Estados de carta: disponible, seleccionada, prioritaria, confirmada, asignada, no disponible,
coincidencia y reverso visible.

## 5. Modelo de datos

`src/domain/types.ts`: cartas por tipo (`GuideCardDef`, `ObjectiveCardDef`, `ExpectationCardDef` con
la función que la cuida, `FunctionCardDef` con familia y tándem natural, `NonNegotiableCardDef` con
dato y fuente), `Participant` (lugar), `Session` (configuración, objetivo, impacto, elecciones,
criterios, funciones, tándems, no negociables, prendas, compromisos, decisiones, pendientes, firmas y
timer), `Decision` (rondas de votos, objeciones, propuesta ajustada, decisión del líder y desacuerdo),
`Pending`, `Commitment`, `Signature`.

Toda modificación pasa por `reduce(session, action)` en `src/domain/session.ts`. Las acciones son
datos serializables: una versión multijugador puede enviarlas a una sala y aplicarlas en cada
dispositivo sin tocar la interfaz.

## 6. Reglas de negocio (`src/domain/rules.ts`)

- De 3 a 10 personas, un solo líder; duración 80 + 3,5 minutos por persona (91 con 3, 115 con 10).
- El timer avisa al llegar a cero y sigue en tiempo extra; nunca cambia de paso ni borra nada. Se
  pausa, y si la pestaña quedó cerrada, se detiene en el último registro.
- Expectativas: hasta 2 cartas por persona, una sola prioridad, elección privada hasta la ronda.
- Mapa: cada carta una vez, con iniciales y estrella; coincidencia si la eligió más de una persona;
  colores vacíos y tres tensiones frecuentes como disparadores de conversación.
- Criterios: exactamente tres (coincidencias, prioridades, tensiones), cada uno con Cinco dedos.
- Funciones: Capitana, Herrero y Cronista; una carta de cada familia; nadie con más de dos; sin
  repetir, salvo el Herrero y la Exploradora con 7 a 10 personas; la Capitana nunca se repite; si
  hay aprendiz, otra persona toma la Maga y forman tándem; cada coincidencia con la función que la
  cuida; regla por tamaño del equipo. La app avisa y sugiere, no asigna.
- Cinco dedos: acuerdo con 3 o más; quien muestra 2 o menos tiene 1 minuto; segunda votación; si
  sigue trabado decide el líder y queda quién no estuvo de acuerdo y por qué; si falta información,
  pendiente con responsable y fecha; desbloqueo de 5 minutos como máximo.
- No negociables: exactamente 3 de 10, sin agregar otros; prenda personal.
- Cierre: compromisos, lectura de la ficha, no negociables de memoria (ocultos hasta entonces),
  último Cinco dedos y firma de todas las personas (trazo o confirmación explícita, no certificada).

## 7. Ambigüedades de la metodología (para validar)

1. QR del kit: el documento dice «2 o 3 meses» en los componentes y en las bases comerciales, y
   después se decidió 3 meses. La app usa 3 meses.
2. Con 7 a 10 personas se pueden repetir el Herrero y la Exploradora, pero el kit trae una carta de
   cada una. ¿El kit suma copias o la segunda persona la anota en su ficha?
3. Con 7 a 10 personas va «una carta por persona», pero la regla de coincidencias pide que «la sume
   alguien que tenga una sola carta», con lo que esa persona queda con dos. La app lo permite y avisa.
4. Con 3 personas «juegan las cinco cartas mínimas», pero la regla de coincidencias o la del aprendiz
   pueden pedir una sexta. La app avisa sin bloquear.
5. No está dicho si quien marca «Aprendiz» tiene que tomar El Aprendiz (R16). La app no lo exige.
6. No está dicho si el tándem es recíproco. La app pide a cada persona quién la cubre; para el
   aprendiz acepta el tándem con la Maga en cualquier sentido.
7. «El líder completa la ficha hasta el paso 5; desde ahí, R15»: la app pasa el registro a quien toma
   el Cronista apenas lo toma, dentro del paso 5.
8. Los no negociables quedan a la vista al confirmarse, pero en el paso 7 se dicen de memoria: la app
   los tapa durante el paso 7 hasta darlos vuelta.
9. Una tensión se marca cuando los dos colores aparecen en el mapa, con cualquier carta. Falta
   definir si debería contar solo con prioridades.
10. Si varias personas muestran 2 o menos, cada una tiene su minuto; los 5 minutos del desbloqueo son
    para todo el acuerdo y el líder puede decidir antes.
11. No está previsto qué pasa si alguien no firma (ausente o en desacuerdo con la ficha). La app pide
    todas las firmas para cerrar.
12. Con más de 10 personas «el resto recibe la ficha de juego»: la app no lleva una lista de quienes
    la reciben.
13. «Otra área» puede ser una o varias: la app admite una, con nombre.
14. El paso 7 suma medio minuto por persona: la app usa el tiempo exacto de cada paso y redondea el
    total como la tabla del documento.
15. La apertura no tiene carta guía: la app la muestra como un lugar en la mesa, sin código, para no
    agregar una carta al mazo.
16. El documento habla de un facilitador de LUPE en el formato taller; el brief abre la opción a
    cualquier facilitador externo. Quien facilita no cuenta entre las 3 a 10 personas.

## 8. Decisiones de esta versión

- Modalidades: presencial y remota. En presencial se elige pasando el dispositivo o con las cartas
  del kit (el líder carga los códigos), así el kit y la app se juegan como una sola partida.
- Comercial: registro del código del kit (3 meses, guardado en el navegador y sin validación en
  servidor, como dice la app), pedido del kit impreso y contacto con LUPE al cierre. Sin pasarela de
  pagos, sin precios y sin seguimiento después de la pantalla final.
- Privacidad: la ficha de juego y la pantalla final muestran lo del equipo; dedicación, lo que cada
  persona decide sola, lo que necesita, la prenda y el sentido de su prioridad quedan en su ficha
  individual.
- El canal de contacto de LUPE está en `LUPE_CONTACT` (`src/screens/Commercial.tsx`), vacío hasta
  que se defina.

## 9. Próximos pasos técnicos

- Multijugador: salas con código de acceso que transmitan las acciones del reductor.
- PWA: manifiesto y service worker cuando la app tenga dominio propio.
- Idiomas: los textos de cartas ya están separados del código (`domain/catalog.ts`) y hay un módulo
  de idioma (`i18n`); falta mover los textos de la interfaz a diccionarios.
- Pagos y licencias: módulo de accesos (partida, paquete, QR del kit, consultoras, facilitadores).
