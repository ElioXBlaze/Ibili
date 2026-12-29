<div align="center">

# Ibili

**Mejora reproducción, apariencia, búsqueda y control del feed en `www.bilibili.com`, en móvil, tableta y escritorio.**

[简体中文](README.md)　·　[繁中(台)](README.zh-TW.md)　·　[繁中(港)](README.zh-HK.md)　·　[English](README.en.md)　·　[日本語](README.ja.md)　·　[한국어](README.ko.md)　·　**Español**　·　[ไทย](README.th.md)　·　[Tiếng Việt](README.vi.md)　·　[Bahasa Indonesia](README.id.md)　·　[Русский](README.ru.md)

**Xi/ElioXBlaze**　·　QQ **1134860332**

**Estable más reciente: ver `@version` / Releases** · código GPL-3.0 · mascota © ElioXBlaze, prohibido republicar o crear derivados sin permiso por escrito · userscript de un solo archivo

> Formal versions ship on both `main` and `preview`; test builds ship on `preview` only. Each channel updates independently; see [Versioning](docs/versioning.md).

</div>

## Nuestra mascota · Aierlisi（Iris）

<p align="center"><img src="https://raw.githubusercontent.com/ElioXBlaze/Ibili/stable-version-source/assets/scenes/full/moonlight.jpg" alt="Iris" width="720"></p>

> Aierlisi · Agua bajo la luna (también el fondo predeterminado de la búsqueda)


No es una pegatina. Es la ternura pequeña y terca que este proyecto quiso cuidar desde el principio.

Una coleta baja color plata ahumada cae sobre su hombro: raíz ceniza, puntas que se derriten del oro al carmesí. Mechones cortos junto al rostro, orejas puntiagudas pequeñas y pegadas al cabello. Sus ojos humanos son redondos y de distinto color — izquierdo azul hielo, derecho oro cálido — y solo un instante, al activar su habilidad, la pupila derecha se vuelve vertical. Blusa marinera blanca de manga corta, falda plisada azul claro, calcetines altos, zapatos con hebilla y esa horquilla azul pálido, casi invisible, siempre en su sitio.

Su madre es dragón, su padre elfo. La mitad dragón vive en las puntas oro-carmesí, el oro cálido del ojo derecho y la leve redondez de los hombros; la mitad elfa le da la cintura fina, las orejas cortas y la raíz ceniza. Ninguna venció. En nuestro mundo pertenece a un episodio escolar: un pasillo, la fila junto a la ventana, la lámpara aún encendida después de clase; levanta la vista un momento y vuelve al libro. Tiene todos los pequeños defectos humanos —timidez, torpeza, esconderse, quebrarse— y también lo mejor: ternura, bondad, un coraje inocente y la terquedad de intentarlo una vez más. Por eso aparece cuando quieres que te dejen tranquilo: la tarjeta del modo enfoque, el instante en que se ilumina la barra de búsqueda. Perfil completo: [docs/iris.md](docs/iris.md).

