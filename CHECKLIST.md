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
- [ ] ⬜ **Pendiente manual**: Crear el Google Sheet con 4 pestañas
- [ ] ⬜ **Pendiente manual**: Ejecutar setupSheet() en Apps Script
- [ ] ⬜ **Pendiente manual**: Conectar clasp y subir el código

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
- [ ] ⬜ **Pendiente manual**: Instalar triggers en Apps Script (onEdit → onEditTarea)

## Fase 5 — Control de Acceso y Pulido

- [x] ✅ Segmentación por email (usuarios ven solo sus tareas)
- [x] ✅ Admin panel con selector de usuario
- [x] ✅ Protección: solo admin ve datos de otros
- [ ] ⬜ **Pendiente manual**: Pruebas con usuarios reales
- [ ] ⬜ **Pendiente manual**: Proteger rangos en el Sheet

---

## Historial de Avance

| Fecha | Fase | Avance |
|---|---|---|
| 11/05/2026 | Fase 1-5 | Código fuente completo. Pendiente: crear Sheet + deploy con clasp |
