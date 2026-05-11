const SHEET_NAMES = {
  CONFIG: '⚙️ Config',
  TAREAS: '📋 Tareas',
  DASHBOARD: '📊 Dashboard',
  LOG: '📜 Log'
};

const CONFIG_RANGES = {
  USUARIOS_START: 1,
  USUARIOS_HEADERS: ['Email', 'Nombre', 'Rol Admin', 'Equipo/Área'],
  CAMPOS_START: 8,
  CAMPOS_HEADERS: ['Nombre Campo', 'Tipo', 'Valores Permitidos', 'Requerido']
};

function onOpen() {
  const ui = SpreadsheetApp.getUi();
  const menu = ui.createMenu('Dashboard LM');
  menu.addItem('📊 Abrir Dashboard', 'showDashboard');
  menu.addSeparator();
  menu.addItem('⚙️ Administrar Campos', 'showAdminFields');
  menu.addItem('👥 Administrar Usuarios', 'showAdminUsers');
  menu.addSeparator();
  menu.addItem('🔄 Sincronizar Configuración', 'syncConfig');
  menu.addUi();
}

function setupSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  Object.values(SHEET_NAMES).forEach(name => {
    let sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
    }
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
    .setValues([CONFIG_RANGES.USUARIOS_HEADERS])
    .setFontWeight('bold')
    .setBackground('#1a73e8')
    .setFontColor('#ffffff');

  config.getRange(CONFIG_RANGES.CAMPOS_START, 1, 1, CONFIG_RANGES.CAMPOS_HEADERS.length)
    .setValues([CONFIG_RANGES.CAMPOS_HEADERS])
    .setFontWeight('bold')
    .setBackground('#1a73e8')
    .setFontColor('#ffffff');

  config.getRange('A2').setValue('admin@ejemplo.com');
  config.getRange('B2').setValue('Admin');
  config.getRange('C2').setValue('Sí');
  config.getRange('D2').setValue('Dirección');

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
    .setFontWeight('bold')
    .setBackground('#1a73e8')
    .setFontColor('#ffffff');
}

function getCurrentUserEmail() {
  const session = Session.getActiveUser();
  return session ? session.getEmail() : 'unknown@email.com';
}

function isAdmin(email) {
  const config = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.CONFIG);
  const data = config.getRange(2, 1, config.getLastRow() - 1, 3).getValues();
  for (let i = 0; i < data.length; i++) {
    if (data[i][0] === email && data[i][2]?.toString().toLowerCase() === 'sí') {
      return true;
    }
  }
  return false;
}
