/**
 * SMA.WhatsApp - WhatsApp Integration Module
 * 
 * Handles WhatsApp message notifications via API.
 * 
 * @namespace SMA.WhatsApp
 */

var SMA = SMA || {};

SMA.WhatsApp = (function() {
  'use strict';

  /**
   * Send WhatsApp message
   * @param {string} phoneNumber - Recipient phone number (with country code, no +)
   * @param {string} message - Message content
   * @returns {Object} Result with success flag
   */
  function sendMessage(phoneNumber, message) {
    try {
      var apiUrl = SMA.Config.getProperty(SMA.Config.PROPERTY_KEYS.WHATSAPP_API_URL);
      var token = SMA.Config.getProperty(SMA.Config.PROPERTY_KEYS.WHATSAPP_TOKEN);

      if (!apiUrl || !token) {
        SMA.Logger.log('error', 'WhatsApp', 'API URL or Token not configured');
        return {
          success: false,
          error: 'WhatsApp configuration missing'
        };
      }

      // Format phone number
      var formattedPhone = formatPhoneNumber(phoneNumber);

      var payload = {
        to: formattedPhone,
        message: message
      };

      var options = {
        method: 'post',
        contentType: 'application/json',
        headers: {
          'Authorization': 'Bearer ' + token
        },
        payload: JSON.stringify(payload)
      };

      var response = SMA.Utils.fetch(apiUrl, options);

      if (response.success && response.statusCode >= 200 && response.statusCode < 300) {
        SMA.Logger.log('info', 'WhatsApp', 'Message sent to ' + formattedPhone);
        return {
          success: true,
          response: response.data
        };
      } else {
        SMA.Logger.log('error', 'WhatsApp', 'Failed to send message: ' + JSON.stringify(response));
        return {
          success: false,
          error: response.error || 'Unknown error',
          statusCode: response.statusCode
        };
      }
    } catch (e) {
      SMA.Logger.log('error', 'WhatsApp', 'Exception sending message: ' + e.toString());
      return {
        success: false,
        error: e.toString()
      };
    }
  }

  /**
   * Format phone number for WhatsApp
   * @param {string} phoneNumber - Phone number
   * @returns {string} Formatted phone number
   */
  function formatPhoneNumber(phoneNumber) {
    if (!phoneNumber) return '';

    // Remove all non-digit characters
    var cleaned = phoneNumber.toString().replace(/\D/g, '');

    // Remove leading country code indicator if present
    if (cleaned.startsWith('00')) {
      cleaned = cleaned.substring(2);
    }

    return cleaned;
  }

  /**
   * Send event notification
   * @param {Object} eventData - Event data
   * @param {string} phoneNumber - Recipient phone number
   * @returns {Object} Result with success flag
   */
  function sendEventNotification(eventData, phoneNumber) {
    var message = formatEventMessage(eventData);
    return sendMessage(phoneNumber, message);
  }

  /**
   * Format event data into notification message
   * @param {Object} eventData - Event data
   * @returns {string} Formatted message
   */
  function formatEventMessage(eventData) {
    var title = eventData.title || 'Event Reminder';
    var startTime = SMA.Utils.formatDate(eventData.startDateTime, 'MMM dd, yyyy hh:mm a');
    var duration = SMA.Utils.formatDuration(calculateDurationMinutes(eventData));
    var owner = eventData.owner || 'Organizer';
    var description = eventData.description || '';

    var message = '📅 *' + title + '*\n\n';
    message += '🕐 *When:* ' + startTime + '\n';
    message += '⏱️ *Duration:* ' + duration + '\n';
    message += '👤 *Instructor:* ' + owner + '\n';

    if (description) {
      message += '\n📝 ' + description;
    }

    message += '\n\nPlease be ready on time! 🚀';

    return message;
  }

  /**
   * Calculate duration in minutes
   * @param {Object} eventData - Event data
   * @returns {number} Duration in minutes
   */
  function calculateDurationMinutes(eventData) {
    var start = SMA.Utils.parseDate(eventData.startDateTime);
    var end = SMA.Utils.parseDate(eventData.endDateTime);

    if (!start || !end) return 0;

    return (end.getTime() - start.getTime()) / (1000 * 60);
  }

  /**
   * Send reminder notification (e.g., 1 hour before)
   * @param {Object} eventData - Event data
   * @param {string} phoneNumber - Recipient phone number
   * @param {number} minutesBefore - Minutes before event
   * @returns {Object} Result with success flag
   */
  function sendReminder(eventData, phoneNumber, minutesBefore) {
    var message = formatReminderMessage(eventData, minutesBefore);
    return sendMessage(phoneNumber, message);
  }

  /**
   * Format reminder message
   * @param {Object} eventData - Event data
   * @param {number} minutesBefore - Minutes before event
   * @returns {string} Formatted reminder message
   */
  function formatReminderMessage(eventData, minutesBefore) {
    var minutesText = minutesBefore === 60 ? '1 hour' : minutesBefore + ' minutes';
    var title = eventData.title || 'Event';

    var message = '⏰ *Reminder*\n\n';
    message += 'Your session *' + title + '* is in ' + minutesText + '.\n\n';
    message += 'Please be ready soon! 🚀';

    return message;
  }

  /**
   * Send bulk notifications
   * @param {Array} recipients - Array of {phoneNumber, eventData}
   * @returns {Object} Summary with successful and failed sends
   */
  function sendBulkNotifications(recipients) {
    var summary = {
      successful: [],
      failed: [],
      total: recipients.length
    };

    for (var i = 0; i < recipients.length; i++) {
      var recipient = recipients[i];
      var result = sendEventNotification(recipient.eventData, recipient.phoneNumber);

      if (result.success) {
        summary.successful.push(recipient.phoneNumber);
      } else {
        summary.failed.push({
          phoneNumber: recipient.phoneNumber,
          error: result.error
        });
      }

      // Add delay to avoid rate limiting
      if (i < recipients.length - 1) {
        SMA.Utils.delay(500);
      }
    }

    return summary;
  }

  return {
    sendMessage: sendMessage,
    sendEventNotification: sendEventNotification,
    sendReminder: sendReminder,
    sendBulkNotifications: sendBulkNotifications,
    formatEventMessage: formatEventMessage,
    formatPhoneNumber: formatPhoneNumber
  };
})();

