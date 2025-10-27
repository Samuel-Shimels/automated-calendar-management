/**
 * SMA.Config - Configuration Module
 * 
 * Handles environment variables, named ranges, and configuration management.
 * Uses PropertiesService for secrets and SpreadsheetApp for named ranges.
 * 
 * @namespace SMA.Config
 */

var SMA = SMA || {};

SMA.Config = (function() {
  'use strict';

  var PROPERTY_KEYS = {
    WHATSAPP_API_URL: 'WHATSAPP_API_URL',
    WHATSAPP_TOKEN: 'WHATSAPP_TOKEN',
    ADMIN_EMAIL: 'ADMIN_EMAIL',
    DEFAULT_CALENDAR_ID: 'DEFAULT_CALENDAR_ID',
    ENVIRONMENT: 'ENVIRONMENT' // 'development' or 'production'
  };

  var NAMED_RANGES = {
    CONFIG_SHEET: 'Config',
    SCHEDULE_SHEET: 'Schedule_Master',
    CALENDAR_MAP_SHEET: 'Calendar_Map',
    LOGS_SHEET: 'Logs'
  };

  /**
   * Get a property from PropertiesService
   * @param {string} key - The property key
   * @returns {string|null} The property value or null if not found
   */
  function getProperty(key) {
    var properties = PropertiesService.getScriptProperties();
    return properties.getProperty(key);
  }

  /**
   * Set a property in PropertiesService
   * @param {string} key - The property key
   * @param {string} value - The property value
   */
  function setProperty(key, value) {
    var properties = PropertiesService.getScriptProperties();
    properties.setProperty(key, value);
  }

  /**
   * Get all configuration properties
   * @returns {Object} All configuration properties
   */
  function getAllProperties() {
    return {
      WHATSAPP_API_URL: getProperty(PROPERTY_KEYS.WHATSAPP_API_URL),
      WHATSAPP_TOKEN: getProperty(PROPERTY_KEYS.WHATSAPP_TOKEN),
      ADMIN_EMAIL: getProperty(PROPERTY_KEYS.ADMIN_EMAIL),
      DEFAULT_CALENDAR_ID: getProperty(PROPERTY_KEYS.DEFAULT_CALENDAR_ID),
      ENVIRONMENT: getProperty(PROPERTY_KEYS.ENVIRONMENT) || 'development'
    };
  }

  /**
   * Load configuration from Config sheet in Spreadsheet
   * @returns {Object} Configuration object
   */
  function loadFromSheet() {
    try {
      var ss = SpreadsheetApp.getActiveSpreadsheet();
      var configSheet = ss.getSheetByName(NAMED_RANGES.CONFIG_SHEET);
      
      if (!configSheet) {
        Logger.log('Config sheet not found');
        return {};
      }

      var data = configSheet.getDataRange().getValues();
      var config = {};

      // Skip header row
      for (var i = 1; i < data.length; i++) {
        var key = data[i][0];
        var value = data[i][1];
        if (key && value) {
          config[key] = value;
        }
      }

      return config;
    } catch (e) {
      Logger.log('Error loading config from sheet: ' + e.toString());
      return {};
    }
  }

  /**
   * Get a named range value
   * @param {string} rangeName - The named range name
   * @returns {Range|null} The range or null if not found
   */
  function getNamedRange(rangeName) {
    try {
      var ss = SpreadsheetApp.getActiveSpreadsheet();
      return ss.getRangeByName(rangeName);
    } catch (e) {
      Logger.log('Named range not found: ' + rangeName);
      return null;
    }
  }

  /**
   * Validate required configuration
   * @returns {Object} Validation result with isValid flag and missing keys
   */
  function validateConfig() {
    var requiredProps = [
      PROPERTY_KEYS.WHATSAPP_API_URL,
      PROPERTY_KEYS.DEFAULT_CALENDAR_ID
    ];

    var missing = [];
    for (var i = 0; i < requiredProps.length; i++) {
      if (!getProperty(requiredProps[i])) {
        missing.push(requiredProps[i]);
      }
    }

    return {
      isValid: missing.length === 0,
      missing: missing
    };
  }

  return {
    getProperty: getProperty,
    setProperty: setProperty,
    getAllProperties: getAllProperties,
    loadFromSheet: loadFromSheet,
    getNamedRange: getNamedRange,
    validateConfig: validateConfig,
    PROPERTY_KEYS: PROPERTY_KEYS,
    NAMED_RANGES: NAMED_RANGES
  };
})();

