# Canela Veterinaria: sitio

Front de la veterinaria (PWA). VanJS, Vite y Tailwind CSS, igual que la peluquería.

```
pnpm install
pnpm dev      # desarrollo en http://localhost:5173
pnpm build    # versión final en dist/
```

Sin `VITE_API_URL` (ver `.env.example`) funciona como muestra: las solicitudes se guardan cifradas solo en ese navegador.

## Dónde cambiar cada cosa

| Qué | Archivo |
| --- | --- |
| Nombre, teléfono, WhatsApp, dirección, horario, traslados | `src/data/clinic.js` |
| Servicios, opciones y precios | `src/data/services.js` |
| Colores y estilos | `src/styles/site.css` |
| Dibujo y gestos de Canela | `src/canela/canela.svg`, `src/canela/createCanela.js` |
| Historia al deslizar (momentos, textos y ritmo) | `src/ride/RideSection.js` |
| Calle, camioneta y Canela de perfil | `src/ride/street.js`, `vanArt.js`, `runner.js` |
| Conexión con el servidor | `src/core/api.js` |
