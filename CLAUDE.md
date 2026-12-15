# Ruta CozuMellow (CozuMellow Route) — guía para Claude

App web (GitHub Pages) para que Fernando (guía de tours en jeep y buggy en Cozumel) controle sus tours. Todo en español (México); la vista del cliente es bilingüe (inglés/español).

Link: https://cozumellow.github.io/cozumel-route/ (antes repo `tours-control`).

## Forma de trabajar (preferencias de Fernando)
- Solo se actualiza esta app de GitHub. NO usar ni actualizar artifacts de claude.ai.
- Ante cada cambio, mostrar primero solo la previsualización (imágenes). Subir (commit y push) únicamente cuando Fernando lo diga; entonces probar antes y dar la liga.
- Respuestas cortas, en español.
- Revisar en celular (360–412 px); nada debe salirse ni obligar a deslizar de lado.

- Nombre de la app según el idioma: "Ruta CozuMellow" (español) y "CozuMellow Route" (inglés). `setAppLang()` en el `<head>` arma el manifest al vuelo; el del cliente abre directo su liga.
- Icono: el jeep con atardecer que mandó Fernando (`icon-192/512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`, `favicon.png`).

## Versión
- Versión visible: **1.0** (pie del panel). No cambiarla hasta que Fernando lo diga; los `?v=` y `CACHE` internos sí se suben.
- `index.html` solo carga las piezas (ver "Estructura de archivos"). Las versiones viejas (`v0.html`, `prueba.html`, `maqueta.html`) se borraron en la limpieza del 14 dic 2026; siguen en el historial de git (commit b34eb07).
- Precios, Mis datos y reseñas: `ajustes/extra`; capturas de reseñas: `resenas/{id}`; Mis lugares: `ajustes/lugares` (`watchLug`/`saveLug`).

## Reglas del negocio
- Las actividades, duraciones, 20 min de manejo por tramo y el máximo de 5 h vienen de la herramienta "Arma tu tour" de la guía (repo `likealocal`, `ATS` en index.html). Si cambian allá, actualizar `ATS` aquí.
- Se cuenta un tramo de manejo hacia cada parada y uno de regreso.
- La tarjeta del cliente en el panel abre la ficha (Info, Tiempos, Checklist). `tour.ajuste` = minutos (±) que Fernando suma o resta a todo el tour; `tour.mas` solo sube el límite de 5 h, no alarga la duración. El cronómetro usa los minutos planeados de cada parada.
- Las horas se muestran en hora de Cozumel (`America/Cancun`, `clock()`/`tsCoz()`), aunque el teléfono del cliente traiga la del barco. El panel y la vista del cliente muestran la hora local.
- `tour.barco` (-1, 0, 1) = horas de diferencia del reloj del barco; Fernando la marca en el formulario o en la ficha. El cliente ve la hora del barco solo si es distinta. El cliente la ve ("Hora de crucero") junto a la hora local dentro de la tarjeta del camino de paradas y puede corregirla ahí; se guarda solo en su teléfono (`tc-barco:{clave}`).
- Vista del cliente (Recorrido): "Tour status" se oculta al empezar el tour; el camino de paradas se hace compacto al flotar (`flota()`, clase `chico`); en crucero muestra "All aboard" = 1 h antes de que salga el barco (antes 30 min; igual que la hora límite de regreso) (`abordo()`, usa `dep`).
- Panel: 6 cuadros; Precios y Bono están dentro de Dinero. La sección del cliente se llama "CLIENTE".
- Vehículo: `tour.v` = jeep / buggy / otro (taxi para Taxi 31) y `tour.unidad` = cuál tocó (lista `UNIDADES` de Jeep Riders; se elige en una ventanita al tocar el tipo en el formulario).
- Crucero: la hora límite de regreso es 1 h antes de que salga el barco; la hora de encuentro por omisión es 30 min después de que llega.
- Lista de barcos: `https://raw.githubusercontent.com/CozuMellow/Cozumel-cruceros/main/cruceros.json` (`fechas[AAAA-MM-DD]` = [barco, naviera, llega HHMM, sale HHMM, muelle, estado]; estado `c` = cancelado).
- El cliente SOLO ve: punto de encuentro, itinerario con horas aproximadas, fichas de los lugares, sugerencias (que puede pedir) y el avance en vivo. Nunca precios, pagos, teléfono ni notas.
- Dinero: USD y MXN por separado, sin convertir.
- Estacionamientos: dos precios en MXN (`precios.est1` 20, `precios.est2` 25); en el cierre se suman a `estM` y `estN` cuenta cuántos fueron. Estos montos y el pago por salida se editan en Dinero → Mis pagos y estacionamientos; Precios es solo tequila, entradas y bono. Gasolina y estacionamiento van solo en MXN.

