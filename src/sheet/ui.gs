/**
 * UI Module - Sheet Bound
 * 
 * Handles user interface, menus, and dialogs for the bound sheet.
 * This file is bound to a Google Sheet and provides menu items and UI controls.
 */

/**
 * Create menu when sheet opens
 */
function onOpen() {
  var ui = SpreadsheetApp.getUi();
  
  ui.createMenu('📅 Schedule Automation')
    .addItem('🔄 Run Sync Now', 'runSyncMenu')
    .addItem('📥 Import from Calendars', 'importCalendarsMenu')
    .addSeparator()
    .addItem('⚙️ Initialize Sheets', 'initializeSheetsMenu')
    .addItem('📊 View Status Summary', 'viewStatusSummary')
    .addItem('🔍 Run Health Check', 'runHealthCheck')
    .addSeparator()
    .addItem('⚙️ Configure Settings', 'configureSettings')
    .addItem('📝 View Logs', 'viewLogs')
    .addSeparator()
    .addSubMenu(ui.createMenu('🧪 Testing')
      .addItem('Run Tests', 'runAllTests')
      .addItem('Test Configuration', 'testConfig')
      .addItem('Test Utils', 'testUtils'))
    .addToUi();
}

/**
 * Menu action: Run sync now
 */
function runSyncMenu() {
  var ui = SpreadsheetApp.getUi();
  
  var response = ui.alert(
    'Run Sync',
    'This will sync all pending events to Google Calendar. Continue?',
    ui.ButtonSet.OK_CANCEL
  );

  if (response === ui.Button.OK) {
    try {
      var result = SMA.Orchestrator.runSync();
      
      ui.alert(
        'Sync Complete',
        'Processed: ' + result.processed + '\n' +
        'Successful: ' + result.successful + '\n' +
        'Failed: ' + result.failed,
        ui.ButtonSet.OK
      );
    } catch (e) {
      ui.alert('Error', 'An error occurred: ' + e.toString(), ui.ButtonSet.OK);
    }
  }
}

/**
 * Menu action: Import from calendars
 */
function importCalendarsMenu() {
  var ui = SpreadsheetApp.getUi();
  
  var html = HtmlService.createHtmlOutputFromFile('importCalendars')
    .setWidth(400)
    .setHeight(300);
  
  ui.showModalDialog(html, 'Import from Calendars');
}

/**
 * Execute import with custom date range
 */
function executeImport(startDateStr, endDateStr) {
  try {
    var startDate = new Date(startDateStr);
    var endDate = new Date(endDateStr);
    
    var result = SMA.Orchestrator.importCalendars(startDate, endDate);
    
    return {
      success: true,
      message: 'Imported ' + result.imported + ' events',
      imported: result.imported
    };
  } catch (e) {
    return {
      success: false,
      message: 'Error: ' + e.toString()
    };
  }
}

/**
 * Menu action: View status summary
 */
function viewStatusSummary() {
  var ui = SpreadsheetApp.getUi();
  
  try {
    var summary = SMA.Orchestrator.getStatusSummary();
    
    ui.alert(
      'Status Summary',
      'Total Events: ' + summary.total + '\n' +
      'Pending: ' + summary.pending + '\n' +
      'Synced: ' + summary.synced + '\n' +
      'Errors: ' + summary.error,
      ui.ButtonSet.OK
    );
  } catch (e) {
    ui.alert('Error', 'An error occurred: ' + e.toString(), ui.ButtonSet.OK);
  }
}

/**
 * Menu action: Run health check
 */
function runHealthCheck() {
  var ui = SpreadsheetApp.getUi();
  
  try {
    var health = SMA.Orchestrator.healthCheck();
    
    var message = health.healthy ? '✅ System is healthy\n\n' : '⚠️ Issues detected\n\n';
    
    for (var i = 0; i < health.checks.length; i++) {
      var check = health.checks[i];
      var status = check.healthy ? '✅' : '❌';
      message += status + ' ' + check.name + ': ' + check.message + '\n';
    }
    
    ui.alert('Health Check', message, ui.ButtonSet.OK);
  } catch (e) {
    ui.alert('Error', 'An error occurred: ' + e.toString(), ui.ButtonSet.OK);
  }
}

