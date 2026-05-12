const SHEET_NAMES = {
  CONFIG: '⚙️ Config',
  TAREAS: '📋 Tareas',
  DASHBOARD: '📊 Dashboard',
  LOG: '📜 Log'
};

const CONFIG_RANGES = {
  USUARIOS_START: 1,
  USUARIOS_HEADERS: ['Email', 'Nombre', 'Rol Admin', 'Equipo/Área'],
  WEBAPP_URL_ROW: 5,
  CAMPOS_START: 8,
  CAMPOS_HEADERS: ['Nombre Campo', 'Tipo', 'Valores Permitidos', 'Requerido']
};

function onOpen() {
  const ui = SpreadsheetApp.getUi();
  const menu = ui.createMenu('Dashboard LM');
  menu.addItem('📊 Abrir Dashboard (sidebar)', 'showDashboard');
  menu.addItem('🌐 Abrir Dashboard (ventana aparte)', 'showWebAppUrl');
  menu.addSeparator();
  menu.addItem('⚙️ Administrar Campos', 'showAdminFields');
  menu.addItem('👥 Administrar Usuarios', 'showAdminUsers');
  menu.addSeparator();
  menu.addItem('🔄 Sincronizar Configuración', 'syncConfig');
  menu.addItem('🔗 Guardar URL de la Web App', 'promptSaveWebAppUrl');
  menu.addItem('🚀 Publicar Web App', 'showDeployInstructions');
  menu.addToUi();
}

function doGet() {
  return HtmlService.createHtmlOutputFromFile('WebApp')
    .setTitle('Dashboard LM')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function setupSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.values(SHEET_NAMES).forEach(name => {
    let sheet = ss.getSheetByName(name);
    if (!sheet) sheet = ss.insertSheet(name);
  });
  setupConfigSheet();
  setupTareasSheet();
  setupLogSheet();
  SpreadsheetApp.getUi().alert('✅ Sheet configurado correctamente.');
}

function setupConfigSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const config = ss.getSheetByName(SHEET_NAMES.CONFIG);
  config.clear();
  config.getRange(1, 1, 1, CONFIG_RANGES.USUARIOS_HEADERS.length)
    .setValues([CONFIG_RANGES.USUARIOS_HEADERS]).setFontWeight('bold').setBackground('#1a73e8').setFontColor('#ffffff');
  config.getRange(CONFIG_RANGES.CAMPOS_START, 1, 1, CONFIG_RANGES.CAMPOS_HEADERS.length)
    .setValues([CONFIG_RANGES.CAMPOS_HEADERS]).setFontWeight('bold').setBackground('#1a73e8').setFontColor('#ffffff');
  config.getRange('A2').setValue('admin@ejemplo.com');
  config.getRange('B2').setValue('Admin');
  config.getRange('C2').setValue('Sí');
  config.getRange('D2').setValue('Dirección');

  config.getRange('A' + CONFIG_RANGES.WEBAPP_URL_ROW).setValue('🌐 Web App URL');
  config.getRange('A' + CONFIG_RANGES.WEBAPP_URL_ROW).setFontWeight('bold').setFontColor('#1a73e8');
  config.getRange('B' + CONFIG_RANGES.WEBAPP_URL_ROW).setValue('https://script.google.com/a/macros/airis-ae.com.mx/s/AKfycbxLKwBuQ91Ln5C4q23OZt4qGxMxmug5ZuoQhraf4w218yY5om8z8TQsitUt-Ys2YfA/exec');
  const camposIniciales = [
    ['Título', 'texto', '', 'Sí'],
    ['Responsable', 'lista', '', 'Sí'],
    ['Área', 'lista', 'Legal, Compliance, Materialidad, Auditoría, Dirección', 'Sí'],
    ['Fecha Inicio', 'fecha', '', 'Sí'],
    ['Fecha Entrega', 'fecha', '', 'Sí'],
    ['Estado', 'lista', 'Pendiente, En Progreso, Completada, Cancelada', 'Sí'],
    ['Prioridad', 'lista', 'Alta, Media, Baja', 'Sí'],
    ['Horas Estimadas', 'numero', '', 'No'],
    ['Notas', 'texto', '', 'No']
  ];
  config.getRange(CONFIG_RANGES.CAMPOS_START + 1, 1, camposIniciales.length, CONFIG_RANGES.CAMPOS_HEADERS.length)
    .setValues(camposIniciales);
}

function setupTareasSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tareas = ss.getSheetByName(SHEET_NAMES.TAREAS);
  tareas.clear();
  syncConfig();
}

function setupLogSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const log = ss.getSheetByName(SHEET_NAMES.LOG);
  log.clear();
  log.getRange(1, 1, 1, 5)
    .setValues([['Fecha', 'Usuario', 'Acción', 'Detalle', 'ID Tarea']])
    .setFontWeight('bold').setBackground('#1a73e8').setFontColor('#ffffff');
}

function getCurrentUserEmail() {
  const session = Session.getActiveUser();
  return session ? session.getEmail() : 'unknown@email.com';
}

function isAdmin(email) {
  const config = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.CONFIG);
  const data = config.getRange(2, 1, config.getLastRow() - 1, 3).getValues();
  for (let i = 0; i < data.length; i++) {
    if (data[i][0] === email && data[i][2]?.toString().toLowerCase() === 'sí') return true;
  }
  return false;
}

function showDashboard() {
  SpreadsheetApp.getUi().showSidebar(
    HtmlService.createHtmlOutputFromFile('Sidebar').setTitle('📊 Dashboard LM').setWidth(400)
  );
}

function showAdminFields() {
  SpreadsheetApp.getUi().showSidebar(
    HtmlService.createHtmlOutputFromFile('AdminFields').setTitle('⚙️ Administrar Campos').setWidth(380)
  );
}

function showAdminUsers() {
  SpreadsheetApp.getUi().showSidebar(
    HtmlService.createHtmlOutputFromFile('AdminUsers').setTitle('👥 Administrar Usuarios').setWidth(380)
  );
}

function getWebAppUrl() {
  try {
    const config = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.CONFIG);
    const url = config.getRange('B' + CONFIG_RANGES.WEBAPP_URL_ROW).getValue();
    return url && url.toString().startsWith('http') ? url.toString().trim() : '';
  } catch (e) {
    return '';
  }
}

function showWebAppUrl() {
  let url = getWebAppUrl();
  if (!url) url = ScriptApp.getService().getUrl();
  if (url) {
    const html = HtmlService.createHtmlOutput(
      '<html><body style="font-family:sans-serif;text-align:center;padding:24px;">' +
      '<h2 style="color:#1a73e8;">🌐 Dashboard LM</h2>' +
      '<p style="margin:16px 0;">Abre el Dashboard en una ventana aparte:</p>' +
      '<a href="' + url + '" target="_blank" ' +
      'style="display:inline-block;padding:12px 24px;background:#1a73e8;color:white;' +
      'text-decoration:none;border-radius:8px;font-weight:600;">' +
      '📊 Abrir Dashboard</a>' +
      '<p style="margin-top:16px;font-size:12px;color:#5f6368;">' +
      'O copia esta URL:<br><code style="font-size:11px;">' + url + '</code></p>' +
      '</body></html>'
    ).setWidth(420).setHeight(220);
    SpreadsheetApp.getUi().showModalDialog(html, 'Dashboard LM - Web App');
  } else {
    SpreadsheetApp.getUi().alert('🚀 No hay URL configurada.\n\n1. Publica la Web App (Implementar → Nueva implementación)\n2. Guarda la URL con "🔗 Guardar URL de la Web App"');
  }
}

function promptSaveWebAppUrl() {
  const ui = SpreadsheetApp.getUi();
  const result = ui.prompt('🔗 Guardar URL de la Web App', 'Pega la URL completa de la Web App:', ui.ButtonSet.OK_CANCEL);
  if (result.getSelectedButton() === ui.Button.OK) {
    const url = result.getResponseText().trim();
    if (url.startsWith('http')) {
      try {
        const config = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.CONFIG);
        config.getRange('B' + CONFIG_RANGES.WEBAPP_URL_ROW).setValue(url);
        ui.alert('✅ URL guardada correctamente.');
      } catch (e) {
        ui.alert('❌ Error al guardar: ' + e.message);
      }
    } else {
      ui.alert('❌ La URL debe empezar con http');
    }
  }
}

function showDeployInstructions() {
  const html = HtmlService.createHtmlOutput(
    '<html><body style="font-family:sans-serif;padding:24px;line-height:1.6;">' +
    '<h2 style="color:#1a73e8;">🚀 Publicar Web App</h2>' +
    '<ol style="font-size:13px;">' +
    '<li>Ve a <strong>Extensiones → Apps Script</strong></li>' +
    '<li>Click en <strong>Implementar → Nueva implementación</strong></li>' +
    '<li>Tipo: <strong>Web App</strong></li>' +
    '<li>Ejecutar como: <strong>Yo</strong></li>' +
    '<li>Acceso: <strong>Cualquier usuario en tu dominio</strong></li>' +
    '<li>Click en Implementar y copia la URL</li>' +
    '</ol></body></html>'
  ).setWidth(450).setHeight(300);
  SpreadsheetApp.getUi().showModalDialog(html, 'Publicar Web App');
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}
