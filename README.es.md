<div align="center">

# Ibili

**Bilibili en móvil, tableta y escritorio, rehecho de cero.**

[简体中文](README.md)　·　[繁中(台)](README.zh-TW.md)　·　[繁中(港)](README.zh-HK.md)　·　[English](README.en.md)　·　[日本語](README.ja.md)　·　[한국어](README.ko.md)　·　**Español**　·　[ไทย](README.th.md)　·　[Tiếng Việt](README.vi.md)　·　[Bahasa Indonesia](README.id.md)　·　[Русский](README.ru.md)

**Xi/ElioXBlaze**　·　QQ **1134860332**

**Versión actual 4.1.10.0** · código GPL-3.0 · mascota © ElioXBlaze, prohibido republicar o crear derivados sin permiso por escrito · userscript de un solo archivo

</div>

## Nuestra mascota · Aierlisi（Iris）

No es una pegatina. Es la ternura pequeña y terca que este proyecto quiso cuidar desde el principio.

Cabello blanco plateado hasta más allá de las rodillas, dos trenzas finas en las sienes, orejas puntiagudas asomando entre el pelo y una horquilla azul pálido tan pequeña que casi no se ve — pero siempre está. Cuello marinero blanco, falda plisada azul claro, ojos redondos color hielo y la mirada fija en la punta de tus zapatos, no en tu cara.

Es hija de una madre dragón y un padre elfo: la que queda entre dos linajes. La sangre de su madre quiere lanzarse hacia la gente; la del padre le mete los dedos de nuevo en la manga. Las dos viven en ella y ninguna ha vencido. Lo dragón no se ve por fuera: sin cuernos, sin cola, sin escamas, sin alas, sin cambiarle el pelo ni los ojos; las orejas puntiagudas, el cabello blanco plateado y los ojos azul hielo son de su padre, y las dos hojas de modelo siguen intactas. En un mundo humano la archivan bajo «semihumano», y ese casillero se trata como una maldición: mal agüero, portadora de enfermedad, alguien a quien conviene rodear. No la apartaron los suyos; fue el mundo humano entero el que la corrió un paso hacia el margen. Le asusta la gente, seguramente porque creció bajo esa mirada. Si la elogian, se gira con un «¡Q-que no!» y al rato añade un gracias casi inaudible.

Tiene todos los defectos pequeños de los humanos: timidez, torpeza, esconderse enseguida, quebrarse enseguida, meter los dedos en las mangas cuando la miran. Y también lo mejor de los humanos: la dulzura, la bondad, no retirar su buena voluntad aunque ella misma tenga miedo; un coraje todavía joven, las ganas de intentarlo una vez más cuando todo está en contra, y una esperanza que no hace ruido. Ni profecía ni gran designio de llegar a ser alguien: simplemente lleva consigo esa textura humana, sin que le falte nada.

Aparece cuando quieres que te dejen tranquilo: en la tarjeta del modo Enfoque y un instante sobre la barra de búsqueda. Su historia completa, en [艾尔丽丝.md](艾尔丽丝.md).

