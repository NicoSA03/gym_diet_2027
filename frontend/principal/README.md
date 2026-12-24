# Aplicación principal

La dirección principal de GitHub Pages sirve `docs/index.html`. Al generar la aplicación, `menu/standalone.py` llama a `menu/interfaz.py` e incorpora los estilos, iconos, colores y componentes compartidos de esta carpeta. El fichero `live.js` conecta el inicio con el diario, el registro y las rutinas de la aplicación. La PWA conserva las claves de almacenamiento existentes. Las preferencias de la interfaz se guardan en `gymdiet_4_prefs`.

Para abrir la interfaz anterior usa `?clasica=1`. Desde Perfil se puede abrir también la simulación Mi semana de `/v4/?view=week`. Los formularios de registro, peso, reloj y menús siguen siendo los originales. Para comprobar una actualización, registra una toma y una serie en un perfil de prueba, recarga la página y comprueba que las kcal y el volumen se mantienen, también sin conexión.

En **Inicio → Cambiar** puedes elegir otra sesión del plan, una actividad propia o descanso. **Entreno → Usar hoy** confirma una sesión que estabas consultando. Al comenzar una sesión distinta también se actualiza la elección. La sesión en curso tiene prioridad para que puedas continuarla. El cálculo de las comidas conserva el criterio de la calculadora y requiere un peso registrado para ajustar el objetivo. La barra es fija con Inicio, Entreno, Menús y Perfil. Perfil reúne el objetivo, el resumen de actividad de los últimos siete días, el último peso, los ajustes de entrenamiento y las secciones secundarias. Las cuatro opciones del objetivo se comparten con Reloj. Cambiarlo no sustituye la rutina sin pulsar «Usar este plan».

## Prototipo local de Gym Diet 4.0

Abre [comparar.html](comparar.html) para recorrer cuatro propuestas o [index.html](index.html) para elegir tus propios ajustes. Ambos archivos funcionan sin servidor. Conserva también la carpeta de iconos en `../icons/`.

## Propuestas

| Opción | Inicio | Tema de ejemplo |
| --- | --- | --- |
| A | Resumen con el entreno primero | Menta |
| B | Agenda por horas | Noche |
| C | Enfoque con una prioridad y accesos rápidos | Arena |
| D | Resumen con los menús primero | Océano |

El selector del comparador cambia la pantalla en las cuatro propuestas. Cada ejemplo funciona de forma independiente. Para conservar una pareja, abre la aplicación individual y pulsa Personalizar. Pulsa la muestra o el nombre del fondo y del acento para elegir tus colores. Se muestra el nombre español más cercano y se conserva el tono exacto. Puedes intercambiarlos, guardar varias parejas y volver a aplicarlas. La app deriva el resto de los colores para mantener legibles los controles. El comparador conserva los cambios solo mientras la vista permanece abierta.

Entreno y alimentación permanecen disponibles juntos. Puedes elegir qué aparece primero, el diseño de Inicio, el tamaño del texto, la densidad.

## Alcance

La vista previa se basa en la v3.9.6. Usa una semana de ejemplo de B2. Entreno muestra los ejercicios, series, objetivos de repeticiones, RIR, descansos, calentamiento y abdominales del día. Al empezar, el cronómetro y el volumen se mantienen visibles. El peso movido es la suma de kilos por repeticiones de las series marcadas, excepto calentamientos. Las carreras muestran distancia y tiempo.

En Menús se ven los ingredientes y los gramos de cada plato. La cabecera muestra en grande las kcal ingeridas y el objetivo del día. Debajo de la barra aparece cuánto falta o cuánto se ha superado el objetivo. Al editar una cantidad se recalculan los nutrientes del plato. Guardar una toma ya registrada actualiza también el total del día.

`plan.js` contiene una selección del plan, recetas y composición nutricional de la app. Las porciones iniciales son ejemplos ajustados proporcionalmente al objetivo de la toma. La integración con la calculadora completa, el perfil y las sesiones reales queda pendiente. La sesión, las series, las comidas y la compra se simulan en memoria y se reinician al recargar. El reloj muestra ejemplos sin conectar con Garmin. Solo persisten las preferencias de interfaz en `gymdiet_preview_4_prefs`.

Se mantienen separados los archivos de la vista previa y el generador que produce `docs/`. Cuando se apruebe la distribución se podrá integrar por vistas y conectar cada control a los datos del plan vigente.

## Correspondencia con la app

| Función anterior | Acceso propuesto |
| --- | --- |
| El entreno y Registro de series | Entreno, Empezar |
| Menús y registro de comidas | Menús, elegir una comida |
| Compra | Menús o Perfil, Lista de la compra |
| Peso y evolución | Progreso |
| Perfil, historial y reloj | Perfil, con una entrada por función |
| Cómo funciona y La teoría | Perfil, Ayuda |
| Calendario | Perfil, Calendario y rutinas |

## Recursos

