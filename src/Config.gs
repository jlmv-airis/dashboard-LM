function getCampos() {
  const config = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.CONFIG);
  const lastRow = config.getLastRow();
  if (lastRow < CONFIG_RANGES.CAMPOS_START + 1) return [];

  const data = config.getRange(
    CONFIG_RANGES.CAMPOS_START + 1, 1,
    lastRow - CONFIG_RANGES.CAMPOS_START,
    CONFIG_RANGES.CAMPOS_HEADERS.length
  ).getValues();

  return data.filter(row => row[0] && row[0].toString().trim() !== '');
}

function getUsuarios() {
  const config = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.CONFIG);
  const lastRow = config.getLastRow();
  if (lastRow < 2) return [];

  const maxUsuarios = CONFIG_RANGES.CAMPOS_START - 2;
  const data = config.getRange(2, 1, Math.min(lastRow - 1, maxUsuarios), 4).getValues();
  return data.filter(row => row[0] && row[0].toString().trim() !== '');
}

function addCampo(nombre, tipo, valoresPermitidos, requerido) {
  const config = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.CONFIG);
  const lastRow = config.getLastRow();
  const newRow = Math.max(lastRow + 1, CONFIG_RANGES.CAMPOS_START + 1);

  config.getRange(newRow, 1, 1, 4).setValues([[nombre, tipo, valoresPermitidos, requerido]]);
  syncConfig();
  return getCampos();
}

function removeCampo(nombre) {
  const config = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.CONFIG);
  const campos = getCampos();
  const idx = campos.findIndex(c => c[0] === nombre);
  if (idx === -1) throw new Error(`Campo "${nombre}" no encontrado`);

  const row = CONFIG_RANGES.CAMPOS_START + 1 + idx;
  const campoData = config.getRange(row, 1, 1, 4).getValues()[0];

  logAction('Eliminar Campo', `Campo: ${nombre}, Data: ${JSON.stringify(campoData)}`);

  config.deleteRow(row);
  syncConfig();
  return getCampos();
}

function updateCampo(nombreOriginal, nombre, tipo, valoresPermitidos, requerido) {
  const config = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.CONFIG);
  const campos = getCampos();
  const idx = campos.findIndex(c => c[0] === nombreOriginal);
  if (idx === -1) throw new Error(`Campo "${nombreOriginal}" no encontrado`);

  const row = CONFIG_RANGES.CAMPOS_START + 1 + idx;
  config.getRange(row, 1, 1, 4).setValues([[nombre, tipo, valoresPermitidos, requerido]]);
  syncConfig();
  return getCampos();
}

function syncConfig() {
  const campos = getCampos();
  const tareas = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.TAREAS);
  if (!campos.length) return;

  const headers = campos.map(c => c[0]);
  const currentLastCol = tareas.getLastColumn();

  if (currentLastCol > 0) {
    const currentHeaders = tareas.getRange(1, 1, 1, currentLastCol).getValues()[0];

    if (JSON.stringify(currentHeaders) === JSON.stringify(headers)) return;

    if (currentHeaders[0] === 'ID') {
      const commonHeaders = headers.filter(h => currentHeaders.includes(h));
      const newHeaders = headers.filter(h => !currentHeaders.includes(h));

      if (newHeaders.length > 0 || currentHeaders.filter(h => h !== 'ID' && !headers.includes(h)).length > 0) {
        const data = tareas.getDataRange().getValues();
        const newData = [['ID', ...headers]];

        for (let i = 1; i < data.length; i++) {
          const row = [data[i][0]];
          for (let j = 0; j < headers.length; j++) {
            const oldIdx = currentHeaders.indexOf(headers[j]);
            row.push(oldIdx >= 0 && oldIdx < data[i].length ? data[i][oldIdx] : '');
          }
          newData.push(row);
        }

        tareas.clear();
        if (newData.length > 0) {
          tareas.getRange(1, 1, newData.length, newData[0].length).setValues(newData);
        }
        tareas.getRange(1, 1, 1, headers.length + 1).setFontWeight('bold');
      }
      return;
    }
  }

  tareas.clear();
  tareas.getRange(1, 1, 1, headers.length + 1)
    .setValues([['ID', ...headers]])
    .setFontWeight('bold')
    .setBackground('#1a73e8')
    .setFontColor('#ffffff');
}

