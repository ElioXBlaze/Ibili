<div align="center">

# Ibili

**Bilibili en móvil, tableta y escritorio, rehecho de cero.**

[简体中文](README.md)　·　[繁中(台)](README.zh-TW.md)　·　[繁中(港)](README.zh-HK.md)　·　[English](README.en.md)　·　[日本語](README.ja.md)　·　[한국어](README.ko.md)　·　**Español**　·　[ไทย](README.th.md)　·　[Tiếng Việt](README.vi.md)　·　[Bahasa Indonesia](README.id.md)　·　[Русский](README.ru.md)

**Xi/ElioXBlaze**　·　QQ **1134860332**

**Versión actual 4.1.7** · Licencia GPL-3.0 (sin uso comercial / sin redistribución) · userscript de un solo archivo

**Enfoque de 4.1.7**: optimización de rendimiento y compatibilidad multi-entorno; sin cambios de funciones.

</div>

La versión web de Bilibili tiene todas las funciones y un teclado real; la app móvil tiene gestos fluidos y una interfaz bonita. **Ibili une ambos mundos** — no recorta ninguna capacidad de la web y añade una interfaz moderna con gestos táctiles de nivel app.

---

## Decide en 30 segundos

| | | |
|---|---|---|
| **41 niveles** de velocidad, 0.0312× a 32× | **11 idiomas** de interfaz | **30 atajos** de teclado |
| **Sin pantalla completa del sistema**, danmaku intacto | **1 archivo**, sin build ni dependencias | **0** datos enviados |

Los ajustes no abren una ventana flotante aparte: **viven dentro de la propia ventana de ajustes del sitio**, con un buscador que cubre todas las opciones.

---

## Lo mejor, primero

### ① Reproducción: teclado y velocidades, sin perder danmaku
El autoplay intenta primero con sonido; si el navegador lo bloquea, silencia y devuelve el volumen al primer toque. **41 niveles de velocidad**, 2× temporal con pulsación larga, bloqueo, cambios por paso y memoria. `F` solo reenvía el botón de «pantalla completa web» del propio sitio: la pantalla completa del sistema se intercepta siempre, porque ahí se pierden danmaku, controles y gestos. La reproducción en segundo plano y PiP se activan por detección de capacidades.

### ② Táctil: se siente como una app, no como una web
Todos los gestos se implementan en la capa web; el vídeo nunca se entrega al reproductor del sistema. Pulsación larga 2× temporal, mantener para bloquear, deslizar arriba para subir de nivel / abajo para desbloquear, mitad izquierda para brillo, mitad derecha para volumen de página; el deslizamiento horizontal se cede al avance nativo. El HUD vertical de cápsula de cristal 0–100% sigue al tema y no tapa el centro.

### ③ La portada la decides tú
El **×** inferior derecho es «no me interesa» en un toque + aviso oficial, y la tarjeta desaparece al instante. El **＋** inferior izquierdo escribe en tu lista de bloqueo y **solo actúa con el modo aprendizaje activado**. `b` triple acción en un toque, `g` modo aprendizaje, `r` refresca recomendaciones y solo confirma si las tarjetas cambiaron de verdad.

### ④ Rediseño integral, ajustes buscables
Portada, búsqueda, categorías, dinámica, espacio, ver más tarde y favoritos se reordenan juntos: barra superior y Dock, rejilla de tarjetas, fondos y desenfoque, modo de página de búsqueda. Color de tema por defecto `#22c55e`, claro / oscuro. Los ajustes **se integran por completo en la ventana nativa del sitio**, con arquitectura de tres niveles y un buscador «Buscar ajustes» que salta realmente al resultado.

### ⑤ 11 idiomas, se pregunta al abrir por primera vez
简体中文 · 繁體中文（香港）· 繁體中文（台灣）· English · 日本語 · 한국어 · Español · ไทย · Tiếng Việt · Bahasa Indonesia · Русский

Primer inicio: carrusel de bienvenida → elegir idioma → diálogo de apoyo único → nunca vuelve a aparecer solo. Se cambia cuando quieras en ajustes; al elegir se recarga una vez y vuelves a la ventana de ajustes.

> Esta capa solo gestiona los textos de la interfaz de Ibili. El idioma del sitio, los títulos de vídeo, nombres de UP y comentarios son contenido y ajustes propios de Bilibili: el script no los traduce ni los modifica.

### ⑥ Enlace directo sin marca de agua y captura de fotograma
En la página de reproducción se listan los enlaces MP4 directos sin marca de agua del vídeo actual (solo los flujos originales que la página puede reproducir). `j` captura un fotograma con un toque (detecta contaminación de canvas, lado máximo 1920).