## Datos (Firestore)
- `tours/{id}`: todo el tour (solo Fernando). `chk` = hora en que marcó cada paso del checklist; `civ` = salida de Civitatis; `pagado` = cuándo le pagaron la salida (saldo por pagar: solo tours "Yo" terminados; montos `precios.pago` 400 y `precios.civ` 450 MXN). Incluye `run` (cronómetro: segs con s/e/p en ms, cur, pausas, limit, end).
- `ajustes/lugares`: Mis lugares (`items`: id, e icono, n, en, m minutos, d/de descripción, tp/tpe tip, f foto, sug = se ofrece al cliente). Se arranca con los de Arma tu tour (fotos en `img/`).
- `fotos/{id}`: fotos subidas desde el celular (`d` = data URL JPEG). Lectura pública, escribe Fernando. En `f` se guardan como `fs:id`.
- `pedidos/{clave}_{lugar}`: paradas que pide el cliente desde su liga; Fernando las acepta o rechaza (rechazadas van a `tour.no`).
- `chats/{clave}/msgs/{id}`: mensajes (`de` 'c' cliente / 'f' Fernando, `txt`, `t`). El cliente lee y escribe solo en el de su tour activo; Fernando los ve todos (collection group). `tour.leido` = hasta cuándo los leyó.
- `ajustes/perfil`: WhatsApp y correo de Fernando (se copian a `publico` como `wa`, `mail`).
- `publico/{clave}`: lo que ve el cliente (`activo`, `lang`, `nombre`, `fecha`, `hora`, `meet{es,en,mapa}`, `segs`, `horas`, `live{estado,idx,k,eta,u,horas}`, `lug` fichas, `sug` sugerencias, `dr`). Al terminar el tour queda `cerrado` (liga de un solo uso). Se reescribe al guardar el tour y en cada paso del cronómetro (y cada 5 min durante el tour).
- Reglas: Fernando todo; cualquiera puede `get` un `publico/{clave}` activo, nadie puede listarlos.

## Avisos push
`avisos/worker.js` corre en Cloudflare (`cozumellow-avisos`, cron cada minuto, secreto `FIREBASE_KEY`). Lee `ajustes/push` (`subs`, `off`, `prueba`) y guarda lo suyo en `push_srv/`. Se pega a mano en Cloudflare: subirlo a GitHub no lo actualiza.

## Pruebas
Se prueba con Playwright contra una copia de `index.html` que carga un `fake.js` (mismo `api` que `firebase.js`, datos en localStorage, `?t=clave` para el cliente), servida con `python3 -m http.server`.

## Publicar cambios
- GitHub Pages guarda copias 10 min. Al cambiar `firebase.js` o `config.js`, sube el `?v=` en `index.html` (script de firebase.js) y en el import de `config.js` dentro de `firebase.js`; si cambian los archivos base, sube también `CACHE` en `sw.js`.

