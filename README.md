# Torneo de enero

- **Inscripción:** la página principal.
- **Stories:** en `/stories`, con contraseña.

## Fotos de fondo

Carpeta `fondos`. Sube ahí fotos verticales (JPG, PNG o WebP) y Vercel actualiza la app en uno o dos minutos.

- `futbol-…` solo sale en fútbol, `voley-…` solo en vóley. Con otro nombre, en los dos.
- `degradados.json` guarda las parejas de colores de las fotos: `oscuro` son las sombras y `claro` las luces. `"fondo"` significa el color de fondo. Lo que se cambie en la pestaña Estilo de la app manda sobre este archivo.

## Contraseña

En Vercel: Settings → Environment Variables → `STORIES_CONTRASENA`. Después de cambiarla hay que volver a desplegar.