---

## Instalación

Ibili es un **userscript de un solo archivo** que se instala en móvil, tableta y navegador de escritorio; lo único que cambia es «qué navegador + qué gestor de scripts». Usa siempre **`www.bilibili.com`** (`m.bilibili.com` solo ofrece parte de las funciones).

### iOS / iPadOS: Stay + Safari
1. Instala **Stay** desde App Store, actívalo en «Ajustes → Safari → Extensiones» y permítelo en `www.bilibili.com`;
2. Stay → Userscripts → `+` arriba a la derecha → «Importar desde enlace», pega la URL de abajo; **comprueba que el script esté activado**;
3. En Safari, «Tamaño / aA» a la izquierda de la barra → «Solicitar sitio web de escritorio», manteniendo `www.bilibili.com`;
4. Recarga Bilibili; la primera vez te pedirá elegir idioma.

### Android: Edge + Stay (recomendado) / Via (ligero)
**Opción A · Microsoft Edge + Stay**: instala **Microsoft Edge** para Android → `⋯` → «Extensiones» → entra a la tienda de extensiones, busca e instala **Stay** y actívalo. Abre Stay → Userscripts → `+` → «Importar desde enlace», pega la URL; **comprueba el interruptor del script** y activa «Sitio de escritorio / modo escritorio» en el menú de Edge; recarga.

**Opción B · Navegador Via**: instala **Via** → Ajustes → «Scripts» (en algunas versiones «Userscripts / Extensiones») → Añadir → «Importar desde enlace», pega la URL; activa el script y el «Modo escritorio / solicitar sitio de escritorio»; recarga.

> Via expone menos APIs `GM_*` que Stay. El script detecta capacidades: si falta una API, omite solo esa función, sin pantalla en blanco. La gestión de descargas o las peticiones entre sitios pueden no estar disponibles en Via; el resto funciona igual.

### Navegador de escritorio
El archivo único también funciona en Chromium / Firefox de escritorio con un gestor de userscripts (Tampermonkey / Violentmonkey, etc.); con teclado y ratón los gestos táctiles simplemente no se disparan. **Hay una edición independiente de escritorio en preparación**, orientada a teclado, ratón y pantallas anchas; se separará y publicará aparte.

### URL de importación
```
https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.user.js
```

