# Plan de entreno y dieta

La [aplicación principal](https://nicosa03.github.io/gym_diet_2027/) abre el inicio personalizable con la rutina y las calorías del día. **Perfil** da acceso a las demás secciones y a la [interfaz anterior](https://nicosa03.github.io/gym_diet_2027/?clasica=1). Ambas leen el mismo diario del dispositivo. [Detalles del frontend](frontend/principal/README.md).

Todo el sistema cabe en **un único archivo, `planificacion_dieta_gym.html`**, que funciona igual en el PC y en el móvil, sin Claude y sin cargar otros archivos. Además se publica como **app instalable en Android** (una PWA) desde GitHub Pages: icono propio, pantalla completa y funciona sin internet. Las secciones del plan son:

| Pestaña | Para qué |
|---|---|
| El entreno | La sesión de hoy (abre en el día y el bloque que tocan según la fecha de inicio del Registro): series, repeticiones, esfuerzo, abdominales, carrera y variantes |
| Registro | Apuntar series como en Hevy, peso corporal y carrera |
| Usuario | Tu perfil, progreso, historial, reloj y las guías (La teoría y Cómo funciona), desde la barra inferior |
| La teoría | El porqué de todo, el desglose de cada ejercicio y el seguimiento semanal |
| Cómo funciona | La dieta: calorías por bloque y tipo de día, y qué hacer cuando la vida se cruza |
| Menús | El día de hoy con sus comidas, la calculadora que ajusta las raciones y tu diario (sección 5) |
| La compra | La lista de Mercadona de la semana, con casillas |

El archivo no se edita a mano: se **genera** a partir de unos pocos archivos de datos en Python. Cambias un dato, ejecutas una orden y sale un `planificacion_dieta_gym.html` nuevo. Para eso solo necesitas **Python 3.8 o superior**, sin librerías extra. Todo lo que se calcula (el plan, los datos del registro, la app instalable y sus iconos) se hace en Python; en el móvil solo corre el JavaScript mínimo para pintar y guardar. Y si no quieres tocar código, pídeselo a Claude en el proyecto «gym_dieta» (sección 8).

---

## 1. En 30 segundos

```bash
# 1. Cambia el dato: datos/perfil.json (peso y 5 km), datos/plan_entreno.json (entreno), datos/plan_dieta.json (kcal y tomas) o datos/*.csv (alimentos y platos)
# 2. Regenera todo
python3 actualizar.py
# 3. El resultado está en salida/planificacion_dieta_gym.html y la app instalable en docs/
```

Si has tocado **platos, alimentos o calorías de la dieta**, usa `python3 actualizar.py --recalcular` (tarda unos 20 segundos más).

Si has creado **platos en la app** (Menús, Mis platos), expórtalos y usa `python3 actualizar.py --importar platos_app.csv` (sección 4).

Si la verificación encuentra un problema, **no se genera nada** y te dice qué ha fallado. Así nunca acabas con un archivo roto en el móvil.

---

## 2. Qué hay en cada sitio

```
gym_diet_2027/
├── actualizar.py        ← la única orden que necesitas
├── restaurar.py         ← reconstruye menu/ desde el paquete del proyecto de Claude
├── README.md
├── CLAUDE.md            ← instrucciones para Claude: el supervisor y cómo reparte el trabajo (v2.4)
├── .claude/agents/      ← los agentes de Claude: ajustes, dieta, entreno, frontend, revisor y publicar
├── datos/
│   ├── alimentos.csv    ← LOS ALIMENTOS: se edita con Excel o el Bloc de notas
│   ├── platos.csv       ← LOS PLATOS: qué lleva cada uno y cuánto
│   ├── ejercicios.csv   ← LOS EJERCICIOS: músculos, material, nombre en Garmin y animación (sección 3)
│   ├── plan_entreno.json ← EL PLAN DE ENTRENO: bloques, ejercicios, días, series, tabata, variantes (v3.9.4)
│   ├── plan_dieta.json  ← EL PLAN DE DIETA: tomas y su hora, kcal por bloque, tipos de día (v3.9.4)
│   ├── perfil.json      ← TUS MÉTRICAS: peso, altura y 5 km. Solo en tu PC (está en .gitignore)
│   ├── perfil_ejemplo.json ← la plantilla de perfil.json con valores genéricos (sí se sube)
│   └── *.pdf, Workout.csv, exercises.sql ← material de contexto: no se sube (está en .gitignore)
├── catalogo/            ← descarga los alimentos de Mercadona, Lidl y Carrefour (sección 10)
├── menu/
│   ├── entreno.py       ← lee datos/plan_entreno.json y hace las cuentas del entreno (cargas, zonas, calendario)
│   ├── modelo.py        ← lee datos/plan_dieta.json y resuelve las raciones de cada toma
│   ├── db.py            ← carga datos/alimentos.csv y lo deja listo para el resto
│   ├── platos.py        ← carga datos/platos.csv y comprueba que todo cuadre
│   ├── generar.py       ← INVENTA PLATOS: tú pides calorías, él resuelve los gramos
│   ├── calidad.py       ← la nota de la A a la D de cada alimento, con sus reglas a la vista
│   ├── calculadora.js   ← la cuenta de raciones de la pestaña Menús (y calculadora.py, la misma en Python)
│   ├── mis_platos.js    ← Mis platos de la pestaña Menús: guardado, cantidades lógicas y exportación (sección 5)
│   ├── importar_platos.py ← mete en datos/platos.csv los platos exportados desde la app (sección 4)
│   ├── ver_calculadora.py ← verificación de la calculadora: cualquier plato en cualquier toma sale bien
│   ├── plazos.js        ← el reajuste dinámico cuando fallas: comida del día, cuenta de la semana y avisos (sección 3)
│   ├── plazos.py        ← la misma cuenta en Python
│   ├── ver_plazos.py    ← verificación del reajuste: casos fijos y plazos.js igual que plazos.py
│   ├── modulos.js       ← mover sesiones de día y elegir solo entreno o solo dieta (sección 3, v3.9.4)
│   ├── ver_modulos.py   ← verificación de modulos.js
│   ├── rutina.js        ← tiempos editables, rutina propia y plan según métricas (sección 3, A tu medida)
│   ├── ver_rutina.py    ← verificación de rutina.js con casos fijos (necesita Node)
│   ├── semana.js        ← v4.1: monta la semana a partir de las preguntas de «Mi semana» (sección 3)
│   ├── ver_semana.py    ← verificación de semana.js con horarios de ejemplo (necesita Node)
│   ├── escaner.js       ← la cámara que lee códigos de barras en Menús (sección 5, Mis productos)
│   ├── ejercicios.py    ← carga datos/ejercicios.csv para El entreno y la verificación
│   ├── ver_alimentos.py ← verificación de la base de datos y lista de datos que faltan
│   ├── ver_platos.py    ← verificación de los platos: que encajen en su toma y las raciones sean de verdad
│   ├── payload_registro.py ← datos del Registro: descansos, ejercicios de peso corporal, volumen y km del plan
│   ├── pwa.py           ← convierte docs/ en app instalable: manifiesto, iconos y modo sin conexión
│   ├── ver_entreno.py   ← verificación del entreno
│   ├── ver_menu.py      ← verificación de la dieta
│   ├── a1 a a6 *.html/.js ← diseño e interacción de cada pestaña (a2 es Menús, a6 el Registro)
│   └── …                ← el resto son piezas internas del montaje
├── salida/
│   └── planificacion_dieta_gym.html   ← EL ARCHIVO DEL MÓVIL
└── docs/                ← LA APP: esto es lo que publica GitHub Pages
    ├── index.html       ← el mismo archivo
    ├── catalogo.json    ← los alimentos de las tres tiendas (se actualiza solo cada lunes)
    ├── manifest.webmanifest, sw.js, icon-192.png, icon-512.png
    ├── vendor/quagga.min.js ← lector de códigos para iPhone y PC (Quagga2, MIT; licencia al lado)
    ├── v4/              ← el frontend 4.0 conectado a tus datos (lo copia standalone.py desde frontend/)
└── obsoleto/            ← lo que la app ya no usa, guardado por versión (mira su LEEME.md)
```

**Regla de oro (v3.9.4):** el plan ya no está dentro del código. Los cambios de entreno se hacen en `datos/plan_entreno.json`; las kcal de un bloque, las horas de las tomas y los tipos de día, en `datos/plan_dieta.json`; los alimentos y platos, en los dos CSV de `datos/`. El Python solo lee esos archivos y hace las cuentas, así que no hace falta tocarlo para cambiar el plan. Los JSON se abren con el Bloc de notas: cuidado con las comas y las comillas, y si algo falla `actualizar.py` dice qué archivo no se puede leer.

---

## 3. Los cambios de siempre, uno a uno

### Peso de la semana

`datos/perfil.json`, clave `peso`:

```json
{"peso": 75.0, "altura": 175, "test_5k": "28:00", "objetivo_5k": "25:00"}
```

Desde la v2.5 tus métricas viven en `datos/perfil.json`, que está en `.gitignore` y no se sube (el repositorio es público). Si no existe, la app se genera con `datos/perfil_ejemplo.json` y avisa: cópialo a `datos/perfil.json` y pon tus datos.

Usa la **media de 7 días**, nunca el dato de un día suelto. Este número se muestra en la teoría y sirve de base para calcular la proteína por kilo que comprueba la verificación.

**Cuándo tocar las calorías.** Desde la v2.6 la app lo comprueba sola y te lo propone (sección «Cuando fallas»); tú decides si lo aplicas. Mira la tendencia de dos semanas:

| Bloque | Ritmo buscado | Si dos semanas seguidas vas… | Haz esto |
|---|---|---|---|
| Construcción (B1, B3) | +0,2 kg/sem | por debajo de +0,05 | +100 kcal a ese bloque |
| Construcción (B1, B3) | +0,2 kg/sem | por encima de +0,35 | −100 kcal |
| Definición (B4) | −0,3 kg/sem | más lento de −0,15 | −100 kcal |
| Definición (B4) | −0,3 kg/sem | más rápido de −0,4 | +100 kcal |

**Para que la definición no sea agresiva** (v3.6, constantes arriba de `menu/plazos.js` y `menu/plazos.py`): los avisos de peso recortan como mucho 200 kcal por debajo del plan en B4 (`SUELO_DEF`); llegado ahí, el aviso dice que mantengas y no propone más recortes. El freno por bajar rápido salta a 0,4 kg por semana (`FRENO_DEF`). La primera semana de B4 lleva 250 kcal más (`ENTRADA`, función `kcalEntrada`) para no bajar 550 kcal de golpe al salir de B3. Y en las dos primeras semanas de cualquier bloque la app no opina del peso (`SEMANAS_MIN`), porque los pesajes que compararía son del bloque anterior.

Las calorías están en `datos/plan_dieta.json`, en `fases`. El tercer número de cada bloque son las kcal medias:

```json
"B1": ["Construcción I", "Sem 5-12", 3300, 175, 85, 459],
```

El orden es nombre, semanas, kcal, proteína (P), grasa (G) y carbohidratos (C).

Cuando subas o bajes kcal, cambia también los carbohidratos (C) en la misma proporción: 100 kcal son unos 25 g de C. Después ejecuta `python3 actualizar.py --recalcular`.

### Test de 5 km (al final de cada bloque)

`datos/perfil.json`, claves `test_5k` (último test, mm:ss; fija las zonas de carrera) y `objetivo_5k` (el objetivo de junio).

Pon el tiempo nuevo y todas las zonas (Z2 a Z5) y el VO₂máx estimado se recalculan solos.

### Series, repeticiones y esfuerzo de un bloque

En `datos/plan_entreno.json`, en `fases`, dentro de cada bloque (`F0` a `F5`):

```json
"esquema": {"T1": [4, "6-8", "RIR 2"], "T2": [3, "8-12", "RIR 2"], "T3": [3, "12-15", "RIR 1"], "TF": [3, "15-20", "RIR 2"]},
```

Cada pauta es series, repeticiones y esfuerzo.

- **T1:** básicos pesados.
- **T2:** secundarios.
- **T3:** accesorios.
- **TF:** gemelo, que lleva la misma pauta todo el año.

La verificación comprueba que ningún grupo muscular se quede fuera del rango útil (de 10 a 22 series semanales en los grandes) y que ninguna sesión pase de 80 minutos.

### Cambiar un ejercicio por otro

Hay que tocar dos sitios de `datos/plan_entreno.json`:

**1. Darlo de alta en `ejercicios`** (si no existe ya):

```json
"Press Arnold": {"m": ["Hombro", "Tríceps"], "p": "Empuje vertical",
  "nota": "Explicación larga para la teoría.",
  "cue": "Frase corta para el día a día.",
  "sus": "Press con mancuernas sentado"},
```

`m` es la lista de músculos que trabaja de forma directa, y es lo que cuenta la verificación de volumen. `p` es el patrón de movimiento.

**2. Ponerlo en el día que toque, en `dias`**, sustituyendo al que sale:

```json
"ej": [["T1", "Sentadilla trasera"], ["T1", "Press banca"], ... ["T2", "Press Arnold"], ...],
```

**Opcional:** si quieres explicar cómo organizar sus series (pirámide, series iguales, una pesada y el resto más ligeras…), añádelo en `estructura`. Si no lo pones, usa la regla genérica de series rectas.

**3. Marcarlo como `plan` en `datos/ejercicios.csv`** (y el que sale, como `extra` o `sustituto`). La verificación avisa si un ejercicio del plan no está en la base.

### La base de ejercicios (v2.2)

`datos/ejercicios.csv` tiene 77 ejercicios: los 22 del plan, sus 23 sustitutos y 32 más para cambiar si quieres. Se edita con Excel o con el Bloc de notas (punto y coma como separador, `|` entre varios músculos). Cada fila lleva:

- **nombre, grupo, músculos, patrón y material**, en español.
- **series y reps** de referencia. En el plan mandan las del bloque; estas sirven para los extra.
- **garmin**: cómo se llama en tu reloj, con el nombre oficial del kit de Garmin (`squat/barbell_back_squat`). Es el mismo que eliges en el fénix al apuntar una serie.
- **gif**: el código de su animación en ExerciseDB. En El entreno sale un desplegable **Cómo se hace** debajo de cada ejercicio; la animación solo se descarga al abrirlo y hace falta internet.
- **uso**: `plan`, `sustituto` (con `sustituye_a`) o `extra`.

De dónde sale: la lista oficial de Garmin (1.846 ejercicios del kit FIT de Garmin), las animaciones de `datos/exercises.sql` (ExerciseDB, 1.324 ejercicios) y los rangos de series de `datos/Workout.csv`. `obsoleto/v2.5_csv_sin_uso/GYM.csv` no aporta nada: de sus 80.000 filas solo 16 son distintas.

Para buscar el código de otra animación: abre `datos/exercises.sql` con el Bloc de notas, busca el ejercicio en inglés (por ejemplo `barbell curl`) y copia el código de 7 letras que va antes del nombre (`25GPyDY`). Puedes comprobarlo abriendo `https://static.exercisedb.dev/media/25GPyDY.gif`.

Cuatro ejercicios del plan no tienen animación exacta y llevan la más parecida: el face pull (un remo alto con cuerda), la zancada búlgara (zancada con el pie de atrás en el banco), el press francés (con barra recta) y el remo sentado en máquina (la versión en polea). La sentadilla jaca no tiene animación ni nombre propio en Garmin.

Si un ejercicio del plan se cambia por otro, el antiguo pasa a sustituto en `datos/ejercicios.csv` y sus registros se siguen viendo en Registro, Progreso; las gráficas del nuevo empiezan desde cero.

### Cómo se organizan las series de un ejercicio

`ESTRUCTURA`, con una entrada por tipo de bloque:

```python
"Dominadas lastradas": {
 "V":("Lastre constante", "Explicación…"),      # volumen:    F0, F1, F3
 "F":("Pirámide ascendente", "Explicación…"),   # fuerza:     F2
 "D":("Serie top y descarga", "Explicación…"),  # definición: F4
 "P":("Tres iguales, lejos del fallo", "…"),    # pico:       F5
},
```

### Abdominales (tabata 20-20)

`TABATA`, con las tablas `A`, `B` y `C` (lunes, miércoles y viernes). Cada tabla tiene un ejercicio `a` para las rondas impares, un ejercicio `b` para las pares, y el texto `sube`, que explica cómo progresar. El reloj está fijado en 8 × (20 s de trabajo + 20 s de descanso); la verificación comprueba que todo el bloque de abdominales se quede por debajo de 10 minutos.

### Kilómetros de carrera

En cada bloque de `FASES`:

```python
km=[10, 11, 12, 9, 13, 14, 15, 12],   # uno por semana del bloque
des=[4, 8],                           # semanas de descarga (empezando en 1)
largo=(45, 68),                       # minutos de la tirada del jueves: primera → última semana
mar="Texto de la sesión del martes",
jue="Texto de la sesión del jueves",
```

La verificación es estricta aquí:

- Tiene que haber **un valor de `km` por cada semana del bloque**.
- **Ninguna subida** puede pasar del 10 % respecto a la semana anterior (o de +1,5 km si el volumen es bajo). Las semanas de descarga no cuentan en esta comprobación.
- **La tirada del jueves** no puede pasar de 80 minutos.

### Duración de un bloque

En `datos/plan_entreno.json`, en `fases`, `"sem"` (número de semanas). No hay fechas en ninguna parte del código: el plan se mide en semanas desde que empiezas, y los bloques se encadenan solos en el orden en que están escritos. La verificación comprueba que sumen 39 semanas seguidas, sin huecos ni solapes.

Si cambias la duración de un bloque de entreno, cambia también el rango de semanas del bloque de dieta equivalente en `datos/plan_dieta.json` (`B0` ↔ `F0`, `B1` ↔ `F1`…), que es solo el texto que se enseña.

### La fecha de inicio

La pones tú en la app, en **Registro → «Fecha de inicio»**, y se guarda en el móvil junto al resto del registro. De ella salen dos cosas: en qué semana del ciclo estás y, por tanto, qué bloque te toca.

Esa misma fecha es el ajuste cuando la vida se cruza: si paras dos semanas por una lesión o un viaje, muévela dos semanas hacia delante y todo vuelve a cuadrar. No hay ningún otro mando.

Al pasar la semana 39 el plan **no** encadena otro ciclo por su cuenta: te avisa de que has terminado y eliges tú con qué bloque sigues. Si quieres empezar un ciclo entero de nuevo, pon la fecha de inicio de hoy.

Mientras no haya fecha, la app funciona igual: eliges el bloque a mano y no se enseña ninguna semana.

### Cuando fallas: el reajuste dinámico (v2.6)

La app da por hecho que no siempre se cumple el plan al 100 %. La lógica está en `menu/plazos.js` (la que usa el móvil) y en su gemela `menu/plazos.py`; `menu/ver_plazos.py` comprueba que las dos den lo mismo. **Nada se aplica solo**: cada ajuste sale como aviso con «Aplicar» o «Dejar como está», se apunta en el Registro y se puede deshacer.

**Cada día** eliges qué vas a hacer: lo que toca, otro entreno del plan, otra actividad (escribes qué, el tipo, los minutos y la intensidad) o descanso. Puedes cambiarlo durante el día y se recalculan la comida de lo que queda y la cuenta de la semana. Se guarda en `registro_v1.dias`.

**La comida del día:** objetivo del día menos el entreno previsto más lo que vayas a hacer, calculado con MET (MET menos 1, porque el reposo ya está contado) y tu peso. Se queda siempre entre el objetivo de un día de descanso (tipo E) y el de un sábado (tipo D), o el del propio día si come más (un sábado con entreno, v3.9.9). Solo cambia lo que queda por comer; si un día te pasas o te quedas corto, al día siguiente no se compensa.

**La semana** (sesiones hechas de las 5 previstas, de la app o del reloj):

| La semana pasada hiciste | Qué propone |
|---|---|
| 4 o 5 (80 % o más) | Nada: sigues el plan |
| 3 | La semana cuenta, pero esta repites cargas en vez de subir |
| 2 o menos | La semana no cuenta: alargar el bloque una semana |
| 10 días seguidos sin entrenar | Una semana de reentrada (una serie menos y RIR +1) |

Si una semana tiene menos de 5 sesiones previstas (la primera, si empiezas a mitad), se mira el porcentaje: 80 % o más va bien, 60 % o más repite cargas y por debajo alarga.

Una otra actividad del mismo tipo que la sesión prevista cuenta entera; de otro tipo, con 30 minutos o más a intensidad media o alta, cuenta media. Si fallas una sesión entre semana, te la ofrece otro día de la misma semana. La semana en que empiezas solo cuenta las sesiones desde tu fecha de inicio, y no se juzga nada anterior a instalar la v2.6. Sin fecha de inicio no propone nada. Lo aplicado se puede deshacer cuando quieras, también otro día.

**Dónde se ve:** en **El entreno**, arriba de la sesión, la pregunta «¿Qué vas a hacer hoy?» (una vez respondida queda en una línea con el botón «Cambiar»), los avisos de uno en uno con «Aplicar» y «Dejar como está» (tras aplicar, «Deshacer») y el **calendario**, plegado: el mes con un punto por día de fuerza, carrera u otra actividad, en gris lo que tocaba y no se hizo, la marca de la dieta de los últimos 14 días y, encima de cada semana, el bloque y la semana del ciclo. Al tocar un día ves lo que hiciste, lo que comiste frente al objetivo y los ajustes de ese día, que puedes deshacer ahí. Si hay una semana de repetir cargas o de reentrada, la sesión lo indica y quita una serie con RIR +1, también al empezar el entreno en Registro. En **Menús** sale una línea con el motivo cuando cambia la comida de lo que queda, y el aviso de peso con los mismos botones. Los descartes («Dejar como está») se guardan en `registro_v1.descartes` para no repetir el aviso.

**Alargar un bloque** es mover la fecha de inicio una semana hacia delante, así que **se retrasa el final** del ciclo (no se recortan los bloques siguientes). Lo aplicado queda en `registro_v1.ajustes` con la fecha anterior, para deshacerlo.

**Tras un parón** (v3.9): en **El entreno**, «¿Has estado parado?» (plegado, debajo de los avisos) deja elegir de 1 a 8 semanas y «Alargar el plan» mueve la fecha de inicio esas semanas hacia delante: el bloque en curso se alarga y el final se retrasa. Nunca deja la fecha de inicio después de hoy, se aplica una vez al día como mucho y sale la tarjeta con «Deshacer» (también en el calendario, día de hoy). Queda en `registro_v1.ajustes` como un «alargar» con `parado` (semanas). Después, el aviso automático de semana floja no vuelve a alargar por esa semana ni por la siguiente. Lógica en `PLAZOS.propuestaParon(registro, hoy, semanas)` (`menu/plazos.js` y `menu/plazos.py`, constante `MAX_PARON`), con casos en `menu/ver_plazos.py`. Lo guardado (sesiones, carreras, pesos, días) no se toca; las sesiones ya hechas guardan su bloque.

**Corregir un día pasado** (v3.2): `PLAZOS.corregirDia(registro, fecha, dia, hoy)` marca o cambia lo que hiciste un día de hoy hacia atrás (nunca un día futuro) y devuelve un registro nuevo. Sirve para apuntar otro día una actividad que olvidaste, o para decir «esa sesión la hice, pero no apunté las series» (`hecho:true`, cuenta 1 en la semana con vía «manual»). Tres reglas: la comida de un día pasado no se recalcula (si aquel día ya habías marcado algo, se guarda en `comida` y la dieta de ese día sigue saliendo de ahí); quitar la corrección devuelve el día a como estaba; y si al corregir una semana deja de tener sentido un «repetir» o un «alargar» ya aplicado, `PLAZOS.revisarAjustes(registro, fecha)` dice cuáles son para ofrecer «Deshacer», sin deshacer nada sola.

**El peso:** la regla de «Cuándo tocar las calorías» de la sección «Peso de la semana» la comprueba la app sola con la media de 7 días y te propone los ±100 kcal. Compara las tres últimas semanas (21 días) y necesita al menos 10 pesajes en total y 3 en cada semana; si no, no propone nada. Tras aplicar un ajuste, no propone otro hasta pasados 14 días.

### Cambiar días y qué usas (v3.9.4, cualquier día desde la v3.9.7)

**Cambiar días.** En **El entreno**, el desplegable «Cambiar días» lista los 7 días con su sesión (o «Descanso»): tocas un día y luego otro y se intercambian, también con el sábado o el domingo (v3.9.7). Nunca se pierde una sesión: la semana sigue teniendo las mismas, solo cambian de día. Entre semana vale desde hoy (los días ya pasados no se pueden tocar); el sábado y el domingo, desde el lunes que viene. Las semanas anteriores se siguen viendo con el orden que tenían, así que el historial, el calendario y la adherencia no cambian. «Volver al plan» deshace el cambio.

La comida de cada día es la asignada a su entreno: un día con fuerza es tipo A, uno con carrera tipo B y uno sin sesión tipo E (descanso). El viernes y el sábado le suman el turno (v3.9.9):

| Día | Con fuerza | Con carrera | Sin entreno |
|---|---|---|---|
| Viernes (turno de noche) | C, Fuerza y turno (1,07) | F, Carrera y turno (1,16) | G, Turno sin entreno (1,04) |
| Sábado (turno de 9 h) | H, Turno de 9 h y fuerza (1,24) | I, Turno de 9 h y carrera (1,24) | D, Turno de 9 h (1,21) |

El número es cuántas veces las kcal medias del bloque come ese día. Los tipos nuevos (F, G, H e I) están en `datos/plan_dieta.json` y solo salen si mueves un entreno al viernes o al sábado, o lo quitas de ahí; con el plan de siempre la semana sigue siendo 2 A, 2 B, 1 C, 1 D y 1 E y las kcal no cambian. Cada factor suma lo que ya separa los días del plan: el turno del viernes vale C menos A (+0,16) y el entreno del sábado, A menos E (+0,03). El sábado con carrera tendría que llevar +0,12, pero con las tomas del sábado el menú no pasa de 1,24 sin salirse de las raciones, así que H e I llevan lo mismo.

**Aviso de fatiga** (v3.9.7): si el orden nuevo carga el mismo músculo en días seguidos y el plan no lo hacía (también domingo y lunes), el desplegable lo avisa y propone bajar una serie o el peso. Los músculos son los de los ejercicios T1 y T2 de cada sesión; una carrera carga cuádriceps, isquios y gemelo (`MODULOS.avisos`). Si ese día ya habías marcado una toma o elegido el tipo a mano en Menús, se respeta lo marcado.

**Qué usas.** En **Usuario**, la tarjeta «Qué usas» tiene «Entreno y dieta» (lo de siempre), «Solo entreno» (oculta Menús y Compra) y «Solo dieta» (oculta El entreno y Registro). Usuario siempre se ve. No borra nada: solo oculta pestañas.

Las dos cosas se guardan en el móvil en la clave `modulos_v1` (`{v:1, uso, cambios:[{desde, orden}]}`; `orden` tiene 7 huecos, de lunes a domingo, con el código de la sesión o `null`, y los guardados con 5 de la v3.9.4 se siguen leyendo), sin tocar ninguna otra. Sin esa clave la app es exactamente la de siempre. La lógica está en `menu/modulos.js` (`MODULOS.aplicar`, `enDia`, `mover`, `restablecer`, `tipoDieta`, `avisos`) y se comprueba con `menu/ver_modulos.py`. El reajuste (`menu/plazos.js` y `plazos.py`) acepta en cada sesión del plan un campo `slot` con el día en que cae.

### A tu medida: tiempos, rutina propia y plan según métricas (v3.9.5)

Todo se hace en el móvil, en **El entreno**, y se guarda en una clave aparte (`rutina_v1`). Tu plan y tus registros no cambian: sin nada guardado ahí la app es la de siempre, y «Volver al plan» o «Los de siempre» lo deshacen.

- **Editar tiempos**: en la sesión del día, «Editar tiempos» cambia los minutos de calentamiento, el descanso entre series de cada tipo (T1, T2, T3 y Fijo) y, en carrera, los minutos. La cabecera muestra la duración: en un día del plan es su rango («65-80 min») movido lo que sumen o resten tus cambios; en fuerza avisa si pasa de 80 min, pero deja guardar. La carrera no tiene tope (hasta 5 h): una media maratón se planifica y se registra igual. El temporizador del Registro usa tus descansos.
- **Mis rutinas** (plegado, al final): «Crear rutina» con nombre, ejercicios de la lista (o el que escribas), tipo, series, repeticiones y RIR, o una carrera con minutos. «Poner el…» la coloca en un día: ese día se ve y se registra con tu rutina.
- **Crear plan con mis datos**: pide solo días por semana (2 a 5), minutos por sesión (35 a 120), objetivo, nivel y dónde entrenas (con gimnasio o sin gimnasio, v3.9.8). Con gimnasio usa como base Fuerza A, B y C; sin gimnasio, Casa A, B y C (`casa` en `datos/plan_entreno.json`: peso corporal, banda y mancuernas ligeras, con más repeticiones) y recorta para que quepa: primero el tabata, luego los accesorios (mínimo 3 ejercicios) y luego una serie de cada uno (mínimo 2). Si no cabe dice «Imposible» y qué reajustar. «Usar este plan» lo pone en los días y «Deshacer plan» vuelve a lo de antes. Se guarda el último plan de cada tipo: «Usar mi plan con gimnasio» y «Usar mi plan sin gimnasio» cambian de uno a otro (por ejemplo, de viaje).
- **La comida sigue al entreno** (v3.9.8): en Menús, el tipo de comida de cada día sale de la sesión que tienes ese día, también si es una rutina propia (una carrera propia come como carrera) o un día libre de un plan generado (come como descanso).

Con «Cambiar días» (v3.9.4), tus tiempos y tu rutina van con la sesión: si mueves Fuerza B al lunes, lo que pusiste en Fuerza B se ve el lunes. El orden de los días se aplica primero y tu rutina encima.

La cuenta está en `menu/rutina.js` (objeto `RUTINA`, sin pantalla): descansos por defecto los del Registro (`DESC`), 35 s por serie, 30 s de cambio de ejercicio y 6 min de tabata. Límite conocido: con un plan de menos de 5 días, los avisos de semana floja (sección «Cuando fallas») siguen esperando 5 sesiones.

El Registro no limita la duración de nada: una carrera de 21 km o una actividad de varias horas se apuntan igual.

### Mi semana: preguntas que montan la semana (v4.1)

Vista nueva del frontend 4.0 (`frontend/`), en **Entreno, Montar mi semana** o en **Más, Mi semana**. Pensada para cualquier usuario: hace unas preguntas, una pantalla cada vez, y monta la semana de lunes a domingo.

- **Obligatorias**: horario de trabajo de cada día (libre, una franja o partido; vale de noche) en dos patrones, Rutina y Vacaciones; objetivo (mantener la forma, deportista híbrido o perder grasa); días (2 a 7) y minutos; gimnasio o casa; nivel; hora de levantarse y de acostarse; peso, altura, edad y sexo.
- **Opcionales**: cuándo prefieres entrenar, si en el trabajo estás sentado, de pie o con esfuerzo físico, minutos de ida al trabajo, comidas al día (3 a 6), lo que no comes, molestias, km que corres (solo híbrido) y % de grasa.
- **Cómo se monta**: calcula los huecos libres de cada día (sin trabajo, sin sueño, ni la primera hora tras levantarse ni las 2 antes de dormir) y marca cada día como turno con entreno, turno sin entreno, libre con entreno o descanso. Reparte las sesiones (mantener: 2 de fuerza; híbrido: mitad y mitad con series y tirada larga; perder grasa: 3 de fuerza y el resto cardio en Z2), separando las de fuerza. Con un turno de noche, duerme al salir y entrena despierto.
- **Kcal**: gasto en reposo con Mifflin-St Jeor (o Katch-McArdle si se da el % de grasa), por la actividad del día y lo que gasta la sesión. Perder grasa resta como mucho 300 kcal o el 10 %, nunca por debajo del reposo. Con menos de 18 años o un IMC por debajo de 18,5 no resta nada y aconseja consultar con un profesional. Sin % de grasa avisa de que se puede medir con una báscula de bioimpedancia, por ejemplo en una farmacia.
- **Comidas**: desayuno al levantarse, cena 2 h y media antes de dormir, comida en medio, y antes y después del entreno si caben; ninguna durante la sesión. Si no cabe, «Imposible» y qué reajustar.

**Con tus datos (v4.1.1).** `python3 actualizar.py` copia el frontend a `docs/v4/`. Abierto ahí, Hoy enseña tu día real (sesión, tomas, kcal y lo registrado) sin escribir nada; los botones abren la app de siempre en Menús o El entreno. Las demás vistas siguen con datos de ejemplo hasta conectarlas una a una.

«Usar esta semana» la pone en Hoy y «Volver al plan de antes» la quita. Las respuestas se guardarán en la clave `semana_v1`; en la vista previa viven en memoria. Tu plan y tus datos no cambian. La cuenta está en `menu/semana.js` (`SEMANA.montar`, sin pantalla). La pregunta del % de grasa y la del gimnasio en vacaciones se quitan poniendo `OPC_GRASA` u `OPC_GIM_VACACIONES` a `false`.

### El Registro

`menu/payload_registro.py`, arriba del todo:

```python
DESCANSO = {"T1": 180, "T2": 120, "T3": 90, "TF": 60}   # segundos entre series
CORPORAL = {"Flexión clásica", "Dominadas lastradas"}   # en estos, «kg» es el lastre
RITMO = {"F0": None, "F1": 0.2, ...}                    # kg/semana buscados en cada bloque
```

Las sesiones del Registro salen solas de `dias` y `fases` de `datos/plan_entreno.json`: si cambias un ejercicio o las series de un bloque, el Registro lo recoge al regenerar. El historial se guarda por nombre de ejercicio, así que si renombras uno, sus gráficas empiezan de cero.

---

## 4. Cambios en la dieta

### Cambiar o añadir un plato

Todos los platos están en **`datos/platos.csv`**, una fila por plato, y se edita igual que `alimentos.csv`:

| Columna | Qué poner |
|---|---|
| `toma` | A qué toma pertenece: `C` comida, `N` cena, `D` desayuno, `P` pre-entreno, `S1` frutos secos, `S2` potito, `T` y `T2` turno, `Z` antes de dormir |
| `plato` | El nombre que sale en la app |
| `alimentos` | Los ingredientes separados por barra vertical (`|`), escritos **exactamente** como en `alimentos.csv` |
| `gramos` | Los gramos de cada uno, en el mismo orden y separados por barra |
| `notas` | Para ti; la app no los usa |

```
C;Pasta con pollo;Pasta integral|Pechuga de pollo|Champiñón laminado|Aceite de oliva virgen ex.;220|145|250|25;
```

Dos cosas que conviene tener claras:

- **Los gramos son la receta base, no lo que vas a comer.** El sistema los escala para cada bloque y tipo de día, y además iguala las calorías entre todas las opciones de una toma, así que elijas el plato que elijas el día cuadra. Por eso un plato nuevo tiene que salir con calorías parecidas a sus compañeros de toma (unas 1.225 las comidas, unas 475 las cenas): si se sale mucho, el sistema tendrá que encogerlo o estirarlo y las porciones quedarán raras. `python3 menu/ver_platos.py` te avisa.
- **En la comida y la cena, las siete primeras filas son la semana por defecto**, de lunes a domingo, y son las que entran en la lista de la compra. Las demás están ahí como alternativas para elegir a mano en la app.

Después: `python3 actualizar.py --recalcular`.

### Inventar platos nuevos sin pensar los gramos

`menu/generar.py` monta platos con los alimentos que ya tienes y calcula **los gramos exactos** para las calorías que le pidas. No necesita internet ni nada de fuera: es aritmética, y siempre da el mismo resultado.

```bash
# Propuestas de comida con las calorías que hacen falta para encajar en la app
python3 menu/generar.py comida

# Una cena suelta de 700 kcal y 55 g de proteína, para hoy
python3 menu/generar.py cena --kcal 700 --proteina 55

# Ocho ideas sin salmón, con patata sí o sí, de calidad B o mejor
python3 menu/generar.py comida --sin "Salmón congelado hacendado" --con Patata --nota B --n 8

# Guardar la propuesta número 3 en datos/platos.csv
python3 menu/generar.py comida --guardar 3 --nombre "Patata con pavo"
```

Cómo trabaja: coge una base, una proteína, una verdura y una grasa; descarta las combinaciones que no pegan; resuelve los gramos que clavan tus objetivos; tira las raciones absurdas; y ordena lo que queda por nota de calidad y precio. Si no le dices calorías, usa las de la toma, que es lo que necesita un plato para entrar en la app sin descuadrar nada.

Las reglas están arriba del archivo, a la vista y para que las cambies: `NO_JUNTOS` son las parejas que no pegan, `NO_DE_PLATO` lo que no quieres ver en una comida por mucho que cuadren los números, y `RACION` el mínimo y el máximo razonables de cada alimento.

Lo que propone son **ideas con los números resueltos**, no recetas probadas. Léelas antes de guardarlas: el programa sabe de aritmética, no de cocina.

### Crear un plato desde la app (v2.3)

También puedes crear el plato en el móvil, en **Menús → Mis platos → + Nuevo plato** (sección 5), y pasarlo después a `datos/platos.csv` sin escribir nada a mano:

1. En la app, **Exportar para el CSV**. Se descarga `platos_app.csv`, con las mismas columnas que `datos/platos.csv`.
2. Cópialo a la carpeta del proyecto y ejecuta:

```bash
python3 actualizar.py --importar platos_app.csv
```

3. Sube los cambios a GitHub, como siempre.

La app no puede escribir en `datos/platos.csv` por su cuenta (es una página fija y solo guarda cosas en el propio móvil); por eso el paso por el archivo. Lo que hace la importación, en `menu/importar_platos.py`:

- Revisa cada plato con las mismas reglas que `ver_platos.py`: toma válida, ingredientes de `datos/alimentos.csv` sin repetir, calorías a ±12 % (o ±25 kcal) de la media de su toma y raciones razonables.
- Los que pasan se añaden **al final** del CSV, así que la semana por defecto y la lista de la compra no cambian. Los que no, salen como `RECHAZADO` con el motivo.
- Los que ya están (misma toma y mismo nombre) se saltan: importar el mismo archivo dos veces no duplica nada.
- Al terminar ejecuta la verificación completa de los platos. Si fallara, `datos/platos.csv` queda **exactamente como estaba**.
- Después regenera todo con `--recalcular`.

Para ver qué pasaría sin escribir nada: `python3 menu/importar_platos.py platos_app.csv --probar`. Los `platos_app*.csv` están en `.gitignore`: una vez importados, ya viven en `datos/platos.csv`.

Una vez importado, el plato sale en la app desde el CSV y tu copia del móvil se oculta sola en la lista de platos (en Mis platos aparece como «ya en el plan», y la puedes borrar).

### Añadir un alimento nuevo

Todo pasa en **`datos/alimentos.csv`**, una fila por alimento. Se abre con Excel (o con el Bloc de notas): el separador es el punto y coma y los decimales van con punto (3.5). Si Excel lo guarda con coma decimal (3,5) también vale: el programa entiende las dos.

| Columna | Qué poner |
|---|---|
| `nombre` | Tal cual lo vas a escribir en los platos. Si lo cambias, cámbialo también en los platos |
| `kcal`, `proteina`, `grasa`, `carbohidrato` | Por 100 g. Obligatorios |
| `azucares`, `fibra`, `sal`, `saturadas` | Por 100 g, de la etiqueta. Déjalos vacíos si aún no los tienes: vacío significa «no lo sé», no cero |
| `formato_g` | Gramos del envase que compras (1000 para un kilo, 570 para un bote…) |
| `precio_eur` | Lo que cuesta ese envase |
| `grupo` | `carb`, `grasa` o `prot` si debe escalar con el bloque; `fijo` si no |
| `seccion` | Pasillo del súper: Frutería, Carnicería, Pescadería, Huevos y lácteos, Refrigerados, Congelados, Conservas y despensa o Panadería |
| `nova` | Grado de procesado, de 1 a 4 (ver más abajo) |
| `fuente` | `f` si el precio lo has visto en tienda (sale con punto verde en la compra), `e` si es estimación |
| `rol` | Qué papel juega en un plato: `base`, `proteina`, `verdura`, `grasa`, `fruta` o `lacteo`. Lo usa `generar.py` para no combinar cualquier cosa con cualquier cosa |
| `notas` | Lo que quieras recordar |

Después, úsalo en un plato de `datos/platos.csv` y ejecuta `python3 actualizar.py --recalcular`.

### La nota de calidad (A, B, C, D)

Cada alimento lleva una letra que se calcula sola en `menu/calidad.py` y aparece en Menús y en La compra; al pasar el dedo o el ratón por encima te dice **por qué**. Se parte de 100 puntos:

- **Procesado (NOVA):** 1 sin procesar (−0), 2 ingrediente de cocina como el aceite (−5), 3 procesado como una conserva (−20), 4 ultraprocesado (−35).
- **Azúcares por 100 g:** hasta 5 no resta, de 5 a 22,5 resta 10, por encima resta 25.
- **Sal por 100 g:** hasta 0,3 no resta, de 0,3 a 1,5 resta 8, por encima resta 20.
- **Grasa saturada por 100 g:** hasta 1,5 no resta, de 1,5 a 5 resta 6, por encima resta 15.
- **Fibra por 100 g:** de 3 a 6 suma 4, a partir de 6 suma 8.

A partir de 85 es A, de 70 a 84 B, de 50 a 69 C, y por debajo D. Si falta algún dato de la etiqueta el alimento sale como «?» y no se inventa nota.

Los cortes son por 100 g de producto, así que castigan a los alimentos grasos aunque la grasa sea buena: el aceite de oliva se queda en B por sus saturadas. Es el precio de una regla simple y comprobable. Lo que de verdad decide es **cuánto** comes de cada cosa, y de eso se encarga el menú. Si algún criterio no te convence, cámbialo en `menu/calidad.py` y se recalcula todo.

`python3 menu/ver_alimentos.py` te dice, en cualquier momento, qué alimentos siguen sin datos de etiqueta y cuáles se quedan en C o D.

### Añadir una alternativa a una toma pequeña

El pre-entreno, el desayuno, los frutos secos, el potito, el kit del turno y lo de antes de dormir funcionan igual que las comidas: una fila más en `datos/platos.csv` con su código de toma. El sistema iguala las calorías de todas las opciones de una toma, así que da igual cuál elijas en la app. Solo procura que tenga parecida proteína, porque eso no se iguala. Después, `--recalcular`.

Las horas y los nombres de las tomas (no los platos) están en `tomas`, dentro de `datos/plan_dieta.json`. El orden en que salen lo marca `orden_tomas`.

### Precios

`datos/alimentos.csv`, columna `precio_eur`. La lista de la compra y el total semanal se recalculan solos.

---

## 5. La pestaña Menús (v2.3)

Una pantalla por día con todas las comidas en orden. Arriba, lo que llevas comido frente al objetivo del día; debajo, cada toma con su hora, su plato y sus kcal.

### Qué día y qué bloque

- Se abre en **hoy**. Con las flechas pasas de día.
- El **bloque** sale solo de la fecha de inicio que pones en el Registro. Si no la has puesto, lo eliges en el desplegable.
- El **tipo de día** sale del día de la semana (lunes A, martes B...). Si un día cambia tu plan, por ejemplo porque no entrenas, cámbialo en el desplegable y los objetivos se ajustan.

### La calculadora

Toca una comida y se abre. Tocas el nombre del plato y sale la lista de platos con un buscador arriba: encuentra por nombre o por ingrediente («salmón», «garbanzos»). Al elegir uno, la app propone los gramos para clavar las kcal y la proteína de esa toma.

- **Platos de otras comidas (v3.9.2).** Debajo de los platos de la toma sale «De otras comidas»: el resto de platos del plan y los tuyos, con su toma al lado. Si eliges uno, la receta entera se escala con un solo factor hasta las kcal de la toma en la que estás (verdura incluida), sin deformarla ni dejar ingredientes a 0 g; lo que fijas a mano se respeta (`CALC.escalar` en `menu/calculadora.js` y `escalar` en `menu/calculadora.py`, comprobado en `ver_calculadora.py`).
- **Todos los platos valen para la comida y para la cena.** En la cena se aplica la cena ligera: se mantiene la proteína y se recorta primero el pan y el aceite.
- **Si tienes otra cantidad** (descongelaste 137 g de pollo y tocaban 120), escríbela. Ese alimento queda fijado (candado rojo) y el resto se reajusta. Toca el candado para soltarlo.
- **La verdura no se toca nunca.** La X quita un alimento del plato.
- **Añadir alimento** busca primero en Mis productos, después en los alimentos del plan y al final en el catálogo de Mercadona, Lidl y Carrefour (solo en la app instalada). Si no está, el botón **Buscar en Open Food Facts** lo busca en esa base abierta (necesita internet; se busca al tocar, porque su API admite unas 10 búsquedas por minuto). Lo que añades entra fijado con una ración normal.
- **Con la comida ya apuntada** (v3.9.2) sale **+ Añadir algo que comiste de más**: suma ese alimento a lo apuntado sin tener que tocar Editar, y su X lo quita otra vez. El resto de lo apuntado no cambia. El botón **Escanear** de al lado lee el código de barras de un producto (mira Mis productos, abajo).
- Si un plato se queda corto (una cena usada como comida, por ejemplo), la app propone el acompañante que mejor lo completa con un toque.
- **Varios platos en comida y cena (v3.9.3).** En la lista de platos, el **+** de cada uno lo suma al que ya tienes (por ejemplo, una ensalada y un filete). Los alimentos que se repiten van en una sola línea y la calculadora reparte los gramos para dar el objetivo de la toma: tus kcal no cambian. Cada plato sumado sale debajo con su X para quitarlo; al quitarlo, la toma vuelve a la receta de los que quedan. Se guarda en la toma como `ps` (lista de platos sumados) dentro de `diario_v1`; los días guardados antes no lo llevan y se ven igual.
- **Editar un plato (v3.9.3 y v3.9.6).** Debajo del nombre del plato, **Editar este plato** abre tu plato tal cual. En uno del plan, **Editar plato** deja elegir: **Crear mi versión** (un plato tuyo nuevo, «Plato (mía)», que se pone en la toma; el del plan no cambia) o **Cambiar el original** (misma ficha, sin poder cambiar nombre ni toma: la receta nueva se usa en este móvil, en su toma y todos los días (la comida y la cena se cambian por separado)). Si lo has cambiado, sale **Volver a la receta del plan**. Las kcal de cada toma no cambian: la receta solo da la forma del plato y la calculadora lo ajusta al objetivo del día y del entreno. Los cambios se guardan en `platos_plan_v1` (`{v:1, c:{"toma|plato": {it, fx}}}`); `datos/platos.csv`, la lista de la compra y las verificaciones siguen con la receta del plan. Entra en **Guardar copia** y **Recuperar copia**.
- **La hora de cada toma (v3.9.3 y v3.9.6).** Opcional. Dentro de la toma, el campo **Hora** y, al lado, para qué días vale: **Solo los lunes** (el día de la semana que estás viendo) o **Todos los días**. La de un día manda sobre la de todos los días (al elegir «Todos los días» se quita la de ese día). El botón de al lado quita la tuya que se está viendo; sin nada apuntado salen las horas ideales del plan (`menu/modelo.py`). Se guarda en el móvil, en `horario_v1`: `h` para todos los días y `d` por día de la semana (0 domingo a 6 sábado). El orden de las tomas no cambia. Entra en **Guardar copia** y **Recuperar copia**.

### Mis productos (escanear un código de barras)

Para tener a mano lo que compras de verdad. Se escanea desde dos sitios: el botón **Escanear** dentro de Añadir alimento (lo guarda y lo mete en esa comida) y la tarjeta **Mis productos** (solo lo guarda).

1. Apunta la cámara al código. Si no hay cámara o no das permiso, toca **Escribir el código** y pon los números de debajo de las barras.
2. La app lo busca, por este orden: en tus productos (si ya lo tienes, abre su ficha), en el catálogo de las tiendas y en **Open Food Facts**, una base abierta con millones de productos (necesita internet). Si no está en ningún sitio, copias los datos de la etiqueta.
3. En la ficha sale un **nombre sugerido**: cámbialo si quieres. Eliges la **etiqueta** (Tuyo, Mercadona, Lidl, Carrefour) o creas otra con **+ Nueva** (Dia, Alcampo...), que queda guardada para la próxima vez. Revisa kcal, proteína, grasa e hidratos **por 100 g**: si las kcal no cuadran con los macros, te avisa. Si dejas las kcal vacías, las calcula.
4. **Guardar** o **Guardar y añadir a** la comida que tenías abierta.

En la tarjeta, **Ver la lista** enseña tus productos; tocas uno para corregirlo o borrarlo (hay que tocar Borrar dos veces). En los platos entra como «Nombre (Tienda)»; los de la etiqueta Tuyo, sin apellido.

- **Dónde se guarda:** en el móvil, en `mis_productos_v1`, muy corto: código, nombre, etiqueta, los cuatro números y la fecha. Mil productos ocupan menos de 100 KB. Entran en **Guardar copia** y **Recuperar copia**.
- **Qué lee:** EAN-13, EAN-8 y UPC, los de cualquier producto de supermercado. Comprueba el dígito de control, así que una lectura mal hecha no se cuela.
- **En cada aparato:** en Android con Chrome usa el lector del propio móvil. En iPhone, en PC y en el resto usa `docs/vendor/quagga.min.js` (Quagga2, licencia MIT), que se guarda con la app y funciona sin conexión. La cámara solo abre en la app instalada (https); abriendo el archivo suelto se escribe el código a mano.
- Lo que llega de Open Food Facts lo escribe gente voluntaria: revisa que cuadre con la etiqueta antes de guardar.

### Mis platos (v2.3)

Para crear platos tuyos sin tocar el CSV. Se entra por **+ Nuevo plato** en la tarjeta Mis platos, o por **+ Crear un plato nuevo** al final de la lista de platos de cualquier toma.

1. Ponle **nombre**, elige la **toma** (cualquiera: pre-entreno, desayuno, comida, cena, frutos secos, potito, turno o antes de dormir) y busca los **ingredientes** con sus gramos. Desde la v3.9.2 el buscador es el mismo de Añadir alimento: alimentos del plan, Mis productos, el catálogo de las tiendas y Open Food Facts. Los ingredientes de tienda llevan la etiqueta «de tienda».
2. Debajo ves lo que suma tu receta y lo que rondan los demás platos de esa toma.
3. Al tocar **Guardar** sale la revisión: tus gramos al lado de las **cantidades lógicas**, que son las que dejan el plato en la media de su toma sin cambiar su forma (la misma calculadora de raciones: la verdura no se toca y la proteína se mantiene). Te dice si tu versión encaja con el resto de platos, si alguna ración es rara y si el plato movería la media tanto que otro plato del plan se saldría del margen.
4. Eliges **Guardar las lógicas** o **Guardar las mías**. Las tuyas se pueden usar igual en la app, pero si no encajan no se exportan al CSV hasta que las ajustes. Los platos con algún ingrediente de tienda se quedan **solo en el móvil** (etiqueta «solo móvil»): así cada persona los personaliza, y no se exportan porque esos alimentos no están en `datos/alimentos.csv`.

El plato se puede elegir **al momento** en su toma, con la etiqueta «tuyo»; los de comida y cena valen para las dos, como los del plan. En la tarjeta, **Ver la lista** enseña tus platos con su toma y si encajan; tocas uno para cambiarlo o borrarlo (hay que tocar Borrar dos veces). **Exportar para el CSV** descarga los que encajan y te recuerda cómo importarlos.

- **Dónde se guarda:** en el móvil, en `mis_platos_v1`: toma, nombre, ingredientes con sus gramos, notas y fecha. Si lleva ingredientes de tienda, sus valores por 100 g van dentro del plato (`fx`), así el plato sigue bien aunque borres el producto. Entra en **Guardar copia** y **Recuperar copia**.
- **De dónde sale la media:** `M.base` en `menu/payload3.py`, la media de las recetas de cada toma tal cual están en `datos/platos.csv`. Es la misma cuenta que hace `ver_platos.py`, así que lo que la app da por bueno, la importación también.

### El margen y el arrastre

Una comida está bien si se queda a ±5 % de su objetivo (o a ±25 kcal en las tomas pequeñas). Si te pasas o te quedas corto y la comes así, no pasa nada: al pulsar **Hecho, lo he comido** la diferencia se reparte entre las tomas que quedan del día, en proporción a su tamaño. Lo que decide es el total del día y la media de la semana.

### El diario y el peso

- Lo que confirmas se guarda en el móvil. Se guardan **14 días con detalle**; lo anterior se resume en una línea por semana (kcal y macros medios). Un año entero ocupa menos de medio mega.
- **Peso de hoy** se guarda en el mismo sitio que el peso del Registro: lo apuntas en cualquiera de las dos pestañas y lo ves en las dos.
- **Guardar copia** descarga el diario (y Mis productos, Mis platos, los platos del plan que cambiaste y tu horario) en un archivo. Guárdalo en tu carpeta del gimnasio de vez en cuando; **Recuperar copia** lo restaura en cualquier móvil.

### Cómo funciona la cuenta

`menu/calculadora.js` busca, por mínimos cuadrados con límites, los gramos que más se acercan al objetivo sin deformar el plato. Importan, por este orden, las kcal, la proteína (como mínimo, no como techo) y después la grasa y el hidrato. Cada alimento se queda dentro de su ración razonable (`RACION` en `menu/generar.py`). Es aritmética exacta: siempre da lo mismo.

`menu/calculadora.py` es la misma cuenta en Python. La usa la verificación para probar todos los platos en todas las tomas, bloques y tipos de día, y comprueba que las dos dan exactamente lo mismo.

---

## 6. La app en el móvil (Android)

### Publicarla en GitHub Pages (una vez)

1. En GitHub, crea un repositorio llamado `junio2027`.
2. Sube el contenido de esta carpeta. Sin git: en la página del repositorio, «Add file → Upload files» y arrastra todo menos `salida/`. Con git: `git init`, `git add -A`, `git commit -m "Junio 2027"` y `git push`.
3. Ve a Settings → Pages → Deploy from a branch → rama `main`, carpeta `/docs` → Save.
4. En un par de minutos la app está en `https://tu-usuario.github.io/junio2027/`.

> **Ojo con la privacidad:** con una cuenta gratuita, GitHub Pages solo publica repositorios **públicos**, y el plan lleva tu peso y tus marcas (lo que apuntas en el Registro no: eso vive solo en tu móvil). Como estudiante puedes pedir gratis GitHub Pro con el *GitHub Student Developer Pack*, que permite Pages desde un repositorio privado.

### Instalarla

Abre esa dirección en **Chrome** en el móvil → menú ⋮ → **«Instalar aplicación»** (o «Añadir a pantalla de inicio»). Queda con su icono, se abre a pantalla completa y funciona sin cobertura.

### Actualizarla

```bash
python3 actualizar.py
git add -A && git commit -m "Semana 5: peso 79,8 kg" && git push     # o súbelo por la web
```

La app mira si hay versión nueva cada vez que la abres con conexión y la usa en ese momento; sin conexión abre la última que guardó. Tus registros no se tocan al actualizar.

### Probarla en el PC antes de subirla

```bash
python3 actualizar.py --probar
```

Abre `http://localhost:8000` en Chrome: funciona como la app de verdad, instalación incluida. Abierto con doble clic, `planificacion_dieta_gym.html` sigue funcionando entero, pero no se instala (una PWA necesita https o localhost).

### El Registro y tus datos

- **Entrenar:** eliges bloque y día (salen los de hoy) y pulsas «Empezar entreno». Cada ejercicio trae sus series del plan y, al lado, lo que hiciste la última vez. Si dejas un hueco vacío y marcas ✓, usa el valor de la vez anterior. Tocar el número de la serie la cambia a calentamiento (C, no cuenta) o al fallo (F). Al marcar una serie arranca el descanso y el móvil vibra al acabar. «Terminar» la guarda y avisa de los récords.
- **Peso y carrera:** el peso del día con su media de 7 días, y cada salida a correr con su ritmo.
- **Progreso:** 1RM estimado, carga máxima y volumen por ejercicio; peso corporal; km por semana frente al plan; y series por grupo muscular esta semana frente al rango útil.
- **Historial:** todo lo registrado y la **copia de seguridad**. Los datos viven solo en el navegador del móvil: si borras los datos de Chrome o cambias de teléfono, se pierden. Exporta una copia de vez en cuando y guárdala en tu carpeta del gimnasio; «Importar copia» la restaura en cualquier móvil o en el PC.

### En el PC o en iPhone

Doble clic en `planificacion_dieta_gym.html`, o abre la dirección de GitHub Pages: en Safari, Compartir → «Añadir a pantalla de inicio».

### Qué pasa con lo que tienes marcado

El diario de Menús, el Registro y las casillas de la compra se guardan en el navegador, asociados a la **dirección** desde la que abres el archivo. Si actualizas en la misma dirección (el mismo archivo local o la misma web de GitHub Pages), se conservan. Si cambias de dirección, empiezas de cero.

### Cómo saber qué versión tienes

En el pie del archivo aparece `versión xxxxxxxx`: una huella de todo su contenido. Si cambia cualquier dato, cambia la huella.

---

## 7. La verificación

`actualizar.py` ejecuta cinco baterías de comprobaciones antes de construir nada.

**Entreno** (`ver_entreno.py`):

- Calendario continuo de 39 semanas, con cada bloque empezando en lunes.
- Volumen semanal por grupo muscular dentro de rango.
- Ninguna sesión de más de 80 minutos, abdominales incluidos.
- Tabata por debajo de 10 minutos, con una tabla por día de fuerza.
- Todos los ejercicios tienen estructura de series en los cuatro tipos de bloque.
- Carrera: regla del 10 %, un valor de km por semana, tirada de 80 minutos como máximo.
- Cargas de arranque coherentes y cada bloque de entreno enlazado a su bloque de dieta.

**Alimentos** (`ver_alimentos.py`):

- Las calorías declaradas cuadran con los macros (4/4/9, y 2 por la fibra).
- Los azúcares no pasan del carbohidrato ni las saturadas de la grasa.
- Todo alimento tiene grupo de escalado y pasillo, y valores dentro de lo posible.
- Lista de los alimentos sin datos de etiqueta y de los que se quedan en C o D.

**Platos** (`ver_platos.py`):

- Cada toma tiene platos suficientes (siete como mínimo la comida y la cena).
- Todos los platos de una toma valen lo mismo, ±12 % o ±25 kcal.
- Ninguna ración se sale de lo razonable, ni por arriba ni por abajo.
- Ningún ingrediente repetido dentro del mismo plato.
- Nota de calidad de cada plato y aviso de los que la tienen calculada a medias porque a algún ingrediente le faltan los datos de la etiqueta.

**Dieta** (`ver_menu.py`):

- Cada día cae dentro del ±5 % de su objetivo de calorías.
- Cualquier combinación de opciones que elijas se queda dentro del ±12 %.
- La media semanal cuadra con el objetivo del bloque.
- Proteína de al menos 1,8 g por kilo.
- Ninguna porción absurda (1,3 kg de patata no cuenta como comida).

**Calculadora de Menús** (`ver_calculadora.py`):

- Cada plato en su toma de siempre sale a ±5 % (o ±25 kcal) del objetivo, en todos los bloques y tipos de día.
- Ninguna ración pasa de su máximo razonable.
- Cuenta los platos que como comida piden acompañante (solo informa).
- Avisa, sin parar la construcción, de los platos que van cortos de proteína.
- Si tienes Node instalado, comprueba que `calculadora.js` y `calculadora.py` dan los mismos gramos.

**Reajuste dinámico** (`ver_plazos.py`):

- Casos fijos: semana de 5, 4, 3 y 2 sesiones, primera semana empezada a mitad, cambio de año, 9 y 10 días sin entrenar, otra actividad en vez de la sesión, sesión del reloj, cambio de actividad a media tarde, límites de la comida del día y avisos de peso.
- Aplicar y deshacer nunca cambian el registro que reciben (en JS y en Python); deshacer devuelve la fecha de inicio o las kcal a su valor anterior y deja el apunte marcado como deshecho.
- Si tienes Node instalado, comprueba que `plazos.js` y `plazos.py` dan lo mismo.

**Rutina propia y tiempos** (`ver_rutina.py`, necesita Node; sin él avisa y no prueba nada):

- Sin nada guardado el plan sale igual y la cabecera del lunes da 65-80 min.
- Tiempos editados, rutina propia, día libre y datos basura descartados.
- Plan según métricas: pide lo que falta, da «Imposible» con su reajuste y, con 2 a 5 días y 35 a 90 min, cabe en todos los objetivos y niveles. Usar y deshacer el plan.
- Ninguna función cambia lo que recibe.

**Mi semana** (`ver_semana.py`, necesita Node): pide las obligatorias que faltan, entrena los días pedidos fuera del trabajo y del sueño, reparto por objetivo, déficit moderado, comidas fuera del entreno, turno de noche, vacaciones sin gimnasio, «No como», «Imposible» con reajuste y no cambia lo que recibe.

Si algo falla verás líneas que empiezan por `FALLO` con el motivo. Puedes ejecutar cualquiera por separado para ver el informe completo:

```bash
python3 menu/ver_entreno.py
python3 menu/ver_alimentos.py
python3 menu/ver_platos.py
python3 menu/ver_menu.py
python3 menu/ver_calculadora.py
python3 menu/ver_plazos.py
python3 menu/ver_modulos.py
python3 menu/ver_rutina.py
python3 menu/ver_semana.py
```

`--forzar` construye aunque haya fallos. Úsalo solo si entiendes exactamente qué falla y por qué no importa.

---

## 8. Vinculado al proyecto «gym_dieta» de Claude

El proyecto guarda siempre la versión vigente de tres cosas:

- `claude/planificacion_dieta_gym.html` → el archivo de seis pestañas, listo para descargar desde cualquier dispositivo.
- `claude/README.md` → este manual.
- `claude/fuente_junio2027.txt` → todo el código en un solo archivo de texto.

**Cambiar algo desde Claude** es escribir en el proyecto lo que quieres, por ejemplo: «peso 80,1», «test de 5 km en 26:10» o «cambia las lentejas por alubias». Claude restaura la fuente, aplica el cambio, verifica, regenera el archivo y actualiza los tres documentos del proyecto. Tú solo descargas el nuevo `planificacion_dieta_gym.html`.

Para que Claude y tú trabajéis siempre sobre la misma versión:

**Si cambias tú algo:**

```bash
python3 actualizar.py --empaquetar
```

Genera un `fuente_junio2027.txt` nuevo. Súbelo al proyecto sustituyendo al anterior.

**Si Claude cambia algo:** descarga `fuente_junio2027.txt` del proyecto y:

```bash
python3 restaurar.py fuente_junio2027.txt
python3 actualizar.py --recalcular
```

Las cinco páginas publicadas en claude.ai **solo** se actualizan desde Claude. El archivo del móvil y GitHub Pages los controlas tú.

`python3 actualizar.py --paginas` genera también esas cinco páginas sueltas en `salida/paginas/`, por si alguna vez las quieres publicar tú. Son fragmentos pensados para claude.ai: para uso propio, usa siempre `planificacion_dieta_gym.html`.

---

## 9. Problemas frecuentes

| Qué ves | Qué pasa | Qué hacer |
|---|---|---|
| `KeyError` con el nombre de un alimento | Está en un plato pero no en `datos/alimentos.csv`, o escrito distinto | Revisa que el nombre sea idéntico, tildes incluidas |
| `datos/alimentos.csv, línea 12 (…): falta «kcal»` | Una fila incompleta | Rellena esa casilla; las de azúcares, fibra, sal y saturadas sí pueden ir vacías |
| `KeyError` con el nombre de un ejercicio | Está en `DIAS` pero no en `EJ`, o está mal escrito | Revisa que el nombre sea idéntico en los dos sitios, tildes incluidas |
| `FALLO F1: 7 semanas de kilometraje para 8 semanas de bloque` | `km` no tiene un valor por semana | Iguala la longitud de `km` a `sem` |
| `FALLO … subidas … F1s3: 12→15 km` | Subida de más del 10 % | Reparte la subida en más semanas |
| `FALLO Patata: 1345 g en B3/D` | Un plato nuevo pesa mucho más o menos que el resto y el escalado lo lleva a una porción absurda | Ajusta sus gramos base para que ronde lo mismo que los otros, o reparte el carbohidrato entre dos alimentos |
| Los botones no hacen nada en el iPhone | Lo estás abriendo desde Archivos | Usa GitHub Pages (sección 6) |
| Chrome no ofrece «Instalar aplicación» | Lo abres como archivo o Pages aún no ha publicado | Abre la dirección https de GitHub Pages y espera un par de minutos tras subirlo |
| El Registro está vacío en otro móvil o en el PC | Los datos viven en cada navegador | Historial → Exportar copia en uno, Importar copia en el otro |
| Has perdido lo que tenías marcado | Has abierto el archivo desde otra dirección | Ábrelo siempre desde el mismo sitio |
| `SyntaxError` | Falta una coma, un paréntesis o unas comillas | El error indica la línea; casi siempre es la anterior a la que señala |

---

## 10. Catálogo de alimentos (Mercadona, Lidl y Carrefour)

`docs/catalogo.json` reúne los alimentos de las tres tiendas con sus valores por 100 g. Lo usa la app para buscar alimentos sin conexión.

| Tienda | De dónde sale | Qué trae |
|---|---|---|
| Mercadona | [MercaAPI](https://mercaapi.sgn.space), una API **no oficial** y gratuita que copia la tienda online | Macros, precio, formato y código de barras |
| Lidl y Carrefour | [Open Food Facts](https://world.openfoodfacts.org), la base de datos abierta de alimentos | Macros, formato y código de barras (sin precio) |

**Se actualiza solo** cada lunes por la mañana: lo hace GitHub con `.github/workflows/catalogo.yml` y, si hay cambios, deja un commit «catálogo: actualización automática». Por eso, **antes de subir tus cambios haz `git pull`**, o el push te dará error. Si mientras tanto alguien ha subido algo, la tarea baja lo nuevo, pone encima el catálogo y lo vuelve a intentar (hasta tres veces).

Además, `.github/workflows/verificar.yml` pasa las seis verificaciones en cada subida a una rama que no sea `main` y en cada pull request, con el perfil de ejemplo. Si sale en rojo en la pestaña Actions, algo del plan no cuadra.

Para lanzarlo a mano: en GitHub, pestaña **Actions → Catálogo de alimentos → Run workflow**. O en tu PC:

```bash
python3 catalogo/actualizar_catalogo.py            # las tres tiendas (unos 10 minutos)
python3 catalogo/actualizar_catalogo.py --solo M   # solo Mercadona (unos 2 minutos)
```

Cosas que conviene saber:

- **Nunca se vacía.** Si una fuente falla o trae menos de la mitad de productos que la vez anterior, se conservan sus datos anteriores y queda anotado en `fuentes` dentro del propio archivo.
- **Datos dudosos.** Si las kcal de un producto no cuadran con sus macros (4/4/9, ±15 %), se marca como dudoso en vez de esconderlo: la app lo enseña con un aviso.
- **Open Food Facts lo rellenan usuarios.** Están los productos más escaneados de cada tienda, no todos. Lo que falte se podrá añadir desde la app con el escáner.
- Las piezas están separadas para cambiar una fuente sin tocar las demás: `catalogo/fuente_mercadona.py`, `catalogo/fuente_openFood.py`, `catalogo/comun.py` (descarga, formato y control de calidad) y `catalogo/actualizar_catalogo.py` (el que lo une todo).

---

## 11. Versiones

| Versión | Qué trae |
|---|---|
| v1.0 | Siete pestañas, menús por tipo de día, Registro y app instalable |
| v1.1 | Catálogo automático de Mercadona, Lidl y Carrefour; calorías de B1, B2 y B3 revisadas con datos de Garmin |
| v2.0 | Pestaña Menús rehecha: lista del día, calculadora de raciones, todos los platos en comida y cena, diario con peso y copia |
| v2.1 | Escáner de códigos de barras y Mis productos: nombre sugerido, etiquetas por tienda ampliables, guardado en el móvil |
| v2.2 | Base de ejercicios propia (`datos/ejercicios.csv`) con el nombre de Garmin, y animación desplegable «Cómo se hace» en El entreno |
| v2.3 | Mis platos: crear platos en la app con sus cantidades lógicas, y `actualizar.py --importar` para pasarlos a `datos/platos.csv` |
| v2.4 | Agentes de Claude: un supervisor (`CLAUDE.md`) que reparte el trabajo entre `ajustes` (Haiku), `dieta`, `entreno` y `frontend` (Sonnet), un `revisor` (Opus) que hace la segunda lectura de cada cambio, y `publicar` (Haiku), que comprueba los requisitos y prepara la subida al proyecto |
| v2.5 | Interfaz más limpia: El entreno abre en el día de hoy y en el bloque que toca (sábado y domingo se ven como descanso y puedes tocar cualquier día); fuera la pestaña Actualizar (el manual se lee aquí, en README.md; lo retirado está en `obsoleto/v2.5_pestana_actualizar/`); quitados 35 textos sobrantes de las seis pestañas. Arreglos de lógica: un yogur, leche, kéfir o skyr escaneado o del catálogo entra como lácteo (125 a 400 g) y no como base o verdura; Alubias con huevo lleva claras y las fajitas pasan a ser de ternera magra, así ya no se quedan cortas de proteína; tus métricas pasan a `datos/perfil.json` (local, no se sube); `GYM.csv` y su copia van a `obsoleto/v2.5_csv_sin_uso/` |
| v2.6 | Reajuste dinámico cuando fallas: cada día eliges qué vas a hacer (lo que toca, otro entreno del plan, otra actividad o descanso) y se recalcula la comida de lo que queda; cada semana propone repetir cargas, alargar el bloque (retrasando el final) o una semana de reentrada; avisos de ±100 kcal según el peso. Lógica en `menu/plazos.js` y `menu/plazos.py`, verificada con `menu/ver_plazos.py`. En la app: pregunta diaria, avisos y calendario plegado en El entreno, y la comida del día ajustada en Menús (lo que queda y lo apuntado después de elegir) |
| v2.7 | Un solo nombre de bloque en toda la app (B0 a B5, el de la dieta) en vez de F0 a F5 en El entreno, Registro, La teoría y Cómo funciona. Por dentro y en lo guardado en el móvil no cambia nada. El kit del turno ya no lleva bocadillos: lonchas de pavo o jamón con tortitas y frutos secos, sin montar nada. La tarea del catálogo reintenta el push si hay commits nuevos y usa checkout v5 y setup-python v6. Verificaciones automáticas en GitHub Actions |
| v3.0 | Conectividad con relojes: en Registro, vista «Reloj», lector de archivos del reloj (Garmin, Polar, Apple Watch, Suunto, Coros, Strava), métricas que faltan por pantalla, aviso de plan imposible en X días y sesiones del reloj que pasan al Registro y al calendario solo si lo confirmas (sección 12) |
| v3.1 | Lunes: remo sentado en máquina (BH Fitness L290) en vez de remo con barra y peso muerto rumano con mancuernas en vez de con barra. Viernes: sentadilla jaca en vez de sentadilla frontal. Mismas series, repeticiones y RIR. Los ejercicios antiguos quedan como sustitutos y sus registros siguen en Progreso |
| v3.2 | Corregir un día pasado y apuntar una actividad olvidada: lógica en `menu/plazos.js` y `menu/plazos.py` (`corregirDia` y `revisarAjustes`), con 18 casos nuevos en `menu/ver_plazos.py`. La comida de los días pasados no cambia y nada de lo guardado se pierde. En la app: en El entreno, calendario, al tocar un día de hoy hacia atrás sale «Cambiar» (lo que toca, otro entreno del plan, otra actividad o descanso), «Quitar» en los días corregidos y, si un ajuste de esa semana deja de hacer falta, un aviso con «Deshacer». Lo marcado sin series se ve como «marcada a mano» (`menu/a4.js`) |
| v3.3 | Vista «Reloj»: el objetivo se elige siempre en un desplegable (mejorar el 5 km, perder grasa, ganar músculo o mantenerte) y se puede cambiar cuando quieras; lo leído del reloj se guarda en el móvil y sigue ahí al recargar, con un botón «Olvidar lo leído» |
| v3.4 | En El entreno, un desplegable «¿Qué es el RIR?» explica qué es y en qué series aplica en el bloque que estás viendo. En el calendario, un día de hoy o pasado tiene los botones «Apuntar carrera» (tipo, km y minutos) y «Apuntar entreno» (la sesión del plan, con kilos y repeticiones de cada serie). Se guardan en el Registro del móvil (`carrera` y `sesiones` de `registro_v1`), igual que lo que apuntas en Registro, con la marca `cal:true`; así salen en Historial y Progreso. Lo apuntado desde el calendario se puede quitar con «Quitar»; lo demás no se toca |
| v3.5 | Frontend nuevo (base): barra inferior fija con Menús, Entreno, Registro, Compra y «Más» (La teoría y Cómo funciona), cabecera fija con el nombre de la pestaña, tarjetas redondeadas y una sola tipografía. Solo cambia el aspecto y la navegación (`menu/standalone.py`, `menu/base.css`): el contenido de cada pestaña, los cálculos y lo guardado en el móvil no cambian. Es la base que se irá puliendo hasta la app definitiva |
| v3.6 | Definición (B4) sin agresividad: suelo de 200 kcal a los recortes por peso, freno al bajar más de 0,4 kg por semana, primera semana de B4 con 250 kcal más y sin avisos de peso en las dos primeras semanas de cada bloque. Lógica en `menu/plazos.js` y `menu/plazos.py`; Menús y el calendario suman la entrada suave |
| v3.7 | Pestaña Usuario en la barra (sustituye a «Más»): perfil con nombre y correo, cifras, Progreso, Historial y Reloj salen de Registro, y las guías quedan abajo. La fecha de inicio también pasa a Usuario. En Progreso, «Últimas sesiones» con los pesos de cada ejercicio. Zoom bloqueado. Tras guardar el peso, la caja queda vacía. Claves nuevas del móvil: `usuario_v1` (nombre y correo) y `usr_vista`; el correo no sale del móvil |
| v3.8 | El calentamiento de cada día es una sola línea, «Calentamiento» y sus minutos, igual que un ejercicio (`cal_min` en `DIAS`, `menu/entreno.py`): 10 min lunes, miércoles, jueves y viernes y 15 el martes. Los ejercicios que traía pasan a `obsoleto/v3.8_calentamiento/`. Pendiente, tarea 21: definir los ejercicios del calentamiento de cada día |
| v3.9 | Tras un parón, «¿Has estado parado?» en El entreno: eliges cuántas semanas y la fecha de inicio se mueve esas semanas, así el bloque en curso se alarga y el final del ciclo se retrasa. Se puede deshacer y lo guardado no cambia (`PLAZOS.propuestaParon`, sección 3) |
| v3.9.1 | Garmin automático: con tu clave personal de Garmin, las actividades llegan solas al abrir la app (o al volver a ella), como mucho cada media hora, a través de un intermediario gratuito en Cloudflare (`servidor/garmin_worker.js`). Al Registro pasan solas las actividades desde el día en que conectas; lo anterior sirve para las métricas. Módulo `menu/garmin.js`, verificación `menu/ver_garmin.py` |
| v3.9.2 | Cualquier alimento en cualquier comida: en la lista de platos de cada toma salen también los de las demás comidas; «Añadir alimento» busca además en Open Food Facts y se puede usar con la comida ya apuntada; al crear un plato se pueden usar alimentos de tienda (catálogo, Mis productos y Open Food Facts) y ese plato se queda solo en el móvil (`menu/a2.js`, `menu/mis_platos.js`). Tus kcal, tu plan y lo ya guardado no cambian |
| v3.9.3 | Menús: varios platos en comida y cena (el **+** suma un plato al que ya tienes y la calculadora mantiene tus kcal), **Editar** en cualquier plato (en los del plan crea tu versión en Mis platos sin tocar el plan) y la **hora** de cada toma editable, guardada en el móvil (`horario_v1`). Todo en `menu/a2.js`; lo guardado antes se ve igual |
| v3.9.4 | Dieta y entreno modulares: el plan sale del código a `datos/plan_entreno.json` y `datos/plan_dieta.json` (la app generada es idéntica); «Cambiar días» en El entreno mueve sesiones entre lunes y viernes y la comida de lunes a jueves sigue a la sesión; «Qué usas» en Usuario deja usar solo entreno o solo dieta. Clave nueva del móvil: `modulos_v1` (sección 3) |
| v3.9.5 | A tu medida, en El entreno: editar los tiempos de cada día (calentamiento, descansos y minutos de carrera) con la duración prevista y aviso a partir de 80 min; crear rutinas propias y ponerlas en un día (se ven y se registran así); y crear un plan con 4 datos (días, minutos, objetivo y nivel) o un «Imposible» con qué reajustar. Todo en la clave `rutina_v1`; sin ella la app es la de siempre. Lógica en `menu/rutina.js`, verificada con `menu/ver_rutina.py` |
| v3.9.6 | Menús: **Editar plato** en uno del plan deja crear tu versión o **cambiar el original** en este móvil (`platos_plan_v1`), con vuelta a la receta del plan; las kcal del día y del entreno no cambian. La **hora** de cada toma, opcional, puede ser distinta según el día de la semana (`horario_v1.d`); sin nada apuntado salen las horas ideales del plan |
| v3.9.7 | «Cambiar días» con los 7 días: una sesión se puede pasar a cualquier día, también sábado o domingo, sin perder ninguna. La comida de cada día es la de su entreno (fuerza A, carrera B, sin sesión E; viernes y sábado, la del turno) y la app avisa de más fatiga si junta el mismo músculo en días seguidos. Reajuste con `slot` por sesión (`menu/plazos.js` y `plazos.py`); lo guardado con la v3.9.4 se sigue leyendo |
| v3.9.8 | Plan según métricas con dos variantes, con gimnasio y sin gimnasio (sesiones Casa A, B y C), y los dos planes guardados para cambiar de uno a otro; la carrera no tiene tope de 80 min (hasta 5 h); y en Menús la comida sigue a la rutina propia o al día libre del plan generado (`RUTINA.tiposSesion`) |
| v3.9.9 | El viernes y el sábado también comen según su entreno: cuatro tipos de día nuevos, F (carrera y turno), G (turno sin entreno), H (turno de 9 h y fuerza) e I (turno de 9 h y carrera), que solo salen al mover un entreno a esos días o quitarlo. Con el plan de siempre nada cambia (`datos/plan_dieta.json`, `MODULOS.tipoDieta`) |
| v4.1 | Sobre el frontend 4.0 (`frontend/`): «Mi semana», preguntas que montan la semana de lunes a domingo con entreno, horas, kcal y comidas para cualquier horario (también de noche y partido) y tres objetivos. Diseño de inicio: Agenda con el tema Noche (se cambia en Personalizar). Lógica en `menu/semana.js`, verificada con `menu/ver_semana.py` (sección 3) |
| v4.1.1 | El frontend 4.0 se publica en `docs/v4/` (dirección de la app más `v4/`) y su pantalla Hoy lee tus datos reales: sesión del día, tomas con hora, platos y kcal, y lo registrado. Solo lee: abre la app en un marco oculto y usa dos puentes de lectura, `GD.menus.dia(fecha)` al final de `menu/a2.js` y `GD.entreno.dia(fecha)` al final de `menu/a4.js`. Para cambiar o registrar, abre la app de siempre en esa pestaña. La app de siempre no cambia, el modo sin conexión no guarda la carpeta `v4/` (`menu/pwa.py`) y dentro del marco oculto no se sincroniza Garmin (`menu/a6.js`). `actualizar.py` ya ejecuta `ver_semana.py` |


## 12. Conectar el reloj (v3.0)

Se usa desde **Registro, vista «Reloj»**: eliges tu marca (te dice cómo exportar y te lleva a su web), subes uno o varios archivos, ves cuántas actividades y qué métricas salen, y con «Añadir al Registro» (pide confirmación y no duplica) pasan al Registro y al calendario. Debajo pide solo los datos que falten (se guardan en `perfil_manual_v1`) y, si el plan no cabe en los días elegidos, muestra el aviso de imposible con «Alargar a N días» o «Bajar el objetivo». No cambia nada del plan en curso.

Desde la v3.3, lo que se lee del reloj (métricas y sesiones) se guarda en el móvil con la clave `reloj_v1` y no se pierde al recargar; «Olvidar lo leído» lo borra sin tocar el Registro. El objetivo va arriba, en un desplegable siempre a la vista, y se guarda con el resto de datos escritos a mano en `perfil_manual_v1`. Ninguna de las dos claves toca `registro_v1`.

**Archivos**

| Archivo | Qué hace |
|---|---|
| `menu/conectividad.js` | Lee los archivos del reloj, saca las métricas, dice cuáles faltan, comprueba si el plan cabe en X días y prepara las sesiones para el calendario |
| `menu/conectividad.py` | Gemelo en Python de la parte de cálculo (métricas y viabilidad) para la verificación |
| `menu/ver_conectividad.py` | La verificación (abajo) |

**Cómo llegan los datos del reloj.** Salvo Garmin desde la v3.9.1 (abajo, «Garmin automático»), no hay conexión automática: el usuario elige su marca, la app le lleva a la página donde se descargan sus datos y le explica qué archivo bajar, y luego lo sube. Lee estos formatos:

| Marca | Archivo |
|---|---|
| Garmin | `.FIT` de una actividad o el CSV de la lista de actividades de Garmin Connect |
| Polar | `.TCX` o `.GPX` de Polar Flow |
| Apple Watch | `export.xml` de Apple Salud (Exportar todos los datos de salud, y descomprimir). Vale el formato de iOS 16 en adelante. Ojo: con años de datos pesa cientos de MB y puede tardar o colgar el navegador del móvil; mejor subirlo desde el PC |
| Suunto y Coros | `.FIT` |
| Strava | `activities.csv` o los `.GPX` de la descarga de la cuenta |
| Cualquier otro | `.FIT`, `.GPX`, `.TCX` o `.CSV` |

Las claves de las métricas (`peso`, `altura`, `test_5k`, `objetivo_5k`...) son las mismas que `datos/perfil.json` de la v2.5, así que el perfil se le puede pasar tal cual como datos escritos a mano.

**Qué métricas usa.** Obligatorias: edad, sexo, altura, peso, objetivo (5 km, perder, ganar o mantener), días que dura el plan y días de entreno por semana. Según el objetivo pide además el 5 km actual y el deseado, o el peso deseado. Opcionales: VO2máx, pulso en reposo y máximo, km por semana, semanas sin entrenar y actividad diaria. Cada una se busca primero en el reloj, luego se calcula si se puede (pulso máximo por la edad, VO2máx por el 5 km) y si no, se pide por pantalla. Lo escrito a mano manda sobre lo del reloj. Se rechaza (y se vuelve a pedir) lo que no es un número o se sale de lo razonable, un 5 km que no esté en mm:ss (o h:mm:ss) entre 10 y 90 minutos, y los objetivos que se contradicen: perder hasta un peso mayor que el actual, ganar hasta uno menor o un 5 km deseado más lento que el actual. Se admite la coma decimal («79,5»).

Las fechas salen en la hora local del móvil, igual que las guarda el Registro, para que una sesión a las 00:30 no caiga en el día anterior. En el CSV, la distancia se lee fila a fila: más de 300 son metros (natación de Garmin, export de Strava) y si no, kilómetros.

**Cuándo sale «Imposible hacer rutina con esas métricas en este tiempo, reajuste».** Cuando los días del plan son menos de los que hacen falta con estos ritmos máximos (en `RITMO`, iguales en el JS y el Python):

| Objetivo | Ritmo máximo |
|---|---|
| Bajar grasa | 0,7 % del peso por semana |
| Ganar músculo | 0,25 kg por semana |
| Mejorar el 5 km | 0,3 puntos de VDOT por semana |
| Si llevas 4 semanas o más parado | Se suman 4 semanas de rearranque |
| Cualquier plan | 4 semanas como mínimo |

Junto al aviso devuelve los días mínimos y lo que sí se alcanza en el tiempo elegido. Ejemplo: 5 km de 27:30 a 23:00 necesita 189 días; en 90 días lo alcanzable es 25:17 (se cuenta con semanas enteras, para que al aceptarlo el plan pase la comprobación).

**Calendario.** `sesionesCalendario()` devuelve las sesiones del reloj (fecha AAAA-MM-DD, tipo, km, minutos, pulso medio y `origen: "reloj"`). `aRegistro()` las pasa al formato del Registro (`registro_v1.carrera` y `registro_v1.sesiones` de `menu/a6.js`) y devuelve solo las nuevas: si ese día ya hay una carrera o una fuerza apuntada en la app, manda la de la app. No escribe nada: la pantalla que lo use debe preguntar antes de añadirlas.

**Pulso en directo.** `conectarPulso()` lee el pulso por Bluetooth de cualquier reloj o banda que lo emita. Solo funciona en Chrome de Android y del PC; en iPhone no.

**Verificación.** `python3 menu/ver_conectividad.py` comprueba nueve casos de viabilidad, nueve de datos mal metidos o en el límite, qué métricas se piden y, si Node está instalado, lee un archivo de prueba de cada formato y comprueba que el JS y el Python dan lo mismo. Debe acabar en «TODO OK: conectividad». De momento no forma parte de `actualizar.py`.

### Garmin automático (v3.9.1)

Las actividades de Garmin Connect llegan solas a la app, sin exportar el .FIT. Garmin no deja que una web llame a su API desde el navegador, así que hay un intermediario pequeño entre la app y Garmin.

**Cómo funciona.** Al abrir la app, y cada vez que vuelves a ella, si ha pasado media hora desde la última vez, `menu/garmin.js` pide a Garmin las actividades nuevas, el pulso en reposo (última semana) y el peso (último mes). Las métricas van a la vista «Reloj» (`reloj_v1`, sumadas a lo que ya hubieras subido en archivos). Al Registro pasan solas las carreras y fuerzas desde el día en que conectas, con `origen: "reloj"`; una carrera o una fuerza ya apuntada a mano ese día no se repite, y lo que borres del Historial no vuelve a entrar. Al revés, si Garmin ya la trajo y luego la apuntas tú, la app pregunta si es la misma: si lo es, se queda solo la tuya. Lo anterior a la conexión no entra solo: se añade con «Añadir al Registro». Con un entreno en marcha, o si estás escribiendo en el Registro, lo nuevo espera a la próxima vez que abras la app. Si Garmin no trae un dato, se queda vacío.

**Qué se guarda.** En el móvil, con la clave `garmin_v1`: la dirección del intermediario, la clave personal, el acceso de 24 horas, el día de alta, la última sincronización, las actividades de los últimos 4 meses y cuáles pasaron ya al Registro. «Desconectar Garmin» lo borra sin tocar el Registro. La clave nunca va al repositorio.

**Ponerlo en marcha (una vez).**

1. **Clave personal de Garmin.** En Garmin Connect (web), en los ajustes de la cuenta, «Personal API Key», crea una clave (de 30 días a 1 año) y guárdala: solo se ve una vez. Garmin avisa por correo una semana antes de que caduque.
2. **Intermediario.** Crea una cuenta gratis en Cloudflare, entra en Workers, «Create», «Hello World», ponle un nombre (por ejemplo `garmin-gymdiet`) y despliega. Pulsa «Edit code», sustituye todo por el contenido de `servidor/garmin_worker.js` y pulsa «Deploy». Copia la dirección que termina en `.workers.dev`.
3. **En la app.** Usuario, Reloj, Garmin: pega la dirección del intermediario y la clave, y pulsa «Conectar Garmin».

El intermediario no guarda nada: reenvía la petición a Garmin y devuelve la respuesta. Solo acepta peticiones de la app publicada (`ORIGENES`: si la publicas en otra dirección, cámbiala ahí) y solo las cuatro rutas que usa. Por eso no funciona al probar una rama en raw.githack, que es una web compartida: no metas ahí tu clave. El plan gratuito de Cloudflare permite 100.000 peticiones al día; la app hace tres o cuatro por sincronización.

**Límites.** La clave personal es solo para tus propios datos y uso no comercial. Para vender la app a otros hará falta el programa comercial de Garmin (empresa aprobada) o un agregador. Si la clave caduca, sale el aviso en la vista Reloj y basta con crear otra y pulsar «Cambiar clave».

**Verificación.** `python3 menu/ver_garmin.py` simula Garmin y el móvil (sin red ni cuenta) y comprueba la lectura, que no se inventa nada, que no se repiten actividades, la regla del día de alta y el aviso de clave caducada.

## 13. Cuentas con correo (tarea 19, pendiente)

Hoy no hay cuentas: la app es un archivo estático en GitHub Pages y todo se guarda en el móvil. El perfil de la pestaña Usuario (`usuario_v1`: nombre y correo) no sale del móvil. Esto es lo que hace falta para tener una cuenta real cuando se decida. Va unido al almacén de datos multiusuario (tarea 13).

**Qué hay que decidir antes**

| Decisión | Opciones | Propuesta |
|---|---|---|
| Quién guarda las cuentas y los datos | Un servicio gestionado (Supabase, Firebase) o un servidor propio | Servicio gestionado con los datos en la Unión Europea: no hay servidor que mantener |
| Cómo se entra | Correo con enlace de un solo uso, correo con contraseña o cuenta de Google | Enlace de un solo uso al correo: no hay contraseñas que guardar |
| Qué se sube | Todo lo guardado o solo una parte | Todo, clave por clave, tal como está en el móvil |

**Pasos**

1. Crear el proyecto en el servicio elegido, en una región de la Unión Europea, y activar la entrada por correo.
2. Crear una tabla `datos_usuario` con cuatro columnas: `usuario` (identificador de la cuenta), `clave` (nombre de la clave del móvil), `valor` (JSON) y `actualizado` (fecha). Activar la seguridad por filas para que cada cuenta solo lea y escriba sus filas. Sin esa regla no se publica.
3. Añadir `menu/cuenta.js` (un módulo aparte, sin bibliotecas: llamadas `fetch` a la API del servicio) con cuatro funciones: entrar, salir, subir y bajar. Incluirlo desde `menu/standalone.py` en la pestaña Usuario.
4. Sincronizar estas claves: `registro_v1`, `diario_v1`, `menu_extra_v1`, `mis_productos_v1`, `mis_platos_v1`, `horario_v1`, `platos_plan_v1`, `modulos_v1`, `perfil_manual_v1`, `reloj_v1` y `usuario_v1`. Antes de empezar, repasar con `grep -n "localStorage" menu/*.js` que no falte ninguna clave nueva. Las de pantalla (`app_sec`, `reg_vista`, `usr_vista`, `e_fase`, `t_fase`) se quedan en el móvil.
5. Regla al juntar móvil y nube: manda el móvil mientras no haya conexión; al conectar, por cada clave gana la más reciente, y antes de pisar nada se guarda una copia de la anterior (`<clave>_copia`). Nunca se borra lo que hay en el móvil al entrar por primera vez: se sube.
6. En la pestaña Usuario, cambiar «Añadir nombre y correo» por «Entrar con tu correo», enseñar el estado (sin cuenta, sincronizado, pendiente de subir) y un botón «Salir».
7. Añadir a `actualizar.py` una verificación de la regla del paso 5 con casos de ejemplo (gemelo en Python, como `ver_plazos.py`).

**Seguridad**

- En el repositorio solo puede ir la clave pública del servicio. La clave de administración nunca se sube.
- Limitar en el servicio los dominios desde los que se puede entrar (el de GitHub Pages).

**Legal (antes de abrirla a otras personas)**

- Peso, pulso, sueño y entrenos son datos de salud: hace falta consentimiento expreso al crear la cuenta, política de privacidad y aviso legal visibles en la app.
- Contrato de encargado del tratamiento con el servicio elegido y datos alojados en la Unión Europea.
- La persona debe poder descargar y borrar sus datos desde la app.
- Conviene que lo revise un profesional antes de admitir a terceros.

**Cómo se sabe que está bien**

- Entrar en un segundo móvil con el mismo correo y ver el mismo Historial.
- Apuntar algo sin conexión, recuperar la conexión y verlo en el otro móvil.
- Con otra cuenta no se ve nada de la primera.
- Salir de la cuenta no borra lo guardado en el móvil.

*Versión del sistema: v3.9.9, diciembre de 2026. Ciclo de 39 semanas sin fechas fijas; peso y tiempos de partida en `datos/perfil.json`.*
