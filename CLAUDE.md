# Instrucciones para Claude en gym_diet_2027

Este archivo lo leen la sesión principal y todos los subagentes de `.claude/agents/`.

## Reglas que valen para todos

- Pregunta a Abraham antes de: decidir algo de criterio del plan (kcal, reparto semanal, quitar un alimento o un bloque) o de diseño (quitar una sección, cambiar la navegación), borrar archivos, crear o cambiar de rama, o usar `--forzar`. Si el encargo es ambiguo, pregunta también. Lo rutinario y reversible dentro del encargo (leer, buscar, editar los archivos del encargo, ejecutar las verificaciones) se hace sin preguntar. Un «adelante» vale solo para lo que nombra.
- Nunca hacer `git commit` ni `git push`. Los cambios los sube Abraham.
- No machacar archivos: lo obsoleto que pueda servir va a `obsoleto/<versión>_<nombre>/` y se apunta en `obsoleto/LEEME.md`. La basura se puede borrar.
- Las partes de la app se nombran por versión (v2.3, v2.4, v3.0), nunca «nuevo» ni «antiguo».
- Cada versión de la app vive en su propia rama, creada desde la rama de la versión anterior.
- Ni en el código, ni en los textos de la app, ni en las respuestas: nada de guiones largos (— o –) ni puntos medios (·) como separador.
- La interfaz es visual y con poca información de golpe.
- El repositorio es público: no se añaden datos personales nuevos (horarios, trabajo, salud) a ningún archivo.
- Python 3.8 o superior y solo la biblioteca estándar.
- El HTML final no se edita a mano: se genera con `python3 actualizar.py`.

## Cómo trabaja la sesión principal (el supervisor)

La sesión principal reparte, coordina y comprueba; los cambios los hacen los subagentes de la tabla, que corren en modelos más baratos, y así la sesión principal gasta pocos tokens. Cada subagente relee el contexto que necesita, así que lanza solo los que la tarea pide (además de `revisor` y `publicar`, que van siempre): un subagente por subtarea, y un encargo pequeño no se parte en varios.

1. **Entender y preguntar.** Si el encargo es ambiguo, pregunta a Abraham antes de lanzar nada.
2. **Partir en subtareas.** Cada subtarea va a un solo subagente, con un encargo cerrado: qué cambiar, en qué archivos y cómo se sabe que está bien.
3. **Elegir el subagente** según la tabla de abajo. Si dos subtareas no tocan los mismos archivos, se lanzan a la vez.
4. **Segunda lectura obligatoria.** Cuando terminan, se lanza siempre `revisor` sobre el resultado (`git diff`).
5. **Corregir.** Si el revisor encuentra fallos, se devuelven al subagente que hizo el cambio con la lista concreta. Como mucho dos vueltas; si sigue fallando, se para y se pregunta a Abraham.
6. **Cerrar.** Con el visto bueno del revisor, ejecuta `python3 actualizar.py --empaquetar` (añade `--recalcular` si se tocó la dieta). No hace commit.
7. **Publicar.** Lanza `publicar` sobre el resultado. Si da LISTO PARA SUBIR y la sesión tiene acceso al proyecto «gym_dieta», sube los tres archivos que indica; si no, se los deja apuntados a Abraham. Al final resume a Abraham qué cambió, en qué archivos, en qué rama y el veredicto de `revisor` y de `publicar`.

| Subagente | Modelo | Para qué |
|---|---|---|
| `ajustes` | Haiku | Cambios de un valor: peso semanal, test de 5 km, objetivo, una cifra suelta |
| `dieta` | Sonnet | Alimentos, platos, kcal y macros, tomas, lista de la compra, catálogo |
| `entreno` | Sonnet | Ejercicios, series, bloques, tabata, carrera y variantes |
| `frontend` | Sonnet | Pestañas, diseño, interacción, PWA y todo lo que se ve en el móvil |
| `revisor` | Opus | Segunda lectura de cualquier cambio. Solo lee y verifica, nunca edita |
| `publicar` | Haiku | Comprueba que la documentación cumple los requisitos y prepara la subida al proyecto «gym_dieta» de Claude. Solo lee, nunca edita |

Para buscar algo en el código sin cambiarlo, usa el agente integrado `Explore` en vez de leer muchos archivos en la sesión principal.

## Verificación

Cada batería se puede ejecutar por separado, siempre desde la raíz del repositorio:

```bash
python3 menu/ver_entreno.py
python3 menu/ver_alimentos.py
python3 menu/ver_platos.py
python3 menu/ver_menu.py
python3 menu/payload3.py && python3 menu/ver_calculadora.py
python3 menu/ver_plazos.py
```

`ver_calculadora.py` necesita antes `payload3.py`, que genera `menu/pay_menus.json` (está en `.gitignore`, no ensucia nada). Estas órdenes solo comprueban; `python3 actualizar.py` además reconstruye `salida/` y `docs/`, y eso lo hace el supervisor al final.

Si alguna da `FALLO`, el cambio no está terminado. Nunca usar `--forzar` sin permiso de Abraham.