## Rutas, mapa y límite de 5 h
- `mapa.js` (`MAPA={isl,roads,av}`): contorno y carreteras de Cozumel de OpenStreetMap (© colaboradores, ODbL; el mismo de la guía `likealocal`). Atribución visible en cada mapa. Va en `BASE` de `sw.js`.
- `RT` (en `index.html`): motor de rutas. Vuelta a la isla ≈ 71 km (ciudad 40 km/h, carretera 70 km/h, desvíos 30 km/h). `RT.ruta(t)` da tramos (km, min, trazo); `RT.ordena(t)` acomoda las paradas en sentido del reloj. `legMin(t,i)` = minutos de manejo del tramo i (0 = salida→1.ª parada, n = regreso).
- `tour.rt=1` usa rutas por distancia; sin `rt` (tours viejos) se siguen usando `tour.drive` minutos fijos por tramo. `tour.rev` = al revés (↺); `tour.man` = movió paradas con ↑↓ (se respeta). Botones ↻/↺ en la hoja Paradas.
- Posición de cada lugar: `lugar.g=[lat,lon]` (botón "Estoy aquí" o liga de Google Maps en Mis lugares); si no hay, `POS0` por omisión (varios son aproximados). Mis lugares → "🗺️ Mi ruta" muestra la vuelta y los lugares por km.
- Cliente (Recorrido): mapa de isla completa con avance (tarjeta `.cmapa`, arriba) y debajo la tarjeta `.camino` (cuenta regresiva, circulitos), que se pega arriba al deslizar y se encoge con transición suave (`flota()`, clases `chico`/`notr`, bloques `.fx`); en modo compacto muestra la hora local (`.hlc`). "¿Quieres agregar algo?" solo habilita lo que cabe en 5 h (+ `tour.mas`, que solo sube Fernando); el cliente NO puede pedir más tiempo.

## Puntos de encuentro y entrega (14 dic 2026)
- `ENC` (en `index.html`): 3 puntos fijos con coordenadas exactas de Google Maps: `pm` 7-Eleven Puerta Maya, `pl` faro/Starbucks Punta Langosta, `fe` esquina Palmeras (frente al ferry). `tour.enc` = 'pm'|'pl'|'fe'|'ho' (hotel o dirección: `encN` nombre, `encG` [lat,lon]). `tour.fin` = ''(donde salimos)|'pm'|'pl'|'fe'|'ot' (`finN`, `finG`). Al elegir se llena `meet` (es/en).
- `RT.inicio(t)` sale del punto de encuentro (si no hay, por muelle); `RT.ruta` termina en `finG` si hay otro lugar. El orden de paradas es cíclico desde la salida (a favor o al revés), con 3 km de tolerancia para paradas "justo detrás".
- Ventana `sheet='lugar'` (`PK`, `lugarHTML`): pestañas Norte/Centro/Sur/Mis lugares (`HOT0`, nombres sin coordenadas); la 1.ª vez se pone el pin en el mapa (`RT.px2gps`) y se guarda en `ajustes/extra.hoteles` (`S.hot`). Cuadro de texto: coordenadas, liga larga de Maps/Earth o dirección (Nominatim). No hay "Estoy aquí" en los puntos de encuentro. "Los dejo aquí mismo" activado por omisión; si no, pide el lugar final con la misma ventana.
- "Cómo llegar" del cliente (`encUrl`): `maps/dir/?api=1&destination=lat,lon` al punto de encuentro del tour.
- Mapas: marcadores con el emoji de cada lugar (`R.ids`, `CAT[id].e`), separados para no encimarse; tocar cualquier `.mapc` abre pantalla completa (`mapaFull`, − ＋ ✕).
- Mis lugares se ordena por km de la vuelta (`lugOrden()`). Texto no seleccionable (`user-select:none`, salvo inputs); `leeGPS` avisa de ligas cortas; vehículo sin iluminar hasta elegir; `flota()` usa margen temporal para evitar saltos de scroll.
- Mis lugares → formulario de lugar: mapa con pin tocable (`.pinmap[data-pl]`, vistas Zoom/Isla/Norte/Centro/Sur con `LD.z`); tocar guarda `LD.g` y limpia la liga; se quitó "Estoy aquí" de ahí (el handler `lugaqui` queda sin uso).