Iconos PNG transparentes de [Google Material Icons](https://github.com/google/material-design-icons), estilo Rounded, 48 dp a doble resolución. Licencia [Apache 2.0](../icons/LICENSE). Los archivos se renombran para la interfaz y el color se aplica por CSS. Los recursos están guardados localmente para poder usar la demo sin conexión.

| Archivo | Original en Google Material Icons |
| --- | --- |
| arr.png | [navigation/arrow_forward](https://github.com/google/material-design-icons/blob/master/png/navigation/arrow_forward/materialiconsround/48dp/2x/round_arrow_forward_black_48dp.png) |
| back.png | [navigation/chevron_left](https://github.com/google/material-design-icons/blob/master/png/navigation/chevron_left/materialiconsround/48dp/2x/round_chevron_left_black_48dp.png) |
| bolt.png | [content/bolt](https://github.com/google/material-design-icons/blob/master/png/content/bolt/materialiconsround/48dp/2x/round_bolt_black_48dp.png) |
| bowl.png | [maps/ramen_dining](https://github.com/google/material-design-icons/blob/master/png/maps/ramen_dining/materialiconsround/48dp/2x/round_ramen_dining_black_48dp.png) |
| calendar.png | [action/calendar_today](https://github.com/google/material-design-icons/blob/master/png/action/calendar_today/materialiconsround/48dp/2x/round_calendar_today_black_48dp.png) |
| check.png | [navigation/check](https://github.com/google/material-design-icons/blob/master/png/navigation/check/materialiconsround/48dp/2x/round_check_black_48dp.png) |
| clock.png | [device/access_time](https://github.com/google/material-design-icons/blob/master/png/device/access_time/materialiconsround/48dp/2x/round_access_time_black_48dp.png) |
| close.png | [navigation/close](https://github.com/google/material-design-icons/blob/master/png/navigation/close/materialiconsround/48dp/2x/round_close_black_48dp.png) |
| cup.png | [places/free_breakfast](https://github.com/google/material-design-icons/blob/master/png/places/free_breakfast/materialiconsround/48dp/2x/round_free_breakfast_black_48dp.png) |
| food.png | [maps/restaurant](https://github.com/google/material-design-icons/blob/master/png/maps/restaurant/materialiconsround/48dp/2x/round_restaurant_black_48dp.png) |
| guide.png | [maps/menu_book](https://github.com/google/material-design-icons/blob/master/png/maps/menu_book/materialiconsround/48dp/2x/round_menu_book_black_48dp.png) |
| history.png | [action/history](https://github.com/google/material-design-icons/blob/master/png/action/history/materialiconsround/48dp/2x/round_history_black_48dp.png) |
| leaf.png | [action/eco](https://github.com/google/material-design-icons/blob/master/png/action/eco/materialiconsround/48dp/2x/round_eco_black_48dp.png) |
| more.png | [navigation/apps](https://github.com/google/material-design-icons/blob/master/png/navigation/apps/materialiconsround/48dp/2x/round_apps_black_48dp.png) |
| play.png | [av/play_arrow](https://github.com/google/material-design-icons/blob/master/png/av/play_arrow/materialiconsround/48dp/2x/round_play_arrow_black_48dp.png) |
| plus.png | [content/add](https://github.com/google/material-design-icons/blob/master/png/content/add/materialiconsround/48dp/2x/round_add_black_48dp.png) |
| progress.png | [action/trending_up](https://github.com/google/material-design-icons/blob/master/png/action/trending_up/materialiconsround/48dp/2x/round_trending_up_black_48dp.png) |
| record.png | [action/assignment](https://github.com/google/material-design-icons/blob/master/png/action/assignment/materialiconsround/48dp/2x/round_assignment_black_48dp.png) |
| restore.png | [action/restore](https://github.com/google/material-design-icons/blob/master/png/action/restore/materialiconsround/48dp/2x/round_restore_black_48dp.png) |
| right.png | [navigation/chevron_right](https://github.com/google/material-design-icons/blob/master/png/navigation/chevron_right/materialiconsround/48dp/2x/round_chevron_right_black_48dp.png) |
| run.png | [maps/directions_run](https://github.com/google/material-design-icons/blob/master/png/maps/directions_run/materialiconsround/48dp/2x/round_directions_run_black_48dp.png) |
| shop.png | [action/shopping_cart](https://github.com/google/material-design-icons/blob/master/png/action/shopping_cart/materialiconsround/48dp/2x/round_shopping_cart_black_48dp.png) |
| style.png | [image/tune](https://github.com/google/material-design-icons/blob/master/png/image/tune/materialiconsround/48dp/2x/round_tune_black_48dp.png) |
| sun.png | [image/wb_sunny](https://github.com/google/material-design-icons/blob/master/png/image/wb_sunny/materialiconsround/48dp/2x/round_wb_sunny_black_48dp.png) |
| today.png | [action/home](https://github.com/google/material-design-icons/blob/master/png/action/home/materialiconsround/48dp/2x/round_home_black_48dp.png) |
| train.png | [places/fitness_center](https://github.com/google/material-design-icons/blob/master/png/places/fitness_center/materialiconsround/48dp/2x/round_fitness_center_black_48dp.png) |
| user.png | [social/person](https://github.com/google/material-design-icons/blob/master/png/social/person/materialiconsround/48dp/2x/round_person_black_48dp.png) |
| watch.png | [hardware/watch](https://github.com/google/material-design-icons/blob/master/png/hardware/watch/materialiconsround/48dp/2x/round_watch_black_48dp.png) |
