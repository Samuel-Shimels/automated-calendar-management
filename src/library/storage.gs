/**
 * SMA.Storage - Storage & Data Management Module
 * 
 * Handles CRUD operations on Sheets data, calendar mappings, and data validation.
 * 
 * @namespace SMA.Storage
 */

var SMA = SMA || {};

SMA.Storage = (function() {
  'use strict';

  var SHEET_NAMES = {
    SCHEDULE: 'Schedule_Master',
    CALENDAR_MAP: 'Calendar_Map',
    LOGS: 'Logs',
    CONFIG: 'Config'
  };

  var COLUMNS = {
    SCHEDULE: {
      EVENT_ID: 0, // A
      UID: 1, // B
      TITLE: 2, // C
      DESCRIPTION: 3, // D
      START_DATE_TIME: 4, // E
      END_DATE_TIME: 5, // F
      OWNER: 6, // G
      CALENDAR_IDS: 7, // H
      STATUS: 8, // I
      LAST_SYNCED: 9, // J
      WHATSAPP_SENT: 10, // K
      NOTES: 11 // L
    },
    CALENDAR_MAP: {
      OWNER: 0, // A
      CALENDAR_ID: 1, // B
      ACTIVE: 2 // C
    }
  };

  /**
   * Get sheet by name
   * @param {string} sheetName - Name of the sheet
   * @returns {Sheet|null} Sheet object or null
   */
  function getSheet(sheetName) {
    try {
      var ss = SpreadsheetApp.getActiveSpreadsheet();
      return ss.getSheetByName(sheetName);
    } catch (e) {
      Logger.log('Error getting sheet: ' + sheetName + ' - ' + e.toString());
      return null;
    }
  }

  /**
   * Get all pending events
   * @returns {Array} Array of event objects
   */
  function getPendingEvents() {
    var sheet = getSheet(SHEET_NAMES.SCHEDULE);
    if (!sheet) return [];

    var data = sheet.getDataRange().getValues();
    var pendingEvents = [];

    // Skip header row
    for (var i = 1; i < data.length; i++) {
      var row = data[i];
      var status = row[COLUMNS.SCHEDULE.STATUS];
      
      if (status && status.toLowerCase() === 'pending') {
        pendingEvents.push({
          rowNumber: i + 1,
          eventId: row[COLUMNS.SCHEDULE.EVENT_ID],
          uid: row[COLUMNS.SCHEDULE.UID],
          title: row[COLUMNS.SCHEDULE.TITLE],
          description: row[COLUMNS.SCHEDULE.DESCRIPTION],
          startDateTime: row[COLUMNS.SCHEDULE.START_DATE_TIME],
          endDateTime: row[COLUMNS.SCHEDULE.END_DATE_TIME],
          owner: row[COLUMNS.SCHEDULE.OWNER],
          calendarIds: row[COLUMNS.SCHEDULE.CALENDAR_IDS],
          status: status,
          lastSynced: row[COLUMNS.SCHEDULE.LAST_SYNCED],
          whatsappSent: row[COLUMNS.SCHEDULE.WHATSAPP_SENT],
          notes: row[COLUMNS.SCHEDULE.NOTES]
        });
      }
    }

    return pendingEvents;
  }

  /**
   * Get all events (for import/sync operations)
   * @returns {Array} Array of all event objects
   */
  function getAllEvents() {
    var sheet = getSheet(SHEET_NAMES.SCHEDULE);
    if (!sheet) return [];

    var data = sheet.getDataRange().getValues();
    var events = [];

    // Skip header row
    for (var i = 1; i < data.length; i++) {
      var row = data[i];
      if (row[COLUMNS.SCHEDULE.TITLE]) { // Only if has a title
        events.push({
          rowNumber: i + 1,
          eventId: row[COLUMNS.SCHEDULE.EVENT_ID],
          uid: row[COLUMNS.SCHEDULE.UID],
          title: row[COLUMNS.SCHEDULE.TITLE],
          description: row[COLUMNS.SCHEDULE.DESCRIPTION],
          startDateTime: row[COLUMNS.SCHEDULE.START_DATE_TIME],
          endDateTime: row[COLUMNS.SCHEDULE.END_DATE_TIME],
          owner: row[COLUMNS.SCHEDULE.OWNER],
          calendarIds: row[COLUMNS.SCHEDULE.CALENDAR_IDS],
          status: row[COLUMNS.SCHEDULE.STATUS],
          lastSynced: row[COLUMNS.SCHEDULE.LAST_SYNCED],
          whatsappSent: row[COLUMNS.SCHEDULE.WHATSAPP_SENT],
          notes: row[COLUMNS.SCHEDULE.NOTES]
        });
      }
    }

    return events;
  }

  /**
   * Update event status
   * @param {number} rowNumber - Row number in sheet
   * @param {string} status - New status
   * @param {string} eventId - Calendar event ID (optional)
   */
  function updateStatus(rowNumber, status, eventId) {
    var sheet = getSheet(SHEET_NAMES.SCHEDULE);
    if (!sheet) return;

    try {
      // Update status column (I)
      sheet.getRange(rowNumber, COLUMNS.SCHEDULE.STATUS + 1).setValue(status);
      
      // Update last synced column (J)
      sheet.getRange(rowNumber, COLUMNS.SCHEDULE.LAST_SYNCED + 1)
        .setValue(SMA.Utils.getCurrentTime());
      
      // Update event ID if provided
      if (eventId) {
        sheet.getRange(rowNumber, COLUMNS.SCHEDULE.EVENT_ID + 1).setValue(eventId);
      }

      SpreadsheetApp.flush();
    } catch (e) {
      Logger.log('Error updating status: ' + e.toString());
    }
  }

  /**
   * Update WhatsApp sent status
   * @param {number} rowNumber - Row number in sheet
   * @param {boolean} sent - WhatsApp sent status
   */
  function updateWhatsAppSent(rowNumber, sent) {
    var sheet = getSheet(SHEET_NAMES.SCHEDULE);
    if (!sheet) return;

    try {
      sheet.getRange(rowNumber, COLUMNS.SCHEDULE.WHATSAPP_SENT + 1)
        .setValue(sent);
      SpreadsheetApp.flush();
    } catch (e) {
      Logger.log('Error updating WhatsApp status: ' + e.toString());
    }
  }

  /**
   * Add new event to sheet
   * @param {Object} eventData - Event data object
   * @returns {number} Row number of added event
   */
  function addEvent(eventData) {
    var sheet = getSheet(SHEET_NAMES.SCHEDULE);
    if (!sheet) return -1;

    try {
      // Generate UID if not provided
      var uid = eventData.uid || SMA.Utils.generateUUID();
      
      var newRow = [
        '', // EventID (will be set after calendar sync)
        uid,
        eventData.title,
        eventData.description || '',
        eventData.startDateTime,
        eventData.endDateTime,
        eventData.owner,
        eventData.calendarIds || '',
        'pending',
        '', // LastSynced
        false, // WhatsAppSent
        eventData.notes || ''
      ];

      sheet.appendRow(newRow);
      SpreadsheetApp.flush();

      return sheet.getLastRow();
    } catch (e) {
      Logger.log('Error adding event: ' + e.toString());
      return -1;
    }
  }

  /**
   * Get calendar mapping
   * @returns {Object} Map of owner to calendar ID
   */
  function getCalendarMap() {
    var sheet = getSheet(SHEET_NAMES.CALENDAR_MAP);
    if (!sheet) return {};

    var data = sheet.getDataRange().getValues();
    var mapping = {};

    // Skip header row
    for (var i = 1; i < data.length; i++) {
      var row = data[i];
      var owner = row[COLUMNS.CALENDAR_MAP.OWNER];
      var calendarId = row[COLUMNS.CALENDAR_MAP.CALENDAR_ID];
      var active = row[COLUMNS.CALENDAR_MAP.ACTIVE];

      if (owner && calendarId && active) {
        mapping[owner] = calendarId;
      }
    }

    return mapping;
  }

  /**
   * Get calendar ID for owner
   * @param {string} owner - Owner name
   * @returns {string|null} Calendar ID
   */
  function getCalendarIdForOwner(owner) {
    var mapping = getCalendarMap();
    return mapping[owner] || null;
  }

  /**
   * Parse calendar IDs string (comma-separated)
   * @param {string} calendarIds - Comma-separated calendar IDs
   * @returns {Array} Array of calendar IDs
   */
  function parseCalendarIds(calendarIds) {
    if (!calendarIds) return [];
    return calendarIds.split(',').map(function(id) {
      return SMA.Utils.sanitize(id);
    }).filter(function(id) {
      return id.length > 0;
    });
  }

  /**
   * Validate event data
   * @param {Object} eventData - Event data to validate
   * @returns {Object} Validation result
   */
  function validateEvent(eventData) {
    var errors = [];

    if (!eventData.title) {
      errors.push('Title is required');
    }

    if (!eventData.startDateTime) {
      errors.push('Start date/time is required');
    }

    if (!eventData.endDateTime) {
      errors.push('End date/time is required');
    }

    if (eventData.startDateTime >= eventData.endDateTime) {
      errors.push('End date/time must be after start date/time');
    }

    if (!eventData.owner) {
      errors.push('Owner is required');
    }

    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }

  return {
    getPendingEvents: getPendingEvents,
    getAllEvents: getAllEvents,
    updateStatus: updateStatus,
    updateWhatsAppSent: updateWhatsAppSent,
    addEvent: addEvent,
    getCalendarMap: getCalendarMap,
    getCalendarIdForOwner: getCalendarIdForOwner,
    parseCalendarIds: parseCalendarIds,
    validateEvent: validateEvent,
    SHEET_NAMES: SHEET_NAMES,
    COLUMNS: COLUMNS
  };
})();