/**
 * Menu action: Configure settings
 */
function configureSettings() {
  var ui = SpreadsheetApp.getUi();
  
  var html = HtmlService.createHtmlOutputFromFile('configureSettings')
    .setWidth(600)
    .setHeight(500);
  
  ui.showModalDialog(html, 'Configure Settings');
}

/**
 * Get current settings
 */
function getCurrentSettings() {
  return SMA.Config.getAllProperties();
}

/**
 * Get status summary for UI
 */
function getStatusSummary() {
  return SMA.Orchestrator.getStatusSummary();
}

/**
 * Run health check for UI
 */
function runHealthCheck() {
  return SMA.Orchestrator.healthCheck();
}

/**
 * Menu action: Initialize sheets
 */
function initializeSheetsMenu() {
  var ui = SpreadsheetApp.getUi();
  
  var response = ui.alert(
    'Initialize Sheets',
    'This will create all required sheets with proper headers and formatting. Continue?',
    ui.ButtonSet.OK_CANCEL
  );

  if (response === ui.Button.OK) {
    var result = initializeSheetsStructure();
    
    if (result.success) {
      ui.alert('Success', result.message, ui.ButtonSet.OK);
    } else {
      ui.alert('Error', result.message, ui.ButtonSet.OK);
    }
  }
}

/**
 * Save settings
 */
function saveSettings(settings) {
  try {
    for (var key in settings) {
      if (settings.hasOwnProperty(key)) {
        SMA.Config.setProperty(key, settings[key]);
      }
    }
    
    return {
      success: true,
      message: 'Settings saved successfully'
    };
  } catch (e) {
    return {
      success: false,
      message: 'Error saving settings: ' + e.toString()
    };
  }
}

/**
 * Menu action: View logs
 */
function viewLogs() {
  var ui = SpreadsheetApp.getUi();
  
  var response = ui.alert(
    'View Logs',
    'Would you like to view recent logs?',
    ui.ButtonSet.YES_NO
  );

  if (response === ui.Button.YES) {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('Logs');
    
    if (sheet) {
      ss.setActiveSheet(sheet);
    } else {
      ui.alert('Error', 'Logs sheet not found', ui.ButtonSet.OK);
    }
  }
}

/**
 * Menu action: Run all tests
 */
function runAllTests() {
  var ui = SpreadsheetApp.getUi();
  
  ui.alert('Running Tests', 'Please check the logs for test results...', ui.ButtonSet.OK);
  
  try {
    var results = SMA.Tests.runAllTests();
    
    var html = SMA.Tests.getResultsAsHTML();
    var output = HtmlService.createHtmlOutput(html)
      .setWidth(800)
      .setHeight(600)
      .setTitle('Test Results');
    
    SpreadsheetApp.getUi().showModalDialog(output, 'Test Results');
  } catch (e) {
    ui.alert('Error', 'An error occurred running tests: ' + e.toString(), ui.ButtonSet.OK);
  }
}

/**
 * Menu action: Test config
 */
function testConfig() {
  var ui = SpreadsheetApp.getUi();
  ui.alert('Testing', 'Please check the logs for results...', ui.ButtonSet.OK);
  SMA.Tests.testConfig();
}

/**
 * Menu action: Test utils
 */
function testUtils() {
  var ui = SpreadsheetApp.getUi();
  ui.alert('Testing', 'Please check the logs for results...', ui.ButtonSet.OK);
  SMA.Tests.testUtils();
}

/**
 * Sidebar with dashboard
 */
function showDashboard() {
  var html = HtmlService.createHtmlOutputFromFile('dashboard')
    .setTitle('Schedule Automation Dashboard')
    .setWidth(300);
  
  SpreadsheetApp.getUi().showSidebar(html);
}

/**
 * Initialize sheets structure - run this once to create all required sheets
 */