> © ElioXBlaze (晞 / Xi). El texto del personaje, las hojas de modelo y todas las ilustraciones pertenecen al autor; prohibido reproducir, adaptar o crear obras derivadas sin permiso por escrito. [docs/copyright.md](docs/copyright.md)
> Fuente única y oficial de su ficha, hojas de modelo y licencia: [Iris Aierlisi](https://github.com/ElioXBlaze/Iris-Aierlisi) (licencia propietaria · todos los derechos reservados). Ibili cuenta con el **permiso escrito completo** del autor: uso, adaptación, obra derivada, redistribución, sublicencia y uso comercial, sin límite de piezas, categorías o canales.
## Qué hace Ibili

Ibili se distribuye como un único `.user.js` o como extensión MV3 de escritorio: elige una de las dos. Todos los ajustes viven en la propia ventana de ajustes de Bilibili, se guardan solo en el dispositivo y no se recopilan datos.

| | | |
|---|---|---|---|
| **35** velocidades, 1/180×–32× | **11** idiomas, incluida la UI del sitio | **30** atajos reasignables |
| **Sin pantalla completa del sistema**, danmaku intacto | **Búsqueda en página**, sin navegación | **0** datos enviados |
| **Userscript / extensión**, elige uno | **Dos canales** independientes | **Claro / oscuro / color de tema** |

### ① Reproducción: teclado, velocidad y danmaku a la vez

El autoplay intenta con sonido, silencia solo si el navegador lo bloquea y lo recupera en el primer gesto. Velocidades, pulsación larga, pasos, memoria y tasas personalizadas comparten una tabla usada por teclado, táctil, menús nativos y ajustes. `f` solo reenvía el botón de «pantalla completa web» de Bilibili: el fullscreen del sistema pierde danmaku, barra de controles y gestos. `Shift+F` cambia el modo de relleno. La reproducción en segundo plano y PiP siguen la detección de capacidades y lo indican si no están disponibles.

### ② Táctil: gestos en la capa web

Pulsación larga para 2× temporal y bloqueo, deslizar arriba para subir de nivel / abajo para desbloquear, mitad izquierda para brillo, mitad derecha para el volumen de la página; el deslizamiento horizontal se cede al avance nativo. Dos HUD verticales 0–100% siguen el tema y dejan la imagen despejada. Umbrales, seguimiento y duración del bloqueo son ajustables, con opción de volver al tacto anterior.

### ③ Portada y control de contenido

El **×** inferior derecho ejecuta la entrada oficial «no me interesa» y quita la tarjeta al instante; el **＋** inferior izquierdo escribe en una lista local que solo actúa con el modo enfoque activado. `y` triple acción, `l` modo enfoque, `,` actualización que verifica que las tarjetas cambiaron. 15 categorías bloqueables, lista de mid de UP y panel de categorías están en ajustes.

### ④ Apariencia y ajustes

Portada, búsqueda, categorías, dinámica, espacio, ver más tarde y favoritos comparten un sistema de disposición: barra superior y Dock, rejilla de tarjetas, fondos, cristal esmerilado y modo de página de búsqueda se ajustan por separado. Los ajustes están integrados en la ventana nativa del sitio, con tres niveles y un buscador que encuentra cada opción y navega hasta ella. El modo oscuro admite horario claro, oscuro solo en la página de vídeo y fondos distintos; el anillo de color del tema deriva la paleta de controles y tiñe 34 iconos.

### ⑤ Once idiomas

Se pregunta una vez al iniciar y se cambia cuando quieras en ajustes; chino simplificado e inglés van embebidos, los otros nueve se descargan bajo demanda y se cachean. Los diccionarios cubren ajustes, menús, 151 cadenas de la UI del sitio y 118 frases de avisos en cuatro capas DOM, excluyendo solo UGC como títulos / nombres de UP / comentarios. El diccionario grande de UI para ko / th / vi / id sigue siendo copia en inglés, sin afectar a ajustes ni menús.

### ⑥ Enlaces directos y captura

La página de reproducción lista los enlaces MP4 sin marca de agua que el vídeo puede reproducir; `j` captura un fotograma (sonda de contaminación de canvas, lado máximo 1920). La descarga se delega al gestor de userscripts, sin eludir permisos de la página.

### ⑦ Beneficios VIP

Avisos y reclamación automática de cupones B-coin, experiencia diaria de VIP automática, estado de membresía y notificaciones en una página; solo endpoints oficiales de Bilibili, cada uno con su interruptor.

### ⑧ Búsqueda, ajustes finos y datos

`s` abre el buscador nativo, `Shift+S` un panel con sugerencias / tendencias / categorías. Balance de volumen local, rotación / espejo / sincronía A-V, luz ambiental, comentarios y feed clásico, organizador de favoritos, región IP, opciones de compatibilidad y copia de ajustes tienen cada uno su interruptor: nada agrupado, nada activado por defecto.

---

## Instalación

<!-- IB_INSTALL_CHOOSER -->

Ibili tiene dos vías de instalación porque los dos paquetes se instalan de forma distinta: el **userscript es un único archivo `.user.js`** que se carga con un gestor de userscripts (Tampermonkey / Stay / Via), igual que cualquier script de Tampermonkey, y funciona en móvil, tableta y escritorio; la **extensión es un paquete MV3** (`.crx` / `.zip`) que se carga como extensión en Edge / Chrome de escritorio. No dependen entre sí, elige una; las funciones se recortan según la plataforma. Abre siempre **`www.bilibili.com`** (sitio de escritorio); `m.bilibili.com` solo expone parte de las funciones.

| Botón / formato | Entorno | Tutorial |
|---|---|---|
| `.user.js` estable | Móvil / tableta / navegador de escritorio + gestor de userscripts (Stay / Tampermonkey / Violentmonkey) | Tutoriales del userscript: iOS / iPadOS, Android, escritorio |
| `.user.js` preview | Los mismos dispositivos; para probar antes las novedades y ayudar con las pruebas | Los mismos tutoriales; bloque de canal de pruebas al final |
| `.crx` sideload | Edge / Chrome de escritorio en Windows / macOS, con Modo de desarrollador | Tutorial de la extensión: Edge / Chrome de escritorio |
| `.zip` para la tienda | Solo para envío y revisión en la tienda, no para instalar a mano | Tutorial de la extensión: escritorio (notas del adjunto) |

### Userscript (único `.user.js`)

#### Botones y URL de suscripción

> **Desarrolladores y quienes ayuden a probar: elijan PREVIEW.** El canal estable solo recibe versiones finales; las de prueba salen solo en preview. Ambos canales se actualizan por separado y nunca se mezclan.

Tres tipos de control: `SOURCE` abre el texto del script (algunas extensiones del navegador pueden instalar un script desde el código); `DOWNLOAD` obtiene el `.user.js` para «Importar desde archivo» del gestor; los dos cuadros de texto de abajo son URL de suscripción — pulsa el botón de copiar de la esquina superior derecha, pega en «Importar desde enlace» y el gestor consultará `@updateURL` después. En cada fila, preview a la izquierda y estable a la derecha: preview = oficiales + de prueba, estable = solo oficiales.

<p align="center">
  <a href="https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.preview.user.js"><img src="docs/assets/badges/btn-preview-source.svg" alt="btn-preview-source.svg" height="52"></a>
  <a href="https://github.com/ElioXBlaze/Ibili/releases/download/preview-v4.3.9.1/Ibili.user.js"><img src="docs/assets/badges/btn-preview-download.svg" alt="btn-preview-download.svg" height="52"></a>
</p>

<p align="center">
  <a href="https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.user.js"><img src="docs/assets/badges/btn-stable-source.svg" alt="btn-stable-source.svg" height="52"></a>
  <a href="https://github.com/ElioXBlaze/Ibili/releases/latest/download/Ibili.user.js"><img src="docs/assets/badges/btn-stable-download.svg" alt="btn-stable-download.svg" height="52"></a>
</p>

URL de suscripción estable (recomendada)

```
https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.user.js
```

URL de suscripción preview (oficiales + de prueba)

```
https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.preview.user.js
```

**Elige según objetivo** (qué botón instala cada versión)

1. **Versión oficial, el gestor admite importar por URL** → copia el cuadro «URL de suscripción estable» → «Importar desde enlace»; después se actualiza solo.
2. **Versión oficial, quieres el archivo** → pulsa `STABLE · DOWNLOAD` → `Ibili.user.js` → «Importar desde archivo».
3. **Una extensión puede instalar desde el código** → pulsa `STABLE · SOURCE` y pásale el código abierto.
4. **Probar novedades o ayudar con las pruebas** → copia el cuadro «URL de suscripción preview» o pulsa `PREVIEW · DOWNLOAD`; las versiones de prueba solo están aquí.
5. **Solo leer el código** → los dos `SOURCE` son el texto de preview y estable.

#### iOS / iPadOS: Stay + Safari

> Primero consigue una URL o un archivo con «Elige según objetivo» de arriba y sigue estos pasos.

1. Instala **Stay** desde App Store, actívalo en «Ajustes → Safari → Extensiones» y permítelo en `www.bilibili.com`;
2. Stay → Userscripts → `+` arriba a la derecha → «Importar desde enlace», pega la URL de «Botones y URL de suscripción»; **comprueba que el script esté activado**;
3. En Safari, «Tamaño / aA» a la izquierda de la barra → «Solicitar sitio web de escritorio», manteniendo `www.bilibili.com`;
4. Recarga Bilibili; la primera vez te pedirá elegir idioma.

#### Android: Edge + Stay (recomendado) / Via (ligero)

> Primero consigue una URL o un archivo con «Elige según objetivo» de arriba y sigue estos pasos.

**Opción A · Microsoft Edge + Stay**: instala **Microsoft Edge** para Android → `⋯` → «Extensiones» → entra a la tienda de extensiones, busca e instala **Stay** y actívalo. Abre Stay → Userscripts → `+` → «Importar desde enlace», pega la URL de «Botones y URL de suscripción»; **comprueba el interruptor del script** y activa «Sitio de escritorio / modo escritorio» en el menú de Edge; recarga.

**Opción B · Navegador Via**: instala **Via** → Ajustes → «Scripts» (en algunas versiones «Userscripts / Extensiones») → Añadir → «Importar desde enlace», pega la URL de «Botones y URL de suscripción»; activa el script y el «Modo escritorio / solicitar sitio de escritorio»; recarga.

> Via expone menos APIs `GM_*` que Stay. El script detecta capacidades: si falta una API, omite solo esa función, sin pantalla en blanco. La gestión de descargas o las peticiones entre sitios pueden no estar disponibles en Via; el resto funciona igual.

#### Navegador de escritorio

> Primero usa «Elige según objetivo» de arriba; en escritorio también puedes usar la extensión de la siguiente sección.

El archivo único también funciona en Chromium / Firefox de escritorio con un gestor de userscripts (Tampermonkey / Violentmonkey, etc.);  Con teclado y ratón no se activan los gestos táctiles. Para la versión empaquetada, véase la siguiente sección.

### Extensión (paquete MV3)

#### Botones

<p align="center">
  <a href="https://github.com/ElioXBlaze/Ibili/releases/download/dist-v4.3.4.0/Ibili-4.3.4.0.crx"><img src="docs/assets/badges/btn-crx-download.svg" alt="btn-crx-download.svg" height="52"></a>
  <a href="https://github.com/ElioXBlaze/Ibili/releases/download/dist-v4.3.4.0/Ibili-4.3.4.0-Extension-Store.zip"><img src="docs/assets/badges/btn-zip-download.svg" alt="btn-zip-download.svg" height="52"></a>
</p>

Ambos botones son enlaces directos a adjuntos de Release: `CRX · DOWNLOAD` es el paquete de sideload y `ZIP · DOWNLOAD` el paquete para la tienda (**no para instalar a mano**). La instalación manual solo usa el CRX: descárgalo, activa el modo de desarrollador, renombra `.crx` a `.zip`, extrae en una carpeta fija y usa «Cargar extensión descomprimida» sobre la carpeta con `manifest.json`. Un CRX autofirmado no se actualiza solo; hay que descargarlo y recargarlo en cada versión.

#### Edge / Chrome de escritorio: CRX

<!-- IB_CRX_INSTALL -->
La extensión es un paquete MV3 independiente. Descarga `Ibili-<V>.crx` de la release `dist-v<V>` en la rama `dist`; `Ibili-<V>-Extension-Store.zip` es el paquete para la tienda, no para instalar a mano. `<V>` es el número de versión de cuatro partes que aparece en la página de la release.

1. Abre `edge://extensions` (Edge) o `chrome://extensions` (Chrome) y activa **Modo de desarrollador**;
2. La vía fiable: renombra `.crx` a `.zip`, extráelo en una carpeta fija y usa **Cargar extensión descomprimida** seleccionando la carpeta con `manifest.json`. Chrome reciente (116+) y las versiones equivalentes de Edge en Windows / macOS bloquean arrastrar un `.crx` local a la página de extensiones; arrastrar solo funciona en versiones antiguas o algunas plataformas, y Edge además requiere "Permitir extensiones de otras tiendas";
3. Acepta el aviso y recarga Bilibili. Un CRX autofirmado tiene un ID distinto del que asigna la tienda: sirve solo para sideload / alojamiento propio, no se actualiza solo y cada versión nueva hay que descargarla y volver a cargarla;
4. Chrome puede mostrar "Desactivar extensiones del modo desarrollador" en cada inicio; si pulsas desactivar la extensión se apaga, así que elige conservarla. Edge tolera mejor los CRX firmados localmente y suele mantenerlos activos tras reiniciar.

#### Edge / Chrome móvil: no compatible

> **No uses CRX en Edge móvil.** Edge estable para Android admite extensiones desde v134 (marzo de 2025), pero solo un conjunto pequeño seleccionado por Microsoft; Ibili no está en él. Solo Edge Canary / Beta exponen las opciones de desarrollador ocultas (Configuración → Acerca de Microsoft Edge → tocar varias veces el número de compilación → Opciones de desarrollador → "Extension install by crx") que permiten sideloading. Es una vía experimental: la tarjeta puede aparecer y la página no cambiar, la llamada "instalación falsa". Entre las causas conocidas están la falta de soporte para modificar la interfaz del navegador, barras personalizadas o atajos, los service workers en segundo plano que Android cierra por memoria, y los permisos o el acceso a sitios limitados. Este paquete ronda los 19 MB (24 imágenes y 11 paquetes de idioma incluidos), bastante más que una extensión móvil habitual, pero achacarlo al tamaño es solo una hipótesis no confirmada punto por punto. Chrome para Android no admite extensiones. **En móvil y tableta, instala el userscript (Stay / Via); el CRX no es una vía de instalación móvil.**

### Enlaces y suscripciones

Las URL de suscripción están junto a los botones del userscript; aquí solo va la regla de canales: cada canal declara su propio `@updateURL` / `@downloadURL`, así que tu gestor solo consulta la URL que suscribiste. Los enlaces no se repiten en otro sitio.

Metadatos: `@run-at document-start` y las declaraciones `@match` / `@connect` / `GM_*` de la cabecera del script (consulta la cabecera para la lista vigente). Si al gestor le falta una API, degrada automáticamente sin pantalla en blanco.

<!-- IB_TEST_CHANNEL -->
> **Actualización automática independiente**: cada canal declara su propio `@updateURL` / `@downloadURL`; tu gestor solo consulta la URL que suscribiste, sin mezclar canales.
> **¿Quieres probar las novedades?** Los testers usan los dos botones PREVIEW o la URL de suscripción preview de «Botones y URL de suscripción» (la estable solo recibe versiones finales).
> La regla de versiones está en [docs/versioning.md](docs/versioning.md); la versión actual es la que declara `@version`, no un número fijo en este texto.
> Informa de fallos en el grupo QQ **1134860332** con captura y autodiagnóstico.

---
## Atajos de teclado

De fábrica hay **30 atajos**, todos reasignables en «Ajustes → Asignación de teclas», con un interruptor de «atajo exclusivo» (captura en window + `stopImmediatePropagation`). Las 22 acciones oficiales del reproductor también se integran en el mismo sistema: reasignación, resumen de conflictos y evitar colisiones comparten una sola fuente de verdad.

| Tecla | Acción | Tecla | Acción |
|---|---|---|---|
| `Space` | Reproducir / pausar | `←` / `→` | Retroceder / avanzar |
| `↑` / `↓` | Subir / bajar volumen | `m` | Silenciar |
| `-` / `=` | Bajar / subir un nivel de velocidad | `,` | Actualizar recomendaciones |
| `f` | Pantalla completa web | `Shift+F` | Cambiar modo de relleno |
| `Shift+R` | Restablecer pantalla completa | `t` | Modo ancho |
| `【` / `】` | Parte anterior / siguiente | `Shift+!` / `Shift+@` | Preajuste de velocidad 1 / 2 |
| `d` | Activar / desactivar danmaku | `u` | Entrada / preajuste de danmaku |
| `s` | Búsqueda nativa | `Shift+S` | Panel de búsqueda flotante |
| `y` | Triple acción en un toque (confirmar / sustituir) | `r` | Triple acción con pulsación larga |
| `q` | Me gusta | `w` | Monedas |
| `e` | Favoritos | `g` | Seguir |
| `j` | Captura de fotograma | `x` | Ventana pequeña / PiP |
| `l` | Modo enfoque | | |

El panel `Shift+S` incluye sugerencias, tendencias y categorías sin navegación; `s` cede el cursor al buscador nativo de Bilibili. Pantalla completa con triple toque, barra de volumen por teclado y brillo fluido tienen un interruptor propio en «Gestos / Reproducción y volumen», y el modo fluido puede volver al tacto anterior cuando quieras.

---

## Funciones completas

**Reproducción**: autoplay (con sonido → mute si se bloquea → se restaura al primer gesto), memoria de volumen, 35 velocidades, memoria de velocidad, 2× temporal, reproducción en segundo plano y PiP, enlace MP4 sin marca de agua, captura con `j`.
**Táctil**: bloqueo por pulsación larga / subir de nivel / desbloquear, brillo a la izquierda y volumen a la derecha, HUD vertical, deslizamiento horizontal cedido al avance nativo, umbrales y tiempos ajustables.
**Búsqueda**: `s` abre el buscador nativo, `Shift+S` abre la capa flotante (sugerencias, tendencias, categorías, sin navegación).
**Gestión de contenido**: triple acción en un toque, modo aprendizaje, 15 categorías bloqueadas por defecto y lista de UP, panel de categorías, × oficial «no me interesa», ＋ lista local.
**Interfaz**: rediseño integral, fondos y superposición, claro / oscuro, color de tema, Dock derecho, modo de búsqueda, desenfoque y opacidad ajustables, 11 idiomas, guía de primer inicio.El modo oscuro añade horario claro, oscuro solo en vídeo, color base y fondos separados; el anillo de tema deriva los colores de controles, con desenfoque, indicador líquido y animación del Dock como conmutadores aparte.
**Ingeniería y datos**: autodiagnóstico que genera y copia un registro unificado, montaje forzado del Dock, restauración de fábrica, exportación / importación de ajustes (enumera todas las claves), reelegir idioma y repetir la bienvenida.

---

### Funciones añadidas

- **Beneficios VIP**: recordatorio / cobro automático de cupones B-coin, cobro automático de la XP diaria de VIP, estado de membresía y notificaciones (solo endpoints oficiales, activables por separado).
- **Reproductor**: equilibrado de sonoridad local, rotación / espejo / sincronización audio-vídeo, luz ambiental que sigue la imagen.
- **Navegación**: mejora de comentarios, módulos y filtros de la página de dynamic original, organizador de favoritos con sincronización tras la triple acción.
- **Compatibilidad**: historial de inicio original, búsqueda despersonalizada, bloqueo de anuncios, limpieza de enlaces.
- **Recursos**: cero CDN de terceros, módulos de ramas de origen almacenados localmente, caché a nivel de contenedor (localStorage / IndexedDB), una comprobación ETag silenciosa al iniciar, 34 SVG en línea unificados.
- **Velocidad y atajos**: 35 niveles de 1/180× a 32× con una sola fuente de verdad; `j` captura, `l` modo enfoque, `,` actualiza recomendaciones. Los atajos siguen la página de ajustes y la tabla por defecto del script.

## Límites conocidos

- **El volumen del sistema no es accesible desde la web**: en dispositivos Apple lo controlan las teclas físicas y el centro de control; la barra derecha ajusta la capa de volumen de la página.
- **No se puede llenar la pantalla de verdad**: barra de direcciones, pestañas y gestos inferiores son envoltorio del sistema; la web no puede ocultarlos.
- **Prioridad del sitio principal**: `www.bilibili.com` ofrece todo, `m.bilibili.com` solo una parte; en escritorio usa el userscript o la edición extensión (ver Instalación).
- **Límite de idioma**: las cadenas de la UI del sitio y los avisos están cubiertos por los diccionarios de 11 idiomas; el UGC (títulos / nombres de UP / comentarios) no lo decide el script y nunca se reescriben los segmentos de idioma de la URL. El diccionario grande de UI para ko / th / vi / id sigue siendo copia en inglés.
- **PiP automático**: sin gesto del usuario Apple exige `AVPlayerViewController`, y la capa web no tiene ese interruptor; lo que no se puede hacer se indica como tal.
- **No ejecutes dos scripts de rediseño a la vez**: compartir DOM con otros scripts de portada provoca conflictos. Deja solo uno.

### Preguntas frecuentes

**¿Instalado y no responde?** Comprueba «sitio de escritorio», `www.bilibili.com` y el interruptor del gestor.**¿Volver al estado inicial?** Menú del script → «Restaurar ajustes de fábrica (borrar caché)»: borra los ajustes personalizados, exporta antes.**Al actualizar no vuelven a aparecer el selector de idioma ni el diálogo de apoyo.**

---

## Contacto

Busca **1134860332** en QQ para unirte (no se ofrece enlace de salto). Para reportar un bug, adjunta una captura y la salida del autodiagnóstico: se localiza mucho antes.

---

## Agradecimientos

- [BewlyCat](https://github.com/keleus/BewlyCat) — 界面与交互设计参考项目。
- [BewlyBewly](https://github.com/BewlyBewly/BewlyBewly) — 页面美化与交互范式参考，MIT。
- [Bilibili-Evolved](https://github.com/the1812/Bilibili-Evolved) — 组件化设计思路参考。
- 以及所有在 Greasy Fork 上留下踩坑记录的 B 站脚本作者。

---

## Aviso legal

Script personal de mejora de la experiencia de navegación, sin relación con Bilibili oficial. No elude contenido de pago, no crackea, no recopila ni envía datos de uso. Las peticiones de red solo cargan recursos de la página y llaman a las API del propio Bilibili. Úsalo bajo tu responsabilidad y respeta las condiciones de la plataforma.

## Licencia y restricciones

[GPL-3.0](LICENSE) (cambiado desde MIT el 2026-11-29). **Restricciones adicionales del autor**: sin uso comercial; sin redistribución — comparte directamente el enlace a este repositorio o a Releases, no vuelvas a empaquetar, ni lo publiques en otros sitios de scripts o espejos. El texto completo prevalece en [LICENSE](LICENSE).

---

> El personaje «Aierlisi（Iris）» —su texto e ilustraciones— queda fuera de la licencia del código; sin permiso por escrito no se permite republicar ni crear derivados. [docs/copyright.md](docs/copyright.md) —— [proyecto Iris: titularidad y licencia](https://github.com/ElioXBlaze/Iris-Aierlisi)

---

## Versión y notas de lanzamiento

**Rendimiento, de verdad más ligero** — Cinco ciclos del proyecto Gamma: 764 unidades de código reducidas a **A 5 · D 759**, sin B/C. Se cortó el bucle "cambio en el DOM → inyección completa de estilos → el observador vuelve a dispararse": la ventana estable de 30 s mejora **+0.4836** (varianza superada), las escrituras de `--ib-vh` bajan **−77%**; el barrido de布局 pasó de 1100 a 2500 ms; las long tasks al desplazarse con 60 / 120 / 240 tarjetas **pasan en los tres tamaños**; la autorreparación al borrar nodos de estilo volvió de ~0,52 s a **147 / 152 ms**, así que cambiar de página ya no muestra un destello sin estilos. Cero regresiones: 15 suites históricas 15/15, **996 PASS**.

**Modo enfoque** — Un solo nombre en los 11 idiomas. El Dock derecho gana un botón circular clonado de los nativos (entre modo oscuro y Ajustes), con visibilidad, orden, hover, tooltip, marco del modo edición y salto a ajustes compartidos. Las tarjetas se ocultan al activarlo, con decisiones de una sola vía que nunca reaparecen; el marcador usa el texto neutro «Apartado · mantén el enfoque», y tanto el texto como la ilustración se personalizan en Ajustes. Bloqueo por zonas y por UP, con 15 zonas de fábrica.

**Aierlisi（Iris）** — Nuestra mascota: hija de madre dragón y padre elfo, con coleta baja que funde en oro y carmesí y ojos redondos de distinto color, azul hielo el izquierdo y oro cálido el derecho. Dos recortes transparentes en `assets/characters/iris/`; en inglés Iris, en los demás idiomas transliteración del chino con（Iris）la primera vez. El repositorio [Iris 艾尔丽丝](https://github.com/ElioXBlaze/Iris-Aierlisi) es la única autoridad para diseño, láminas y licencia.

**Ajustes e interfaz** — Ajustes reorganizados en tres niveles: 6 grupos de primer nivel, 30 entradas de segundo nivel con un solo bloque cada una, tarjetas de tercer nivel con iconos lineales uniformes. «Idioma de la interfaz» es una entrada propia en lugar de compartir la página de membresía; la búsqueda solo se ejecuta al pulsar Enter o la lupa, ya no interrumpe en cada tecla. El diseño clásico, el conmutador de la barra superior y una página residual de «Acerca de y licencia» de terceros se eliminaron por completo; la página «Acerca de» propia de Ibili (logo, menú de ingeniería, código de apoyo, página del proyecto, espacio en B站, número de grupo) sigue intacta. En el modo edición cada botón se puede enmarcar y salta a su propia página de ajustes.

**Ubicación IP** — Página de vídeo, tarjeta de vista previa del UP y espacio personal muestran la provincia / país que publica el propio B站; solo se lee lo que ya hay en la página, si no está se omite en silencio, nunca se inventa una ciudad ni la IP original, y no hay peticiones adicionales.

**Dos canales** — Las versiones son `X.Y.Z.N`: el cuarto dígito 0 es la versión estable de `X.Y.Z`; un cuarto dígito distinto de 0 es el beta N de la **siguiente** versión estable `X.Y.(Z+1).0`, así los números ascienden en orden de publicación (ver [Versioning](docs/versioning.md)). Las versiones estables se publican en `main` y `preview`; las de prueba solo en `preview`. Cada URL declara su propio `@updateURL` / `@downloadURL`, de modo que solo te actualizas desde la URL que suscribiste. Los testers usan el enlace preview y reportan en el grupo QQ **1134860332**.

Y sigue estando todo lo demás: **35 niveles de velocidad** (0,0312×–32×, una sola fuente de verdad entre el menú nativo, los atajos, la pulsación larga y los controles empaquetados), PiP en segundo plano, búsqueda sin navegación, triple acción en un toque, enlaces MP4 sin marca de agua y captura con `j`, rediseño completo con modo oscuro, gestos táctiles de nivel app, 30 atajos, 11 idiomas de interfaz, **0 telemetría**, ajustes solo en el dispositivo.

> El registro completo de versiones está en [Releases](https://github.com/ElioXBlaze/Ibili/releases); la regla de versiones en [docs/versioning.md](docs/versioning.md).

> Resumen histórico (4.1.10). La versión estable actual: `@version` del script y Releases. Registro completo: Releases. Reglas de versión: docs/versioning.md.

## Límites de plataforma y migración

<!-- IB_M4_CSP -->
Si en el futuro la CSP de un sitio se endurece y no permite ejecutar cadenas, la versión userscript podría no completar el ensamblado; en ese caso los archivos estáticos de la extensión son una opción.

<!-- IB_M4_MIGRATION -->
> Si actualizas desde una versión anterior, reinstala el lanzador una vez manualmente; en iOS, tras unos 7 días sin uso se puede borrar el almacenamiento y la caché se volverá a descargar.
Migración por descenso de versión: hay que reinstalar el lanzador manualmente una vez en la nueva dirección; iOS / iPadOS puede volver a descargar la caché al cabo de unos 7 días.
