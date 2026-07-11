# AquaTrack (versión web pura)

App para registrar el agua que bebes tocando una pegatina NFC en tu botella.
100% web, sin apps que instalar desde Xcode, gratis, y todos los datos se
guardan solo en tu iPhone (localStorage del navegador) — nada se envía a
ningún servidor.

## Por qué necesita una URL (y no vale abrir el archivo local)

Apple no permite leer NFC desde JavaScript en Safari. Lo que sí hace el
propio iPhone (desde iOS 13, sin ninguna app) es **detectar automáticamente
una pegatina NFC que contenga una URL y ofrecerte abrirla en Safari**,
incluso con el móvil bloqueado. Por eso la web necesita vivir en una
dirección real (`https://...`); un archivo `file://` en tu móvil no sirve
porque las pegatillas NFC solo pueden apuntar a una URL web.

La buena noticia: alojar archivos estáticos así es gratis y el propio código
de la app (este proyecto) no necesita ningún servidor de verdad — solo un
sitio que sirva los archivos tal cual. Los datos de tu consumo de agua
nunca salen del teléfono.

## 1. Probar la interfaz en VS Code (sin subir nada todavía)

Abre la carpeta en VS Code y usa la extensión **Live Server** (o cualquier
servidor local) sobre `index.html`. Todo funciona salvo el toque NFC real
(usa el botón "Registrar manualmente").

## 2. Publicar gratis con GitHub Pages

1. Crea una cuenta gratuita en [github.com](https://github.com) si no tienes.
2. Crea un repositorio nuevo, por ejemplo `aqua-web`.
3. Sube el contenido de esta carpeta (`index.html`, `css/`, `js/`, `manifest.json`, `service-worker.js`, `icons/`) a la raíz del repositorio. Desde VS Code:
   ```bash
   cd aqua-web
   git init
   git add .
   git commit -m "AquaTrack"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/aqua-web.git
   git push -u origin main
   ```
4. En GitHub: Settings → Pages → Source → selecciona la rama `main` y carpeta `/root` → Save.
5. En 1-2 minutos tu web estará en:
   `https://TU_USUARIO.github.io/aqua-web/`

   (Alternativa sin usar git: arrastra la carpeta a [app.netlify.com/drop](https://app.netlify.com/drop) — también gratis, y te da una URL al instante.)

## 3. Instalarla en tu iPhone como una app

1. Abre esa URL en Safari.
2. Botón compartir → **"Añadir a pantalla de inicio"**.
3. Se queda como un icono más, a pantalla completa, sin barra de Safari.

## 4. Escribir la pegatina NFC

1. Descarga la app gratuita **"NFC Tools"** del App Store.
2. Pestaña "Escribir" → Añadir un registro → **URL/URI**.
3. Escribe tu URL añadiendo `?tap=1` al final, por ejemplo:
   `https://TU_USUARIO.github.io/aqua-web/?tap=1`
4. Acerca el iPhone a la pegatina NFC (NTAG213/215/216) y pulsa escribir.

Listo: cada vez que toques la pegatina, iOS mostrará una notificación para
abrir esa web (o la abrirá directamente si ya la tienes instalada desde la
pantalla de inicio y el sistema la reconoce), y la app sumará
automáticamente tu cantidad configurada.

> Nota real sobre el comportamiento de iOS: el toque NFC en segundo plano
> abre la URL en Safari (o vía notificación), no obliga a "abrir la app
> instalada" — es una particularidad de iOS con la que no se puede hacer
> más desde una web. Aun así, como los datos viven en el localStorage de
> Safari y la PWA instalada usa el mismo motor, el registro se guarda igual.
> Si Safari se abre en vez de la app instalada, simplemente verás la misma
> interfaz en una pestaña normal — el dato se registra igual.

## Estructura

```
aqua-web/
├── index.html
├── manifest.json
├── service-worker.js
├── css/style.css
├── icons/
│   ├── icon-180.png
│   ├── icon-192.png
│   └── icon-512.png
└── js/
    ├── app.js       # UI + detección del toque NFC (?tap=1)
    ├── storage.js    # persistencia en localStorage
    └── stats.js      # cálculo de totales y medias
```

## Privacidad

Cero backend, cero cuentas, cero analítica. Todo el historial vive en el
almacenamiento local de Safari en tu iPhone. Si borras los datos de
navegación de ese sitio, se pierde el historial (no hay copia en ningún
otro sitio).