## Lugares de PamPam (15 dic 2026)
- `PAMPAM` (10 lugares nuevos: mz Mezcalito's, cl Coco Loco, cr Chen Río, sm San Martín, mi El Mirador, mo Mojito Factory, ch Chula's, tg Tortugas, mb Money Bar, bf Bee Friendly) y `PAMTX` (textos largos para sg, pm, ps, tq = Rancho Alejandra, rb = Rancho Buenavista). Se aplican una sola vez (`migra()` en `panel()`, marca `ajustes/extra.mig=3`); solo reemplaza una descripción si la nueva es más larga. Textos completos en el doc del proyecto `claude/fichas-pampam.md`.
- Posiciones por omisión de esos lugares en `POS0` (estimadas del mapa de PamPam; Fernando las corrige con el pin). Zacil cerró: no se agrega.
- Mapa a pantalla completa (`mapaFull(mid)`, `MREG`, `FZ`): encabezado con resumen, zoom con dos dedos/rueda/doble toque, botones ＋ − ⤢, ruta con brillo y flujo animado (`RT.mapa({full:true})`), tarjetas de paradas que acercan el mapa. Bilingüe en la vista del cliente.

## Cambios del 15 dic 2026 (madrugada)
- Migración `mig=4` (`PAM4`, `PAMTX4`, `ICO4`): El Cedral (`ced`), textos largos de Cenote Jade y de "Comida frente al mar" (= El Mirador Restaurant), Chula's en costa oeste, iconos 🏖️ en playas (ce, mz, cl, cr, sm), 🦇 Cenote Jade, 🔦 Cuevas (solo si seguían con el icono original). Cenote Jade en POS0 con su Plus Code exacto.
- Punto de encuentro: sin cuadro de texto; botones 7-Eleven, Faro/Starbucks, Palmeras, 🏨 Hotel (lista, `encK='hot'`) y 📍 Otra dirección (pin directo, `encK='dir'`). `tour.ind` = indicaciones extra (las ve el cliente).
- Checklist (opción B): `checkHTML` con Sí/No para Confirmado y Voy en camino, 3 botones en la parada actual (`cks`), horas editables con el selector (`cktime` → `ckHoraOk`), `deshacer(t)`.
- Reloj: `fmtHora` pone los dos puntos al escribir.
- Mis tours: colores por estado (`estK`, `ESTI`) y etiqueta "Por cobrar".
- Atrás del celular: `syncHist()` deja una entrada en el historial fuera de la pantalla principal; `popstate` → `atras()`. iPhone instalado: deslizar desde la orilla izquierda.
- Cliente: botones de Welcome con línea chica (Punto de encuentro / Itinerario / Contáctame); tarjeta flotante con hora local bajo REGRESO, círculos más grandes y transición suave en ambos sentidos (margen animado).
- Mapa a pantalla completa: fila de circulitos + una tarjeta con flechas ‹ › (`fzSel`).
- WhatsApp: `qrCard(t)` = imagen 16:9 con el QR para que no se recorte.
- Letra grande: chips y encabezados con salto de línea, `html,body{overflow-x:clip}`; probado con texto al 130 % y 200 %.

## Estructura de archivos (15 dic 2026)
`index.html` (≈50 líneas) carga, en este orden: `estilos.css`, `mapa.js`, `utiles.js` (esc, horas, plan del tour), `datos.js` (ATS, PAMPAM, PAM4, TIPS, SEED; `POS0` está en `rutas.js`), `rutas.js` (ENC, RT, leeGPS, legMin, mapa a pantalla completa), `qr.js` (librería QR), `panel.js` (mensajes, día, formulario, JRC, cierre, dinero, historial, liga/QR, ventanitas, Mis lugares, avisos, reloj, barcos), `cronometro.js` (cronómetro, hora del barco, estado, checklist), `cliente.js` (vista del cliente, despedida), `app.js` (VIEWS, render, atrás, tick, acciones `A`, eventos, Firebase, arranque) y al final `firebase.js` (módulo).
- Son scripts clásicos: comparten variables globales; el orden importa solo para lo que corre al cargar (por eso `app.js` va al final).
- Al cambiar cualquier pieza: subir su `?v=` en `index.html` y `CACHE` en `sw.js` (todas están en `BASE`).
- La prueba de que la división no cambió nada: el HTML de 13 pantallas y una captura salieron idénticos antes y después.