function generateTaskId() {
  const tareas = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.TAREAS);
  const lastRow = tareas.getLastRow();
  if (lastRow < 2) return 'T-001';

  const ids = tareas.getRange(2, 1, lastRow - 1, 1).getValues().flat();
  let maxNum = 0;
  ids.forEach(id => {
    const num = parseInt(id?.toString()?.replace('T-', ''));
    if (num > maxNum) maxNum = num;
  });
  return `T-${String(maxNum + 1).padStart(3, '0')}`;
}

function addUsuario(email, nombre, admin, team) {
  const config = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.CONFIG);
  const lastRow = config.getLastRow() + 1;
  config.getRange(lastRow, 1, 1, 4).setValues([[email, nombre, admin, team]]);
  logAction('Agregar Usuario', `Usuario: ${nombre} (${email})`);
  return getUsuarios();
}

function removeUsuario(email) {
  const config = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.CONFIG);
  const data = config.getRange(2, 1, config.getLastRow() - 1, 4).getValues();
  const idx = data.findIndex(row => row[0] === email);
  if (idx >= 0) {
    const userData = data[idx];
    config.deleteRow(idx + 2);
    logAction('Eliminar Usuario', `Usuario: ${userData[1]} (${email})`);
  }
  return getUsuarios();
}

function addTarea(data) {
  const tareas = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.TAREAS);
  const campos = getCampos();
  const headers = campos.map(c => c[0]);
  const newRow = [generateTaskId()];

  for (let i = 0; i < headers.length; i++) {
    const campo = campos[i];
    const tipo = campo[1];
    let valor = data[headers[i]] || '';

    if (tipo === 'fecha' && valor) {
      try { valor = new Date(valor); } catch (e) { valor = ''; }
    }
    if (tipo === 'numero' && valor) {
      valor = Number(valor);
    }

    newRow.push(valor);
  }

  tareas.appendRow(newRow);
  logAction('Agregar Tarea', `Tarea creada: ${data['Título'] || 'Sin título'}`, newRow[0]);
  return newRow[0];
}

function updateTareaRow(row, data) {
  const tareas = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.TAREAS);
  const campos = getCampos();
  const headers = ['ID', ...campos.map(c => c[0])];

  for (const key of Object.keys(data)) {
    const colIdx = headers.indexOf(key);
    if (colIdx >= 0) {
      tareas.getRange(row, colIdx + 1).setValue(data[key]);
    }
  }

  logAction('Actualizar Tarea', JSON.stringify(data), tareas.getRange(row, 1).getValue());
}

function getTareasByUser(email) {
  const tareas = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.TAREAS);
  const campos = getCampos();
  const headers = ['ID', ...campos.map(c => c[0])];
  const respIdx = headers.indexOf('Responsable');
  if (respIdx === -1) return [];

  const data = tareas.getDataRange().getValues();
  if (data.length < 2) return [];

  const result = [];
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    if (!row[0]) continue;

    const responsable = row[respIdx]?.toString()?.trim()?.toLowerCase() || '';
    if (responsable && responsable === email?.toLowerCase()) {
      const obj = { _row: i + 1 };
      headers.forEach((h, idx) => { obj[h] = row[idx]; });
      result.push(obj);
    }
  }
  return result;
}

function getTodasTareas() {
  const tareas = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.TAREAS);
  const campos = getCampos();
  const headers = ['ID', ...campos.map(c => c[0])];
  const data = tareas.getDataRange().getValues();
  if (data.length < 2) return [];

  const result = [];
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    if (!row[0]) continue;
    const obj = { _row: i + 1 };
    headers.forEach((h, idx) => { obj[h] = row[idx]; });
    result.push(obj);
  }
  return result;
}