function initializeSheetsStructure() {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    
    // Delete default sheet if it exists and is empty
    var defaultSheet = ss.getActiveSheet();
    if (defaultSheet.getLastRow() === 0 && defaultSheet.getLastColumn() === 0) {
      ss.deleteSheet(defaultSheet);
    }
    
    // Create Schedule_Master sheet
    createOrUpdateSheet('Schedule_Master', [
      ['EventID', 'UID', 'Title', 'Description', 'StartDateTime', 'EndDateTime', 
       'Owner', 'CalendarIDs', 'Status', 'LastSynced', 'WhatsAppSent', 'Notes']
    ]);
    
    // Create Calendar_Map sheet
    createOrUpdateSheet('Calendar_Map', [
      ['Owner', 'CalendarID', 'Active']
    ]);
    
    // Create Config sheet
    createOrUpdateSheet('Config', [
      ['Key', 'Value']
    ]);
    
    // Create Logs sheet
    createOrUpdateSheet('Logs', [
      ['Timestamp', 'Level', 'Module', 'Message', 'Meta']
    ]);
    
    // Format the sheets
    formatSheets(ss);
    
    // Log the initialization
    Logger.log('Sheets initialized successfully');
    
    SpreadsheetApp.getUi().alert(
      'Initialization Complete',
      'All required sheets have been created successfully!',
      SpreadsheetApp.getUi().ButtonSet.OK
    );
    
    return { success: true, message: 'Sheets initialized successfully' };
  } catch (e) {
    Logger.log('Error initializing sheets: ' + e.toString());
    SpreadsheetApp.getUi().alert(
      'Initialization Error',
      'Error: ' + e.toString(),
      SpreadsheetApp.getUi().ButtonSet.OK
    );
    return { success: false, message: e.toString() };
  }
}

/**
 * Helper function to create or update a sheet
 */
function createOrUpdateSheet(sheetName, headers) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(sheetName);
  
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }
  
  // Clear existing data
  sheet.clear();
  
  // Add headers
  var headerRange = sheet.getRange(1, 1, 1, headers[0].length);
  headerRange.setValues(headers);
  
  // Format headers
  headerRange.setFontWeight('bold');
  headerRange.setBackground('#4285f4');
  headerRange.setFontColor('white');
  
  // Auto-resize columns
  for (var i = 1; i <= headers[0].length; i++) {
    sheet.autoResizeColumn(i);
  }
  
  return sheet;
}

/**
 * Format sheets with colors and formatting
 */
function formatSheets(ss) {
  var sheetNames = ['Schedule_Master', 'Calendar_Map', 'Config', 'Logs'];
  
  for (var i = 0; i < sheetNames.length; i++) {
    var sheet = ss.getSheetByName(sheetNames[i]);
    if (sheet) {
      // Freeze header row
      sheet.setFrozenRows(1);
      
      // Format specific columns if needed
      if (sheetNames[i] === 'Schedule_Master') {
        // Format datetime columns
        var startDateCol = sheet.getRange('E2:E1000');
        var endDateCol = sheet.getRange('F2:F1000');
        var lastSyncedCol = sheet.getRange('J2:J1000');
        
        var dateFormat = 'yyyy-MM-dd HH:mm';
        startDateCol.setNumberFormat(dateFormat);
        endDateCol.setNumberFormat(dateFormat);
        lastSyncedCol.setNumberFormat(dateFormat);
        
        // Format Status column
        var statusCol = sheet.getRange('I2:I1000');
        var statusRule = SpreadsheetApp.newConditionalFormatRule()
          .setRanges([statusCol])
          .whenTextEqualTo('synced')
          .setBackground('#d4edda')
          .setFontColor('#155724')
          .build();
        sheet.setConditionalFormatRules([statusRule]);
        
        statusRule = SpreadsheetApp.newConditionalFormatRule()
          .setRanges([statusCol])
          .whenTextEqualTo('error')
          .setBackground('#f8d7da')
          .setFontColor('#721c24')
          .build();
        sheet.setConditionalFormatRules([statusRule]);
        
        statusRule = SpreadsheetApp.newConditionalFormatRule()
          .setRanges([statusCol])
          .whenTextEqualTo('pending')
          .setBackground('#fff3cd')
          .setFontColor('#856404')
          .build();
        sheet.setConditionalFormatRules([statusRule]);
      }
    }
  }
}

