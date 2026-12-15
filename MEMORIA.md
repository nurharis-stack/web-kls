# MEMORIA — web-kls (XI ELFZWOLF)

## Proyecto
Web de clase del usuario Haris: **Kelas XI ELFZWOLF · SMA N 1 Pemalang** (Indonesia).
Sitio estático (HTML/CSS/JS) en una sola página (SPA) con `localStorage`, instalable como PWA.
Diseñado para uso diario de toda la clase; los datos (perfil, anuncios, chat, etc.) se editan dentro de la web.

## Arquitectura
- Scripts clásicos (sin módulos ES) para que funcione también con `file://`.
- Orden de carga en `index.html`: `js/util.js` → `js/datos.js` → `js/vistas.js` → `js/komunitas.js` → `js/ekstra.js` → `js/app.js`.
- Globales compartidos: `Util`, `DB`, `UI`, `K`, `Views` (registro creado en `util.js` como `window.Views`; **no** redeclarar `const Views`), `App`.
- Datos persistidos en `localStorage` con clave `elfzwolf_db_v1`.
- Enrutado por hash (`#/ruta`). Rutas en `App.ROUTES` (`js/app.js`).

## Archivos
- `index.html` — shell SPA, splash, carga de scripts.
- `css/estilos.css` — sistema de diseño completo (tema claro/oscuro, sidebar, topbar, tarjetas, chat, galería, podio, rueda, responsive + nav móvil).
- `js/util.js` — helpers `Util` (iconos SVG, avatar, fechas, toast, modal, confirm, descarga, compresión de imágenes, tema) + registro global de vistas.
- `js/config.js` — config Supabase opsional (bisa dioverride via localStorage `elfzwolf_remote_cfg`).
- `js/store.js` — layer REST Supabase opsional (`load/save`).
- `js/datos.js` — `DB`: semilla, sesión, usuarios, notificaciones, log, progreso/niveles, export/import/reset + sync remote.
- `js/vistas.js` — `UI` (pageHead, stat, empty, tabBar, calendar, badges) y vistas auth, dashboard, about, students, profile, settings, help.
- `js/komunitas.js` — anuncios, foro (composer cepat + file apa saja + bagikan), galería/lightbox, polling, saran, chat (lampiran file).
- `js/ekstra.js` — peringkat, juegos (retos, quiz, tebak gambar, roda), panel admin, integraciones + IA lokal + setup Supabase.
- `js/app.js` — núcleo `App`: rutas, login/shell, búsqueda, notificaciones, tema, modo mantenimiento, PWA, boot + sync remote.
- `manifest.webmanifest`, `sw.js` — PWA (cache `elfzwolf-v7`).
- `imagenes/` — logo.svg, logo-maskable.svg, banner.svg, galeri/kegiatan-1..6.svg.

## Cuentas demo
- `admin` / `admin123` — Administrator.
- `ratna` / `guru123` — Wali kelas / guru.
- `haris` / `siswa123` — Ketua kelas. Otros alumnos: `siswa123`.

## Hecho
- Auth (login/registro/demo), dashboard con reloj y jadwal, perfil, ajustes, ayuda.
- Anuncios (pin, importante, programado, archivo, likes, comentarios, moderación), foro (categorías, multimedia, comentarios, reportes), galería (álbumes, fotos, lightbox), polling, saran, chat (salas y privados con profesores).
- Gamificación: peringkat, retos, quiz, tebak gambar, rueda, niveles/badges.
- Panel admin: resumen, CRUD usuarios, moderación (reportes + comentarios), log, estadísticas, edición de datos de clase, backup/restore/reset, modo mantenimiento.
- Integraciones (guías Google Drive/Calendar/Meet/Zoom/WhatsApp, Supabase, dominio) e IA local (chatbot estudio, resumen, generador de preguntas, chatbot info clase).
- PWA (manifest + service worker + instalación).

## Límites conocidos (importante)
- Sin backend real: login/chat/datos viven en `localStorage` (demo por dispositivo). Para multiusuario real se necesita Supabase/Firebase; ya hay guía en la vista Integraciones.
- Integraciones externas e IA "de verdad" solo muestran guías; no hay claves API.
- Idioma: preferencia guardada, pero la interfaz está en indonesio; no hay traducción completa.
- Auto-logout: interruptor en ajustes; monitor de inactividad de 30 min implementado en `App`.

## Sincronización online (opcional)
- `js/config.js` guarda config Supabase pusat (URL + publishable/anon key); override lokal `elfzwolf_remote_cfg` hanya menimpa field non-kosong.
- `js/store.js` maneja load/save a tabla Supabase `elfzwolf_store` (fila `kelas-xi-elfzwolf`). Si config vacío, modo lokal.
- `DB.pullRemote()`/`pushRemote()` en `js/datos.js`; `App.syncRemote()` en boot/focus/visibility/intervalo (15s) untuk mendekati sinkron multi-perangkat.
- 2026-12-14: Tabel `public.elfzwolf_store` sudah dibuat di Supabase (cek REST HTTP 200) dan build GitHub Pages (`elfzwolf-v6`) sudah aktif di https://nurharis-stack.github.io/web-kls/.
- 2026-12-15: Fix bug kritis `const Store` tidak otomatis menjadi `window.Store` di browser, sehingga pengecekan `window.Store` selalu falsy dan tidak pernah sync ke Supabase. Ditambah `window.Store = Store`, `window.DB = DB`, tracking `updated_at` (`elfzwolf_remote_ts_v1`), log masuk/keluar ke `activities`, dan preserve tab aktif saat auto-sync (`elfzwolf-v7`).

## Publish
- 2026-12-14: repo GitHub dibuat `nurharis-stack/web-kls` (public), branch `main` dipush, GitHub Pages aktif (source `main` `/`).
- URL publik: https://nurharis-stack.github.io/web-kls/ (build Pages butuh sebentar setelah push pertama).

## Verificación
- `node --check` pasa en todos los `js/*.js` y `sw.js`.
- Captura rápida: `hefesto_pagina index.html -o .hefesto/capturas/movil.png --movil` (sin errores de consola).
- 2026-12-14: la vista previa mostraba «404». Causa probable: el service worker cacheaba también respuestas 404. Arreglado: `sw.js` solo cachea respuestas OK, documentos con estrategia network-first y caché `elfzwolf-v3`; `App.registerSW` ya no registra SW fuera de HTTPS y limpia SW/cachés al previsualizar por http.
- 2026-12-14: chat mendukung lampiran file (gambar/video/audio/file, maks 1,5 MB). Forum punya composer cepat + lampiran file apa saja + bagikan + edit/hapus sendiri. Ditambah UI konfigurasi/sinkron Supabase.

## Convenciones
- Responder en indonesio al usuario. Evitar emojis en el código (algunos hay en datos semilla).
- Rutas/archivos relativos. No tocar `.agent/`, `.godot/`, `build/`, `node_modules/`.
- No hacer commit/push sin pedido explícito.
