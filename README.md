# Canela Veterinaria: sitio

Front de la veterinaria (PWA). VanJS, Vite y Tailwind CSS, igual que la peluquería.

```
pnpm install
pnpm dev      # desarrollo en http://localhost:5173
pnpm build    # versión final en dist/
```

El panel del dueño está en `/admin`. Es una muestra: la contraseña está en `src/admin/session.js` (no protege nada hasta que exista el servidor) y lo que se guarda solo cambia en ese navegador.

Sin `VITE_API_URL` (ver `.env.example`) funciona como muestra: las solicitudes se guardan cifradas solo en ese navegador.

## Dónde cambiar cada cosa

| Qué | Archivo |
| --- | --- |
| Valores iniciales: nombre, contacto, horario, traslados, colores | `src/data/clinic.js` |
| Valores iniciales: servicios, opciones y precios | `src/data/services.js` |
| Colores y estilos | `src/styles/site.css` |
| Dibujo y gestos de Canela | `src/canela/canela.svg`, `src/canela/createCanela.js` |
| Historia al deslizar (momentos, textos y ritmo) | `src/ride/RideSection.js` |
| Calle, camioneta y Canela de perfil | `src/ride/street.js`, `vanArt.js`, `runner.js` |
| Panel: citas | `src/admin/appointments/` |
| Panel: servicios, negocio y apariencia | `src/admin/site/` |
| Conexión con el servidor | `src/core/api.js` |
