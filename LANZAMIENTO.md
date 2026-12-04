# Lanzamiento de volux.dev

Este archivo es solo para el equipo. `build.sh` copia a `dist/` únicamente los archivos de la web, así que **no se publica**.
(Si en Cloudflare Pages el despliegue se hace desde Git sin `build.sh`, configura el comando de compilación `./build.sh` y la carpeta de salida `dist`; si no, este archivo y otros de trabajo quedarían públicos.)

## Ahora, a mano en el panel de Cloudflare

- [ ] Activar Cloudflare Access en `volux.dev` y `www.volux.dev`.
- [ ] Si es Pages: proteger también el dominio `*.pages.dev` y las vistas previas (se configuran aparte).
- [ ] Comprobar en una ventana privada que todas las direcciones piden acceso (`/`, `/404.html`, `/og.png`, `/robots.txt`, `/sitemap.xml`, `*.pages.dev` y una vista previa).

## El día del lanzamiento

- [ ] Completar `privacy.html`: los datos del titular marcados con `[COMPLETAR]` (nombre/razón social, NIF, domicilio), el plazo de conservación y la verificación de proveedores y transferencias (hay comentarios `TODO` en el HTML). Que lo revise un profesional. Falta además el aviso legal (LSSI), que no está redactado; añadirlo y enlazarlo en el pie.
- [ ] Resolver la sección «Ejemplos» (`#examples`, oculta con `hidden`): publicarla con material real o quitar sus enlaces (cabecera, botón «Ver ejemplos» del hero) y su texto.
- [ ] Quitar `<meta name="robots" content="noindex, nofollow">` y el comentario `PRELANZAMIENTO` de `index.html` y `privacy.html` (no de `404.html`), y la línea `X-Robots-Tag` de `_headers`.
- [ ] Quitar Access del dominio público, manteniéndolo en las vistas previas.
- [ ] Dar de alta el dominio en Google Search Console y enviar `https://volux.dev/sitemap.xml`.
- [ ] Probar la imagen al compartir (`og.png`), la validez del JSON-LD y el envío del formulario.

## Pendientes de datos (no inventados)

- [ ] Redes sociales, dirección y teléfono: no hay datos confirmados, por eso el JSON-LD solo lleva nombre, URL, logo, descripción y email.
- [ ] Si quieres un logo mayor para Google (≥ 512 px), crear `logo.png` y apuntar `logo` del JSON-LD a él (ahora usa `apple-touch-icon.png`, 180×180).
