# BotSpoty - Tu DJ Virtual 🎵

Un sitio web moderno y atractivo que integra un chat bot para solicitar canciones con un marquee estilo neon que muestra las canciones reproducidas desde Google Sheets.

## Características ✨

- **Banner Musical Animado**: Diseño temático con vinilo giratorio y ondas musicales
- **Chat Bot Integrado**: Widget de n8n para solicitar canciones
- **Marquee Neon**: Pantalla estilo Spotify mostrando canciones reproducidas
- **Integración Google Sheets**: Conecta directamente con tu hoja de cálculo
- **Diseño Responsivo**: Optimizado para todos los dispositivos
- **Tema Spotify**: Colores y estética inspirados en Spotify

## Configuración de Google Sheets 🔧

### Paso 1: Hacer Público el Google Sheet
1. Ve a tu Google Sheet: [https://docs.google.com/spreadsheets/d/1h_NwlOKIedme_GatrdTVgyXBy2zo9HCTB2aVyisou48/edit](https://docs.google.com/spreadsheets/d/1h_NwlOKIedme_GatrdTVgyXBy2zo9HCTB2aVyisou48/edit)
2. Haz clic en "Compartir" (esquina superior derecha)
3. Cambia los permisos a "Cualquier usuario con el enlace puede ver"
4. Copia el enlace y pégalo en el navegador para verificar que es público

### Paso 2: Configurar la Hoja de Cálculo
1. Asegúrate de que tu Google Sheet tenga una hoja llamada "Cancion"
2. La columna A debe contener las canciones
3. Formato recomendado: "🎵 Nombre de la Canción - Artista"

### Paso 3: Verificar Funcionamiento
1. Abre el sitio web BotSpoty
2. Las canciones se cargarán automáticamente desde Google Sheets
3. Si no aparecen canciones, se mostrarán canciones de ejemplo
4. Usa el botón 🔄 para actualizar manualmente

### ⚠️ Importante
- **No se requiere autenticación**: El sistema usa la API pública de Google Sheets
- **El Google Sheet debe ser público**: De lo contrario, se mostrarán canciones de ejemplo
- **Sin configuración adicional**: El sitio funciona inmediatamente

## Estructura del Proyecto 📁

```
BotSpoty/
├── index.html          # Página principal
├── styles.css          # Estilos CSS con tema musical
├── google-sheets.js    # Integración con Google Sheets
├── tools.txt           # URL del Google Sheet
└── README.md           # Este archivo
```

## Personalización 🎨

### Colores del Chat
Los colores del chat n8n se pueden personalizar en `styles.css`:
```css
:root {
  --chat--color-primary: #1DB954;        /* Color principal */
  --chat--color-primary-shade-50: #1ed760; /* Color hover */
  --chat--message--user--background: #1DB954; /* Fondo mensajes usuario */
  --chat--message--bot--background: #f0f0f0;  /* Fondo mensajes bot */
}
```

### Velocidad del Marquee
Ajusta la velocidad en `google-sheets.js`:
```javascript
const animationDuration = Math.max(20, totalSongs * 2); // Cambia el multiplicador
```

## Funcionalidades 🚀

- **Auto-refresh**: Las canciones se actualizan automáticamente cada 5 minutos
- **Refresh Manual**: Botón para actualizar canciones manualmente
- **Fallback**: Canciones de respaldo si hay error con Google Sheets
- **Responsive**: Se adapta a móviles y tablets
- **Animaciones**: Vinilo giratorio y ondas musicales

## Uso 💻

1. Abre `index.html` en tu navegador
2. El chat bot aparecerá en la esquina inferior derecha
3. Solicita canciones usando el chat
4. Las canciones aparecerán en el marquee estilo neon
5. Usa el botón 🔄 para actualizar manualmente

## Requisitos 📋

- Navegador web moderno
- Conexión a internet
- API Key de Google Sheets (opcional, tiene fallback)

## Soporte 🆘

Si tienes problemas:
1. Verifica que tu API Key sea válida
2. Asegúrate de que el Google Sheet sea público o compartido
3. Revisa la consola del navegador para errores
4. Las canciones de respaldo se cargarán automáticamente si hay problemas

## Licencia 📄

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

---

¡Disfruta tu DJ Virtual! 🎧✨
