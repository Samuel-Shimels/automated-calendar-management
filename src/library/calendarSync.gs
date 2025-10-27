/**
 * SMA.CalendarSync - Calendar Synchronization Module
 * 
 * Handles Google Calendar operations: create, update, delete, import events.
 * 
 * @namespace SMA.CalendarSync
 */

var SMA = SMA || {};

SMA.CalendarSync = (function() {
  'use strict';

  /**
   * Get calendar by ID
   * @param {string} calendarId - Calendar ID
   * @returns {Calendar|null} Calendar object
   */
  function getCalendar(calendarId) {
    try {
      return CalendarApp.getCalendarById(calendarId);
    } catch (e) {
      Logger.log('Error getting calendar: ' + calendarId + ' - ' + e.toString());
      return null;
    }
  }

  /**
   * Create event in calendar
   * @param {string} calendarId - Calendar ID
   * @param {Object} eventData - Event data
   * @returns {Object} Result with success flag and eventId
   */
  function createEvent(calendarId, eventData) {
    try {
      var calendar = getCalendar(calendarId);
      if (!calendar) {
        return {
          success: false,
          error: 'Calendar not found: ' + calendarId
        };
      }

      var startTime = SMA.Utils.parseDate(eventData.startDateTime);
      var endTime = SMA.Utils.parseDate(eventData.endDateTime);

      if (!startTime || !endTime) {
        return {
          success: false,
          error: 'Invalid date/time format'
        };
      }

      var event = calendar.createEvent(
        eventData.title,
        startTime,
        endTime,
        {
          description: eventData.description || '',
          location: eventData.location || '',
          guests: eventData.guests || ''
        }
      );

      SMA.Logger.log('info', 'CalendarSync', 'Event created: ' + eventData.title + ' in ' + calendarId);

      return {
        success: true,
        eventId: event.getId(),
        event: event
      };
    } catch (e) {
      SMA.Logger.log('error', 'CalendarSync', 'Error creating event: ' + e.toString());
      return {
        success: false,
        error: e.toString()
      };
    }
  }

  /**
   * Update existing calendar event
   * @param {string} eventId - Event ID
   * @param {Object} eventData - Updated event data
   * @returns {Object} Result with success flag
   */
  function updateEvent(eventId, eventData) {
    try {
      var calendarId = eventData.calendarId || SMA.Config.getProperty(SMA.Config.PROPERTY_KEYS.DEFAULT_CALENDAR_ID);
      var calendar = getCalendar(calendarId);
      if (!calendar) {
        return {
          success: false,
          error: 'Calendar not found'
        };
      }

      var event = calendar.getEventSeriesById(eventId);
      if (!event) {
        // Try single event
        event = calendar.getEventById(eventId);
      }

      if (!event) {
        return {
          success: false,
          error: 'Event not found: ' + eventId
        };
      }

      // Update event details
      var startTime = SMA.Utils.parseDate(eventData.startDateTime);
      var endTime = SMA.Utils.parseDate(eventData.endDateTime);

      event.setTitle(eventData.title);
      event.setTime(startTime, endTime);
      
      if (eventData.description) {
        event.setDescription(eventData.description);
      }

      SMA.Logger.log('info', 'CalendarSync', 'Event updated: ' + eventData.title);

      return {
        success: true,
        event: event
      };
    } catch (e) {
      SMA.Logger.log('error', 'CalendarSync', 'Error updating event: ' + e.toString());
      return {
        success: false,
        error: e.toString()
      };
    }
  }

  /**
   * Delete calendar event
   * @param {string} eventId - Event ID
   * @param {string} calendarId - Calendar ID
   * @returns {Object} Result with success flag
   */
  function deleteEvent(eventId, calendarId) {
    try {
      var calendar = getCalendar(calendarId);
      if (!calendar) {
        return {
          success: false,
          error: 'Calendar not found'
        };
      }

      var event = calendar.getEventSeriesById(eventId);
      if (!event) {
        event = calendar.getEventById(eventId);
      }

      if (event) {
        event.deleteEvent();
        SMA.Logger.log('info', 'CalendarSync', 'Event deleted: ' + eventId);
        return { success: true };
      }

      return {
        success: false,
        error: 'Event not found'
      };
    } catch (e) {
      SMA.Logger.log('error', 'CalendarSync', 'Error deleting event: ' + e.toString());
      return {
        success: false,
        error: e.toString()
      };
    }
  }

  /**
   * Import events from calendar
   * @param {string} calendarId - Calendar ID to import from
   * @param {Date} startDate - Start date for import
   * @param {Date} endDate - End date for import
   * @returns {Array} Array of imported events
   */
  function importEvents(calendarId, startDate, endDate) {
    try {
      var calendar = getCalendar(calendarId);
      if (!calendar) {
        return [];
      }

      var events = calendar.getEvents(startDate, endDate);
      var importedEvents = [];

      for (var i = 0; i < events.length; i++) {
        var event = events[i];
        var uid = SMA.Utils.generateUUID();

        importedEvents.push({
          uid: uid,
          eventId: event.getId(),
          title: event.getTitle(),
          description: event.getDescription(),
          startDateTime: event.getStartTime(),
          endDateTime: event.getEndTime(),
          owner: calendar.getName(),
          calendarIds: calendarId,
          status: 'synced',
          notes: 'Imported from calendar'
        });
      }

      SMA.Logger.log('info', 'CalendarSync', 'Imported ' + importedEvents.length + ' events from ' + calendarId);

      return importedEvents;
    } catch (e) {
      SMA.Logger.log('error', 'CalendarSync', 'Error importing events: ' + e.toString());
      return [];
    }
  }

  /**
   * Sync event to multiple calendars
   * @param {Object} eventData - Event data
   * @param {Array} calendarIds - Array of calendar IDs
   * @returns {Object} Result with successful calendar IDs
   */
  function syncToMultipleCalendars(eventData, calendarIds) {
    var results = {
      successful: [],
      failed: []
    };

    for (var i = 0; i < calendarIds.length; i++) {
      var result = createEvent(calendarIds[i], eventData);
      if (result.success) {
        results.successful.push(calendarIds[i]);
      } else {
        results.failed.push({
          calendarId: calendarIds[i],
          error: result.error
        });
      }
    }

    return results;
  }

  /**
   * Check if event exists in calendar
   * @param {string} eventId - Event ID
   * @param {string} calendarId - Calendar ID
   * @returns {boolean} True if event exists
   */
  function eventExists(eventId, calendarId) {
    try {
      var calendar = getCalendar(calendarId);
      if (!calendar) return false;

      var event = calendar.getEventSeriesById(eventId);
      if (!event) {
        event = calendar.getEventById(eventId);
      }

      return event !== null;
    } catch (e) {
      return false;
    }
  }

  return {
    getCalendar: getCalendar,
    createEvent: createEvent,
    updateEvent: updateEvent,
    deleteEvent: deleteEvent,
    importEvents: importEvents,
    syncToMultipleCalendars: syncToMultipleCalendars,
    eventExists: eventExists
  };
})();

