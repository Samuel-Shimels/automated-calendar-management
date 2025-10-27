/**
 * SMA.Orchestrator - Main Orchestration Module
 * 
 * Coordinates sync operations, manages workflow, and handles high-level logic.
 * 
 * @namespace SMA.Orchestrator
 */

var SMA = SMA || {};

SMA.Orchestrator = (function() {
  'use strict';

  var VERSION = '1.0.0';

  /**
   * Main sync function - synchronizes pending events to calendars and sends notifications
   * @returns {Object} Sync summary
   */
  function runSync() {
    SMA.Logger.log('info', 'Orchestrator', 'Starting sync process...');

    var summary = {
      processed: 0,
      successful: 0,
      failed: 0,
      errors: []
    };

    try {
      // Get pending events
      var pendingEvents = SMA.Storage.getPendingEvents();
      summary.processed = pendingEvents.length;

      if (pendingEvents.length === 0) {
        SMA.Logger.log('info', 'Orchestrator', 'No pending events to sync');
        return summary;
      }

      // Process each pending event
      for (var i = 0; i < pendingEvents.length; i++) {
        var event = pendingEvents[i];
        var result = syncEvent(event);

        if (result.success) {
          summary.successful++;
          
          // Update status in sheet
          SMA.Storage.updateStatus(event.rowNumber, 'synced', result.eventId);
          
          // Send WhatsApp notification
          if (event.whatsappSent !== true) {
            var whatsappResult = sendNotificationForEvent(event);
            if (whatsappResult.success) {
              SMA.Storage.updateWhatsAppSent(event.rowNumber, true);
            }
          }
        } else {
          summary.failed++;
          summary.errors.push({
            title: event.title,
            error: result.error
          });

          SMA.Storage.updateStatus(event.rowNumber, 'error');
        }

        SMA.Logger.log('info', 'Orchestrator', 
          'Processed event: ' + event.title + ' (' + (result.success ? 'SUCCESS' : 'FAILED') + ')');
      }

      SMA.Logger.log('info', 'Orchestrator', 
        'Sync completed: ' + summary.successful + '/' + summary.processed + ' successful');

      return summary;
    } catch (e) {
      SMA.Logger.log('error', 'Orchestrator', 'Error in runSync: ' + e.toString());
      summary.errors.push({ error: e.toString() });
      return summary;
    }
  }

  /**
   * Sync a single event to calendar(s)
   * @param {Object} eventData - Event data
   * @returns {Object} Result with success flag
   */
  function syncEvent(eventData) {
    try {
      // Validate event data
      var validation = SMA.Storage.validateEvent(eventData);
      if (!validation.isValid) {
        return {
          success: false,
          error: validation.errors.join(', ')
        };
      }

      // Get calendar IDs
      var calendarIds = SMA.Storage.parseCalendarIds(eventData.calendarIds);
      
      // If no calendar IDs specified, use owner's calendar
      if (calendarIds.length === 0 && eventData.owner) {
        var calendarId = SMA.Storage.getCalendarIdForOwner(eventData.owner);
        if (calendarId) {
          calendarIds = [calendarId];
        }
      }

      // If still no calendars, use default
      if (calendarIds.length === 0) {
        var defaultCalendar = SMA.Config.getProperty(SMA.Config.PROPERTY_KEYS.DEFAULT_CALENDAR_ID);
        if (defaultCalendar) {
          calendarIds = [defaultCalendar];
        }
      }

      if (calendarIds.length === 0) {
        return {
          success: false,
          error: 'No calendar IDs available'
        };
      }

      // Create event in calendar(s)
      var createResult = SMA.CalendarSync.syncToMultipleCalendars(eventData, calendarIds);

      if (createResult.successful.length > 0) {
        // Use first successful calendar event ID
        var eventId = createResult.successful[0];
        return {
          success: true,
          eventId: eventId,
          calendarsSynced: createResult.successful.length
        };
      } else {
        return {
          success: false,
          error: 'Failed to create event in any calendar'
        };
      }
    } catch (e) {
      return {
        success: false,
        error: e.toString()
      };
    }
  }

  /**
   * Import events from calendar(s)
   * @param {Date} startDate - Start date for import
   * @param {Date} endDate - End date for import
   * @returns {Object} Import summary
   */
  function importCalendars(startDate, endDate) {
    SMA.Logger.log('info', 'Orchestrator', 'Starting calendar import...');

    var summary = {
      imported: 0,
      errors: []
    };

    try {
      // Get all active calendars from mapping
      var calendarMap = SMA.Storage.getCalendarMap();
      var calendarIds = Object.values(calendarMap);

      if (calendarIds.length === 0) {
        SMA.Logger.log('warning', 'Orchestrator', 'No active calendars configured');
        return summary;
      }

      // Use default dates if not provided
      startDate = startDate || new Date();
      endDate = endDate || SMA.Utils.addMinutes(startDate, 4320); // 3 days from now

      // Import from each calendar
      for (var i = 0; i < calendarIds.length; i++) {
        var calendarId = calendarIds[i];
        var events = SMA.CalendarSync.importEvents(calendarId, startDate, endDate);

        // Add imported events to schedule sheet
        for (var j = 0; j < events.length; j++) {
          var rowNumber = SMA.Storage.addEvent(events[j]);
          if (rowNumber > 0) {
            summary.imported++;
          }
        }
      }

      SMA.Logger.log('info', 'Orchestrator', 'Import completed: ' + summary.imported + ' events imported');
      return summary;
    } catch (e) {
      SMA.Logger.log('error', 'Orchestrator', 'Error in importCalendars: ' + e.toString());
      summary.errors.push(e.toString());
      return summary;
    }
  }

  /**
   * Send notification for event
   * @param {Object} eventData - Event data
   * @returns {Object} Result with success flag
   */
  function sendNotificationForEvent(eventData) {
    // This would need recipient phone number - add to eventData or get from config
    // For now, return placeholder
    SMA.Logger.log('info', 'Orchestrator', 'WhatsApp notification placeholder - need recipient phone');
    return {
      success: false,
      error: 'Recipient phone number required'
    };
  }

  /**
   * Update existing event
   * @param {number} rowNumber - Row number in sheet
   * @param {Object} updatedData - Updated event data
   * @returns {Object} Result with success flag
   */
  function updateEvent(rowNumber, updatedData) {
    try {
      // Get current event data
      var events = SMA.Storage.getAllEvents();
      var currentEvent = null;

      for (var i = 0; i < events.length; i++) {
        if (events[i].rowNumber === rowNumber) {
          currentEvent = events[i];
          break;
        }
      }

      if (!currentEvent || !currentEvent.eventId) {
        return {
          success: false,
          error: 'Event not found or not synced'
        };
      }

      // Update calendar event
      var updateResult = SMA.CalendarSync.updateEvent(currentEvent.eventId, updatedData);

      if (updateResult.success) {
        // Update status
        SMA.Storage.updateStatus(rowNumber, 'synced');
        return { success: true };
      } else {
        return updateResult;
      }
    } catch (e) {
      return {
        success: false,
        error: e.toString()
      };
    }
  }

  /**
   * Get sync status summary
   * @returns {Object} Status summary
   */
  function getStatusSummary() {
    var events = SMA.Storage.getAllEvents();
    var summary = {
      total: events.length,
      pending: 0,
      synced: 0,
      error: 0
    };

    for (var i = 0; i < events.length; i++) {
      var status = events[i].status;
      if (status) {
        status = status.toLowerCase();
        if (status === 'pending') {
          summary.pending++;
        } else if (status === 'synced') {
          summary.synced++;
        } else if (status === 'error') {
          summary.error++;
        }
      }
    }

    return summary;
  }

  /**
   * Run health check
   * @returns {Object} Health check results
   */
  function healthCheck() {
    var results = {
      healthy: true,
      checks: []
    };

    // Check configuration
    var configCheck = SMA.Config.validateConfig();
    results.checks.push({
      name: 'Configuration',
      healthy: configCheck.isValid,
      message: configCheck.isValid ? 'OK' : 'Missing: ' + configCheck.missing.join(', ')
    });

    if (!configCheck.isValid) {
      results.healthy = false;
    }

    // Check sheets exist
    var sheetsExist = true;
    var sheetNames = ['Schedule_Master', 'Calendar_Map', 'Config', 'Logs'];
    for (var i = 0; i < sheetNames.length; i++) {
      var sheet = SMA.Storage.getSheet(sheetNames[i]);
      results.checks.push({
        name: 'Sheet: ' + sheetNames[i],
        healthy: sheet !== null,
        message: sheet ? 'OK' : 'Sheet not found'
      });
      if (!sheet) sheetsExist = false;
    }

    if (!sheetsExist) {
      results.healthy = false;
    }

    return results;
  }

  return {
    runSync: runSync,
    syncEvent: syncEvent,
    importCalendars: importCalendars,
    updateEvent: updateEvent,
    sendNotificationForEvent: sendNotificationForEvent,
    getStatusSummary: getStatusSummary,
    healthCheck: healthCheck,
    VERSION: VERSION
  };
})();

