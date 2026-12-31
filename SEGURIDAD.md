# Revisión previa a publicación

La rama `security` parte de `main` en `d9e9598`. Su subida no despliega Pages ni actualiza el intermediario de Garmin. Probar con datos ficticios. El historial y todas las ramas del repositorio son públicos. No subir datos personales, exportaciones, credenciales ni capturas con información real. La lista de exclusiones de Git no protege archivos ya versionados.

## Alcance de la revisión

El [reel de referencia](https://www.instagram.com/reel/Dg9qRwsIzuK/) presenta veinte comprobaciones en su pantalla final. Esta tabla adapta cada una al proyecto. Una tarea pendiente impide dar por verificado ese punto.

| Nº | Comprobación | Criterio para la revisión |
|---|---|---|
| 1 | Privacidad | Explicar almacenamiento, destinatarios, conservación, contacto y derechos antes de pedir datos. |
| 2 | Términos | Validar titular, ámbito, edad, condiciones de los proveedores y licencias. |
| 3 | Secretos fuera del frontend | Ningún secreto de servicio en el código. Distinguir las claves aportadas por cada usuario. |
| 4 | HTTPS | Comprobar la opción de HTTPS obligatorio en Pages y validar los destinos de las API. |
| 5 | Cookies | Inventariar también almacenamiento local y caché. Evitar seguimiento opcional. |
| 6 | Títulos de búsqueda | Título y descripción genéricos, sin perfiles. |
| 7 | Imagen al compartir | Solo recursos de marca sin datos de usuarios. |
| 8 | Favicon | Revisar iconos web e instalación móvil. |
| 9 | Sitemap y robots.txt | Indexar solo páginas públicas revisadas. No usar robots.txt como control de acceso. |
| 10 | Texto alternativo | Revisar imágenes de ejercicios y controles con iconos. |
| 11 | Comprimir imágenes | Medir tamaño y calidad de los recursos de instalación. |
| 12 | Velocidad | Revisar primera carga, caché y modo sin conexión. |
| 13 | Contraste | Probar temas y colores personalizados. |
| 14 | Móvil | Probar zoom, pantalla estrecha, instalación y recuperación en dispositivos reales. |
| 15 | Página 404 | Ofrecer retorno seguro sin reflejar la URL ni guardar la página de error como inicio. |
| 16 | Enlaces rotos | Verificar recursos y navegación local, luego servicios externos. |
| 17 | Formularios | Validar en el cliente y repetir los controles en el servidor. |
| 18 | Antispam | Limitar abusos en el servidor. CORS por sí solo no autentica al usuario. |
| 19 | Analítica | Mantener desactivada la analítica de terceros y revisar los registros de los proveedores. |
| 20 | Acción clara | Identificar qué datos se envían antes de conectar cada integración. |

## Condiciones para publicar

- Separar una versión de ejemplo de los datos personales ya presentes en el plan y revisar el historial. Si se publicó una credencial, revocarla en origen. Cambiar la visibilidad no recupera copias ajenas.
- Separar el origen web de otras aplicaciones que compartan el dominio y comprobar qué ocurre al cambiar de dispositivo. Probar exportación y restauración antes de mover el sitio.
- Usar una cuenta de prueba autorizada para verificar Garmin, los permisos del proveedor y su uso con terceros. Revisar la distribución de imágenes, alimentos y ejercicios.
- Completar la revisión de privacidad y condiciones antes de aceptar datos de terceros. La lista del vídeo no equivale a una auditoría de seguridad.

Referencias de revisión · [OWASP y almacenamiento web](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html), [GitHub Pages y HTTPS](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https), [AEPD y cookies](https://www.aepd.es/guias/guia-cookies.pdf) y [RGPD](https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32016R0679).