**Estable (recomendado)**: la URL anterior solo incluye versiones oficiales, promovidas tras validarse en preview.
**Avance**: versiones oficiales + de prueba, para probar antes ↓
```
https://raw.githubusercontent.com/ElioXBlaze/Ibili/preview/Ibili.user.js
```
También puedes descargar el `Ibili.user.js` de la versión correspondiente desde [Releases](https://github.com/ElioXBlaze/Ibili/releases) e importarlo como archivo.

Metadatos: `@run-at document-start`, 11 `@match`, 11 `@connect`, 11 permisos `GM_*`; si al gestor le falta una API, degrada automáticamente sin pantalla en blanco. **Sin actualización automática**: no se declaran `@updateURL` / `@downloadURL`; para actualizar, vuelve a importar o sobrescribe el contenido. Los ajustes y el idioma elegido no se borran.

---

## Atajos de teclado

De fábrica hay **30 atajos**, todos editables en «Ajustes → Cambiar atajos», con un interruptor de «atajo exclusivo». Las 22 acciones oficiales del reproductor también se integran en el mismo sistema de teclas.

| 键 | 作用 | 键 | 作用 |
|---|---|---|---|
| `Space` | 播放 / 暂停 | `←` / `→` | 快退 / 快进 |
| `↑` / `↓` | 音量升 / 降 | `m` | 静音 |
| `f` | 网页全屏 | `Shift+F` | 切换填充方式 |
| `[` / `]` | 倍速降 / 升一档 | `b` | 一键三连 |
| `s` | 官方搜索 | `Shift+S` | 浮层搜索 |
| `d` | 弹幕开关 | `c` | 截帧 |
| `g` | 学习模式 | `t` | 宽屏模式 |

---

## Funciones completas

**Reproducción**: autoplay (con sonido → mute si se bloquea → se restaura al primer gesto), memoria de volumen, 41 velocidades, memoria de velocidad, 2× temporal, reproducción en segundo plano y PiP, enlace MP4 sin marca de agua, captura con `j`.
**Táctil**: bloqueo por pulsación larga / subir de nivel / desbloquear, brillo a la izquierda y volumen a la derecha, HUD vertical, deslizamiento horizontal cedido al avance nativo, umbrales y tiempos ajustables.
**Búsqueda**: `s` abre el buscador nativo, `Shift+S` abre la capa flotante (sugerencias, tendencias, categorías, sin navegación).
**Gestión de contenido**: triple acción en un toque, modo aprendizaje, 15 categorías bloqueadas por defecto y lista de UP, panel de categorías, × oficial «no me interesa», ＋ lista local.
**Interfaz**: rediseño integral, fondos y superposición, claro / oscuro, color de tema, Dock derecho, modo de búsqueda, desenfoque y opacidad ajustables, 11 idiomas, guía de primer inicio.
**Ingeniería y datos**: autodiagnóstico que genera y copia un registro unificado, montaje forzado del Dock, restauración de fábrica, exportación / importación de ajustes (enumera todas las claves), reelegir idioma y repetir la bienvenida.

---

## Límites conocidos

- **El volumen del sistema no es accesible desde la web**: en dispositivos Apple lo controlan las teclas físicas y el centro de control; la barra derecha ajusta la capa de volumen de la página.
- **No se puede llenar la pantalla de verdad**: barra de direcciones, pestañas y gestos inferiores son envoltorio del sistema; la web no puede ocultarlos.
- **Prioridad del sitio principal**: `www.bilibili.com` ofrece todo, `m.bilibili.com` solo una parte; en escritorio funciona, la edición independiente está en preparación.
- **PiP automático**: sin gesto del usuario Apple exige `AVPlayerViewController`, y la capa web no tiene ese interruptor; lo que no se puede hacer se indica como tal.
- **No ejecutes dos scripts de rediseño a la vez**: compartir DOM con otros scripts de portada provoca conflictos. Deja solo uno.

### Preguntas frecuentes

**¿Instalado y no responde?** Comprueba «sitio de escritorio», `www.bilibili.com` y el interruptor del gestor.**¿Volver al estado inicial?** Menú del script → «Restaurar ajustes de fábrica (borrar caché)»: borra los ajustes personalizados, exporta antes.**Al actualizar no vuelven a aparecer el selector de idioma ni el diálogo de apoyo.**

---

## Contacto

Busca **1134860332** en QQ para unirte (no se ofrece enlace de salto). Para reportar un bug, adjunta una captura y la salida del autodiagnóstico: se localiza mucho antes.

---

## Agradecimientos

- [BewlyCat](https://github.com/keleus/BewlyCat) — 4.0 换核时 UI 运行时的直接来源（1.8.5，单文件转译）。
- [BewlyBewly](https://github.com/BewlyBewly/BewlyBewly) — 页面美化与交互范式的祖源，MIT，已归档停更。
- [Bilibili-Evolved](https://github.com/the1812/Bilibili-Evolved) — 组件化思路；本项目只借鉴思路，不包含其代码。
- 以及所有在 Greasy Fork 上留下踩坑记录的 B 站脚本作者。

---

## Aviso legal

Script personal de mejora de la experiencia de navegación, sin relación con Bilibili oficial. No elude contenido de pago, no crackea, no recopila ni envía datos de uso. Las peticiones de red solo cargan recursos de la página y llaman a las API del propio Bilibili. Úsalo bajo tu responsabilidad y respeta las condiciones de la plataforma.

## Licencia y restricciones

[GPL-3.0](LICENSE) (cambiado desde MIT el 2026-11-29). **Restricciones adicionales del autor**: sin uso comercial; sin redistribución — comparte directamente el enlace a este repositorio o a Releases, no vuelvas a empaquetar, ni lo publiques en otros sitios de scripts o espejos. El texto completo prevalece en [LICENSE](LICENSE).

---

## Extensión Edge / Chromium (MV3)

Además del userscript de archivo único, el repositorio incluye un paquete MV3 listo para enviar a la tienda de complementos de Microsoft Edge:

- **[`Ibili-4.1.7-Edge-Store.zip`（Release 附件）](https://github.com/ElioXBlaze/Ibili/releases/tag/edge-4.1.7)** — `manifest.json` en la raíz del ZIP; se carga en `edge://extensions` y funciona. Fondos, imágenes de personajes, iconos y código del reproductor van dentro del paquete: sin CDN externo ni JS remoto. Incluye `_locales/` en 11 idiomas, por lo que la ficha de la tienda muestra 11 idiomas.
- **[PRIVACY.md](PRIVACY.md)** — declaración pública de privacidad que exige la página «Privacidad» de la tienda.
- **[EDGE_SUBMISSION.md](EDGE_SUBMISSION.md)** — estrategia de respuesta campo por campo para la página «Privacidad».

Al enviar: código remoto = «No», los nueve campos de uso de datos sin marcar, las tres declaraciones marcadas y la URL de privacidad apuntando al `PRIVACY.md` de este repositorio.