## Cambios del 15 dic 2026 (1:30 am)
- Caducidad de la liga: `tour.dura` ('dia'|'1'|'3'|'7'|'no', por omisión '1'), `venceDe(t)` = fin del día del tour + N días; va en `publico.t.vence`. El cliente ve "Liga cerrada" al vencer (revisa cada segundo y en `watchPub`). Despedida con cuenta regresiva (`.vence`, `data-vence`, se actualiza en `tick`). `firestore.rules` ya trae la regla (`t.vence`); hay que pegarla a mano en la consola de Firebase.
- Calificación de 5 estrellas en la despedida: se manda como mensaje del chat que empieza con `★N` (`CALRE`, `califDe(t)`; no necesita reglas nuevas). Con 1–3 estrellas aparece "¿Qué puedo mejorar?" (va al chat). En el chat se ve como tarjeta. TripAdvisor se muestra a todos igual.
- Estrellas en Mis tours ("★★★★☆" o "Sin calificar"), en el reporte (cada renglón + cuadro "Calificaciones de los clientes" con "Promedio total de los tours"; `califStats`) y en Mi historial → Resumen → ⭐ Estrellas (`estrellasHTML`).
- Buy Me a Coffee justo abajo de TripAdvisor.
- Ficha del tour: pestañas en orden Checklist, Tiempos, Info (`ckT=0` = Checklist).
- Cliente: deslizar a los lados cambia de pestaña (no en la orilla, ni sobre el mapa/chips).
- Mapa a pantalla completa: no se aleja más que la isla completa y el centro se queda sobre la isla (`fzClamp`, `islaBB`); botones ＋ − en degradado morado-rosa y "toda la isla" turquesa.
- Puntitos animados de la ruta también en los mapas chicos; se pausan fuera de pantalla (`vigilaMapas`, IntersectionObserver) y con la app en segundo plano.
- Fluidez medida: scroll a 60 fps (16.7 ms por cuadro), sin tareas largas.

## Cambios del 15 dic 2026 (2 am)
- Estrellas del cliente: tocar solo selecciona (`V.rsel`; tocar la misma la quita); botón "Enviar calificación" (`rsend`) manda UN mensaje `★N …` y, si son 1–3, el comentario en el mismo mensaje tras `\n💬 `. Después queda fija.
- Ventana de la liga: botón "🔗 Abrir liga" al final.
- Avisos por GPS (en `cronometro.js`, `GP`, `gpsSync`/`gpsLee`/`gpsPropone`/`gpsHaz`): solo panel y tour en curso; `watchPosition`; geocerca 150–350 m según precisión (ignora > 300 m), 2 lecturas seguidas; "¿Ya salieron?" al alejarse +150 m tras 3 min en la parada. Aviso fijo abajo (`#gpsav`, Sí/Ahora no) + notificación del sistema con botón `gpsok` (sw.js manda `postMessage({gps})` a la app). Nunca marca solo. Interruptor en Mis avisos (`localStorage cm_gps`).

## Cambios del 15 dic 2026 (2:30 am)
- Botón 🚢 Barcos del panel abre la ventana `sheet='bdia'` (`bdiaHTML`, `BDAY`, `bdn`): resumen del día, por muelle (sin muelle → "Muelle por confirmar"), tarjeta por barco con Llega → Atraca ≈ (+15) → Bajan ≈ (+30) → A bordo (salida − 1 h) → Sale; "n/a" → "--:--"; si sale antes de llegar, "Horario por confirmar"; `BMETA.oh` = `oficial_hasta` del json ("✓ Oficial (APIQROO)" o "⚠️ Horario estimado"). Like a Local usa el mismo json y la misma regla de 1 h. `vBarcos` queda sin uso.
- Panel: los 6 cuadros de COZUMELLOW (`.four.seis`) ya no se aplastan (alto según su contenido; si no cabe, la página desliza); punto de encuentro en la tarjeta a 1 línea.
