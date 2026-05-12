# Dashboard LM — Checklist de Progreso

> ⚡ Abre este archivo con cualquier IA para saber exactamente en qué etapa vas.

## Leyenda
- ✅ Completado
- 🔄 En progreso
- ⬜ Pendiente

---

## Fase 1 — Fundación del Sheet

- [x] ✅ Código base completo (Code.gs, Config.gs, Dashboard.gs)
- [x] ✅ Sidebars HTML completos (Sidebar.html, AdminFields.html, AdminUsers.html)
- [x] ✅ Google Sheet creado con 4 pestañas
- [x] ✅ setupSheet() ejecutado
- [x] ✅ Código subido a Apps Script vía clasp
- [x] ✅ Menú Dashboard LM funcionando

## Fase 2 — Sidebar: Administración de Campos

- [x] ✅ Sidebar "Administrar Campos" (AdminFields.html)
- [x] ✅ Funciones CRUD de campos en Config.gs
- [x] ✅ Sincronización automática de columnas (syncConfig)
- [x] ✅ Validaciones de tipos de datos
- [x] ✅ Respaldo en Log al eliminar campos

## Fase 3 — Sidebar: Dashboard de Métricas

- [x] ✅ Sidebar "Dashboard" con Chart.js (Sidebar.html)
- [x] ✅ Detección de usuario activo (Session.getActiveUser)
- [x] ✅ Tarjetas: totales, completadas, pendientes, vencidas, % cumplimiento
- [x] ✅ Gráfico de dona (estado de tareas)
- [x] ✅ Gráfico de barras (tareas por semana)
- [x] ✅ Tabla detalle filtrable por estado y búsqueda
- [x] ✅ Selector de usuario para admin

## Fase 4 — Automatización y Triggers

- [x] ✅ onEditTarea: detecta cambios y registra en Log
- [x] ✅ Captura fecha de cierre al marcar "Completada"
- [x] ✅ Trigger instalado (onEdit → onEditTarea)

## Fase 5 — Control de Acceso y Pulido

- [x] ✅ Segmentación por email (usuarios ven solo sus tareas)
- [x] ✅ Admin panel con selector de usuario
- [x] ✅ Protección: solo admin ve datos de otros
- [x] ✅ Web App publicada y funcionando
- [x] ✅ URL: https://script.google.com/a/macros/airis-ae.com.mx/s/AKfycbxLKwBuQ91Ln5C4q23OZt4qGxMxmug5ZuoQhraf4w218yY5om8z8TQsitUt-Ys2YfA/exec
- [ ] ⬜ Pruebas con usuarios reales
- [ ] ⬜ Proteger rangos en el Sheet

---

## Historial de Avance

| Fecha | Fase | Avance |
|---|---|---|
| 11/05/2026 | Fase 1-5 | Código fuente completo. Sheet creado, clasp conectado, Web App publicada |
| 12/05/2026 | Fase 3-5 | Web App URL guardada en Config, diálogo clickable, showWebAppUrl corregido |
