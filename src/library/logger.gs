/**
 * SMA.Logger - Logging Module
 * 
 * Handles logging to Google Sheets and Stackdriver (built-in Apps Script logging).
 * 
 * @namespace SMA.Logger
 */

var SMA = SMA || {};

SMA.Logger = (function() {
  'use strict';

  var LOG_LEVELS = {
    DEBUG: 'DEBUG',
    INFO: 'INFO',
    WARN: 'WARN',
    ERROR: 'ERROR',
    CRITICAL: 'CRITICAL'
  };

  var SHEET_NAME = 'Logs';

  /**
   * Write log entry to sheet
   * @param {string} level - Log level
   * @param {string} module - Module name
   * @param {string} message - Log message
   * @param {Object} meta - Additional metadata
   */
  function writeToSheet(level, module, message, meta) {
    try {
      var ss = SpreadsheetApp.getActiveSpreadsheet();
      var sheet = ss.getSheetByName(SHEET_NAME);

      if (!sheet) {
        Logger.log('Logs sheet not found');
        return;
      }

      var timestamp = SMA.Utils.getCurrentTime();
      var metaStr = meta ? JSON.stringify(meta) : '';

      var logEntry = [
        timestamp,
        level,
        module,
        message,
        metaStr
      ];

      sheet.appendRow(logEntry);
      
      // Limit log entries to last 1000 rows
      var lastRow = sheet.getLastRow();
      if (lastRow > 1000) {
        var rowsToDelete = lastRow - 1000;
        sheet.deleteRows(2, rowsToDelete);
      }

      SpreadsheetApp.flush();
    } catch (e) {
      Logger.log('Error writing log to sheet: ' + e.toString());
    }
  }

  /**
   * Write log entry to Stackdriver
   * @param {string} level - Log level
   * @param {string} module - Module name
   * @param {string} message - Log message
   * @param {Object} meta - Additional metadata
   */
  function writeToStackdriver(level, module, message, meta) {
    var fullMessage = '[' + level + '][' + module + '] ' + message;
    
    if (meta) {
      fullMessage += ' | Meta: ' + JSON.stringify(meta);
    }

    switch (level) {
      case LOG_LEVELS.DEBUG:
        Logger.log(fullMessage);
        break;
      case LOG_LEVELS.INFO:
        Logger.log(fullMessage);
        break;
      case LOG_LEVELS.WARN:
        Logger.log(fullMessage);
        break;
      case LOG_LEVELS.ERROR:
        Logger.log('ERROR: ' + fullMessage);
        break;
      case LOG_LEVELS.CRITICAL:
        Logger.log('CRITICAL: ' + fullMessage);
        break;
      default:
        Logger.log(fullMessage);
    }
  }

  /**
   * Main log function
   * @param {string} level - Log level (DEBUG, INFO, WARN, ERROR, CRITICAL)
   * @param {string} module - Module name
   * @param {string} message - Log message
   * @param {Object} meta - Additional metadata
   */
  function log(level, module, message, meta) {
    // Always log to Stackdriver
    writeToStackdriver(level, module, message, meta);

    // Also log to sheet
    writeToSheet(level, module, message, meta);
  }

  /**
   * Log debug message
   * @param {string} module - Module name
   * @param {string} message - Log message
   * @param {Object} meta - Additional metadata
   */
  function debug(module, message, meta) {
    log(LOG_LEVELS.DEBUG, module, message, meta);
  }

  /**
   * Log info message
   * @param {string} module - Module name
   * @param {string} message - Log message
   * @param {Object} meta - Additional metadata
   */
  function info(module, message, meta) {
    log(LOG_LEVELS.INFO, module, message, meta);
  }

  /**
   * Log warning message
   * @param {string} module - Module name
   * @param {string} message - Log message
   * @param {Object} meta - Additional metadata
   */
  function warn(module, message, meta) {
    log(LOG_LEVELS.WARN, module, message, meta);
  }

  /**
   * Log error message
   * @param {string} module - Module name
   * @param {string} message - Log message
   * @param {Object} meta - Additional metadata
   */
  function error(module, message, meta) {
    log(LOG_LEVELS.ERROR, module, message, meta);
  }

  /**
   * Log critical message
   * @param {string} module - Module name
   * @param {string} message - Log message
   * @param {Object} meta - Additional metadata
   */
  function critical(module, message, meta) {
    log(LOG_LEVELS.CRITICAL, module, message, meta);
  }

  /**
   * Clear logs
   */
  function clearLogs() {
    try {
      var ss = SpreadsheetApp.getActiveSpreadsheet();
      var sheet = ss.getSheetByName(SHEET_NAME);

      if (sheet) {
        // Keep header row
        var lastRow = sheet.getLastRow();
        if (lastRow > 1) {
          sheet.deleteRows(2, lastRow - 1);
        }
      }
    } catch (e) {
      Logger.log('Error clearing logs: ' + e.toString());
    }
  }

  /**
   * Export logs to text
   * @param {number} days - Number of days to export
   * @returns {string} Exported logs as text
   */
  function exportLogs(days) {
    try {
      var ss = SpreadsheetApp.getActiveSpreadsheet();
      var sheet = ss.getSheetByName(SHEET_NAME);

      if (!sheet) return '';

      days = days || 7;
      var cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - days);

      var data = sheet.getDataRange().getValues();
      var logs = [];

      // Add header
      logs.push('Timestamp\tLevel\tModule\tMessage\tMeta');

      // Process rows
      for (var i = 1; i < data.length; i++) {
        var row = data[i];
        var timestamp = new Date(row[0]);

        if (timestamp >= cutoffDate) {
          logs.push(row.join('\t'));
        }
      }

      return logs.join('\n');
    } catch (e) {
      Logger.log('Error exporting logs: ' + e.toString());
      return '';
    }
  }

  return {
    log: log,
    debug: debug,
    info: info,
    warn: warn,
    error: error,
    critical: critical,
    clearLogs: clearLogs,
    exportLogs: exportLogs,
    LOG_LEVELS: LOG_LEVELS
  };
})();

