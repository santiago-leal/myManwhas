# Mis Manhwas

App en React (Vite) para llevar el progreso de capítulos, con sincronización opcional vía Supabase.

## Desarrollo
1. `npm install`
2. Copia `.env.example` a `.env` y pon tu URL y clave publicable de Supabase.
3. `npm run dev`

## Publicación
Se publica en GitHub Pages con el workflow `.github/workflows/pages.yml`.
Requiere los secretos del repositorio `SUPABASE_URL` y `SUPABASE_KEY`.
