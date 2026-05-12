function getDashboardData(email) {
  if (!email) email = getCurrentUserEmail();
  const esAdmin = isAdmin(email);
  const tareas = esAdmin ? getTodasTareas() : getTareasByUser(email);
  const campos = getCampos();
  const estadoIdx = campos.findIndex(c => c[0] === 'Estado');
  const fechaEntregaIdx = campos.findIndex(c => c[0] === 'Fecha Entrega');
  const tituloIdx = campos.findIndex(c => c[0] === 'Título');
  const areaIdx = campos.findIndex(c => c[0] === 'Área');
  const prioridadIdx = campos.findIndex(c => c[0] === 'Prioridad');
  const fechaInicioIdx = campos.findIndex(c => c[0] === 'Fecha Inicio');

  const totales = { total: 0, completadas: 0, pendientes: 0, enProgreso: 0, canceladas: 0, vencidas: 0 };
  const porSemana = {};
  const porArea = {};
  const porPrioridad = { Alta: 0, Media: 0, Baja: 0 };
  const tareasList = [];

  const headers = ['ID', ...campos.map(c => c[0])];

  tareas.forEach(t => {
    totales.total++;

    const row = [];
    for (let i = 0; i < headers.length; i++) {
      row.push(t[headers[i]]);
    }
    tareasList.push(row);

    const estado = estadoIdx >= 0 ? (t['Estado']?.toString() || '') : '';
    const fechaEntrega = fechaEntregaIdx >= 0 ? t['Fecha Entrega'] : null;
    const fechaInicio = fechaInicioIdx >= 0 ? t['Fecha Inicio'] : null;

    if (estado === 'Completada') {
      totales.completadas++;
    } else if (estado === 'En Progreso') {
      totales.enProgreso++;
    } else if (estado === 'Cancelada') {
      totales.canceladas++;
    } else {
      totales.pendientes++;
      if (fechaEntrega && new Date(fechaEntrega) < new Date()) {
        totales.vencidas++;
      }
    }

    if (fechaInicio) {
      try {
        const d = new Date(fechaInicio);
        const semana = `${d.getFullYear()}-S${Math.ceil((d.getDate() + new Date(d.getFullYear(), d.getMonth(), 1).getDay()) / 7)}`;
        if (!porSemana[semana]) porSemana[semana] = { total: 0, completadas: 0 };
        porSemana[semana].total++;
        if (estado === 'Completada') porSemana[semana].completadas++;
      } catch (e) {}
    }

    if (areaIdx >= 0) {
      const area = t['Área']?.toString() || 'Sin área';
      if (!porArea[area]) porArea[area] = { total: 0, completadas: 0 };
      porArea[area].total++;
      if (estado === 'Completada') porArea[area].completadas++;
    }

    if (prioridadIdx >= 0) {
      const prio = t['Prioridad']?.toString() || '';
      if (porPrioridad[prio] !== undefined) porPrioridad[prio]++;
    }
  });

  const cumplimiento = totales.total > 0
    ? Math.round((totales.completadas / totales.total) * 100)
    : 0;

  return {
    totales,
    cumplimiento,
    porSemana: Object.entries(porSemana).map(([k, v]) => ({ semana: k, ...v })),
    porArea: Object.entries(porArea).map(([k, v]) => ({ area: k, ...v })),
    porPrioridad,
    tareas: tareasList,
    headers,
    esAdmin,
    email
  };
}

function logAction(accion, detalle, tareaId) {
  try {
    const log = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.LOG);
    if (!log) return;
    log.appendRow([new Date(), getCurrentUserEmail(), accion, detalle, tareaId || '']);
  } catch (e) {
    console.error('Error logging action:', e);
  }
}

function onEditTarea(e) {
  const range = e.range;
  const sheet = range.getSheet();
  if (sheet.getName() !== SHEET_NAMES.TAREAS) return;

  const campos = getCampos();
  const headers = ['ID', ...campos.map(c => c[0])];
  const estadoCol = headers.indexOf('Estado');

  if (estadoCol >= 0 && range.getColumn() === estadoCol + 1 && range.getValue() === 'Completada') {
    const row = range.getRow();
    const id = sheet.getRange(row, 1).getValue();
    const fechaCol = headers.indexOf('Fecha Cierre');
    if (fechaCol >= 0) {
      sheet.getRange(row, fechaCol + 1).setValue(new Date());
    }
    logAction('Completar Tarea', `Tarea completada: ${id}`, id);
  }
}