> © ElioXBlaze (晞 / Xi). El texto del personaje, las hojas de modelo y todas las ilustraciones pertenecen al autor; prohibido reproducir, adaptar o crear obras derivadas sin permiso por escrito. [版权声明.md](版权声明.md)
> Fuente única y oficial de su ficha, hojas de modelo y licencia: [Iris Aierlisi](https://github.com/ElioXBlaze/Iris-Aierlisi) (licencia propietaria · todos los derechos reservados). El uso de su imagen en Ibili se ampara en el permiso escrito de uso interno del autor y se limita a la interfaz de este proyecto.


La versión web de Bilibili tiene todas las funciones y un teclado real; la app móvil tiene gestos fluidos y una interfaz bonita. **Ibili une ambos mundos** — no recorta ninguna capacidad de la web y añade una interfaz moderna con gestos táctiles de nivel app.

---

## Decide en 30 segundos

| | | |
|---|---|---|
| **41 niveles** de velocidad, 0.0312× a 32× | **11 idiomas** de interfaz | **30 atajos** de teclado |
| **Sin pantalla completa del sistema**, danmaku intacto | **1 archivo**, sin build ni dependencias | **0** datos enviados |
| **Proyecto Gamma**: mucho menos consumo en reposo | **A 5 · D 759**, sin B/C | **996** pruebas, cero fallos nuevos |

Los ajustes no abren una ventana flotante aparte: **viven dentro de la propia ventana de ajustes del sitio**, con un buscador que cubre todas las opciones.

---

## Qué trae 4.1.10

**Rendimiento, de verdad más ligero** — Cinco ciclos del proyecto Gamma: 764 unidades de código reducidas a **A 5 · D 759**, sin B/C. Se cortó el bucle "cambio en el DOM → inyección completa de estilos → el observador vuelve a dispararse": la ventana estable de 30 s mejora **+0.4836** (varianza superada), las escrituras de `--ib-vh` bajan **−77%**; el barrido de布局 pasó de 1100 a 2500 ms; las long tasks al desplazarse con 60 / 120 / 240 tarjetas **pasan en los tres tamaños**; la autorreparación al borrar nodos de estilo volvió de ~0,52 s a **147 / 152 ms**, así que cambiar de página ya no muestra un destello sin estilos. Cero regresiones: 15 suites históricas 15/15, **996 PASS**.

**Modo enfoque** — Un solo nombre en los 11 idiomas. El Dock derecho gana un botón circular clonado de los nativos (entre modo oscuro y Ajustes), con visibilidad, orden, hover, tooltip, marco del modo edición y salto a ajustes compartidos. Las tarjetas se ocultan al activarlo, con decisiones de una sola vía que nunca reaparecen; el marcador usa el texto neutro «Apartado · mantén el enfoque», y tanto el texto como la ilustración se personalizan en Ajustes. Bloqueo por zonas y por UP, con 15 zonas de fábrica.

**Aierlisi（Iris）** — Nuestra mascota: híbrida de dragón y elfo, clasificada como «semi-humana» y tratada como encarnación de una maldición en el mundo humano. Las tres vistas originales y las ilustraciones transparentes viven en `assets/iris/`, elegibles desde una cuadrícula de miniaturas; en inglés se escribe Iris, los otros diez idiomas transliteran desde el chino y añaden (Iris) en la primera mención. Su ambientación, las tres vistas y la licencia tienen una única autoridad: el repositorio independiente [Iris Aierlisi](https://github.com/ElioXBlaze/Iris-Aierlisi) (licencia propietaria · todos los derechos reservados) — sin permiso por escrito no se permite republicar, adaptar ni crear derivados. El perfil completo está en [艾尔丽丝.md](艾尔丽丝.md).

**Ajustes e interfaz** — Ajustes reorganizados en tres niveles: 6 grupos de primer nivel, 30 entradas de segundo nivel con un solo bloque cada una, tarjetas de tercer nivel con iconos lineales uniformes. «Idioma de la interfaz» es una entrada propia en lugar de compartir la página de membresía; la búsqueda solo se ejecuta al pulsar Enter o la lupa, ya no interrumpe en cada tecla. El diseño clásico, el conmutador de la barra superior y una página residual de «Acerca de y licencia» de terceros se eliminaron por completo; la página «Acerca de» propia de Ibili (logo, menú de ingeniería, código de apoyo, página del proyecto, espacio en B站, número de grupo) sigue intacta. En el modo edición cada botón se puede enmarcar y salta a su propia página de ajustes.

**Ubicación IP** — Página de vídeo, tarjeta de vista previa del UP y espacio personal muestran la provincia / país que publica el propio B站; solo se lee lo que ya hay en la página, si no está se omite en silencio, nunca se inventa una ciudad ni la IP original, y no hay peticiones adicionales.

**Dos canales** — Las versiones son `X.Y.Z.N`: un cuarto dígito 0 es estable, N>0 es el beta N de X.Y.Z. main publica solo versiones estables, preview publica estables + pruebas; cada URL declara su propio `@updateURL` / `@downloadURL`, así que solo te actualizas desde la que suscribiste. Los probadores usan el enlace preview y reportan en el grupo QQ **1134860332**.

Y sigue estando todo lo demás: **41 niveles de velocidad** (0,0312×–32×, una sola fuente de verdad entre el menú nativo, los atajos, la pulsación larga y los controles empaquetados), PiP en segundo plano, búsqueda sin navegación, triple acción en un toque, enlaces MP4 sin marca de agua y captura con `j`, rediseño completo con modo oscuro, gestos táctiles de nivel app, 30 atajos, 11 idiomas de interfaz, **0 telemetría**, ajustes solo en el dispositivo.

### Las tres versiones estables más recientes

- **4.1.10.0** — Proyecto Gamma concluido: mucho menos consumo en reposo, sin destello sin estilos al cambiar de página, modo enfoque en 11 idiomas con botón en el Dock, límite de escaneo de tarjetas eliminado, ajustes de tres niveles rehechos, ubicación IP en tres sitios. main y preview sincronizados, 996 pruebas sin fallos nuevos.
- **4.1.9.0** — Aierlisi（Iris）nombrada y protegida: carpeta `assets/iris/`, transliteración en diez idiomas, [ficha del personaje](艾尔丽丝.md) y [aviso de copyright](版权声明.md) nuevos, imagen protegida por licencia propietaria en el [repositorio Iris](https://github.com/ElioXBlaze/Iris-Aierlisi).
- **4.1.8.0** — Modo enfoque renombrado y rehecho (botón nativo en el Dock, ocultado instantáneo, texto e ilustración personalizables); versiones de cuatro segmentos y publicación separada main / preview, con guía para probadores y número de grupo en los 11 README.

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

Metadatos: `@run-at document-start`, 11 `@match`, 11 `@connect`, 11 permisos `GM_*`; si al gestor le falta una API, degrada automáticamente sin pantalla en blanco.

<!-- IB_TEST_CHANNEL -->
> **Actualización automática independiente**: cada canal declara su propio `@updateURL` / `@downloadURL`; tu gestor solo consulta la URL que suscribiste, sin mezclar canales.
> **¿Quieres probar las novedades?** Los testers instalan desde el enlace preview (el estable solo recibe versiones finales):
> `https://raw.githubusercontent.com/ElioXBlaze/Ibili/preview/Ibili.user.js`
> Versión estable actual: **4.1.10.0**. Regla: `X.Y.Z.0` = estable, `X.Y.Z.N` = beta N.
> Informa de fallos en el grupo QQ **1134860332** con captura y autodiagnóstico.
> Esta versión: nuestra mascota se llama oficialmente Aierlisi（Iris）, transliterada del chino en los demás idiomas; se añaden la [ficha del personaje](艾尔丽丝.md) y el [aviso de copyright](版权声明.md), y se retiran documentos redundantes. Estable 4.1.10.0. Proyecto Gamma concluido: menor coste en reposo, correcciones de i18n del modo enfoque y del límite de escaneo, sin cambios de funciones.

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
| `g` | Modo enfoque | `t` | 宽屏模式 |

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

> El personaje «Aierlisi（Iris）» —su texto e ilustraciones— queda fuera de la licencia del código; sin permiso por escrito no se permite republicar ni crear derivados. [版权声明.md](版权声明.md) —— [proyecto Iris: titularidad y licencia](https://github.com/ElioXBlaze/Iris-Aierlisi)
