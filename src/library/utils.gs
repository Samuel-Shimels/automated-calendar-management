/**
 * SMA.Utils - Utility Functions Module
 * 
 * Provides helper functions for UUIDs, time formatting, API calls, and common operations.
 * 
 * @namespace SMA.Utils
 */

var SMA = SMA || {};

SMA.Utils = (function() {
  'use strict';

  /**
   * Generate a UUID v4
   * @returns {string} UUID string
   */
  function generateUUID() {
    var template = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx';
    return template.replace(/[xy]/g, function(c) {
      var r = Math.random() * 16 | 0;
      var v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  /**
   * Format date to ISO string
   * @param {Date} date - Date object
   * @returns {string} ISO formatted date string
   */
  function formatISODate(date) {
    if (!date) return '';
    return Utilities.formatDate(date, Session.getScriptTimeZone(), "yyyy-MM-dd'T'HH:mm:ss");
  }

  /**
   * Parse date from string or return Date object
   * @param {Date|string} dateInput - Date or date string
   * @returns {Date} Date object
   */
  function parseDate(dateInput) {
    if (!dateInput) return null;
    if (dateInput instanceof Date) return dateInput;
    return new Date(dateInput);
  }

  /**
   * Format date for display
   * @param {Date} date - Date object
   * @param {string} format - Format string (default: 'yyyy-MM-dd HH:mm')
   * @returns {string} Formatted date string
   */
  function formatDate(date, format) {
    if (!date) return '';
    format = format || 'yyyy-MM-dd HH:mm';
    return Utilities.formatDate(date, Session.getScriptTimeZone(), format);
  }

  /**
   * Make an HTTP request with error handling
   * @param {string} url - Request URL
   * @param {Object} options - Request options
   * @returns {Object} Response object with success and data
   */
  function fetch(url, options) {
    try {
      var response = UrlFetchApp.fetch(url, options);
      return {
        success: true,
        statusCode: response.getResponseCode(),
        data: response.getContentText(),
        headers: response.getHeaders()
      };
    } catch (e) {
      return {
        success: false,
        error: e.toString(),
        statusCode: null
      };
    }
  }

  /**
   * Delay execution
   * @param {number} milliseconds - Milliseconds to delay
   */
  function delay(milliseconds) {
    Utilities.sleep(milliseconds);
  }

  /**
   * Check if value is empty or null
   * @param {*} value - Value to check
   * @returns {boolean} True if empty
   */
  function isEmpty(value) {
    return value === null || value === undefined || value === '';
  }

  /**
   * Sanitize string (remove extra spaces, trim)
   * @param {string} str - String to sanitize
   * @returns {string} Sanitized string
   */
  function sanitize(str) {
    if (!str) return '';
    return str.toString().trim().replace(/\s+/g, ' ');
  }

  /**
   * Deep copy an object
   * @param {Object} obj - Object to copy
   * @returns {Object} Copied object
   */
  function deepCopy(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  /**
   * Get timezone string
   * @returns {string} Timezone string
   */
  function getTimezone() {
    return Session.getScriptTimeZone();
  }

  /**
   * Get current timestamp
   * @returns {Date} Current date/time
   */
  function getCurrentTime() {
    return new Date();
  }

  /**
   * Add minutes to a date
   * @param {Date} date - Base date
   * @param {number} minutes - Minutes to add
   * @returns {Date} New date
   */
  function addMinutes(date, minutes) {
    var result = new Date(date);
    result.setMinutes(result.getMinutes() + minutes);
    return result;
  }

  /**
   * Format time duration in human readable format
   * @param {number} minutes - Duration in minutes
   * @returns {string} Formatted duration
   */
  function formatDuration(minutes) {
    if (minutes < 60) {
      return minutes + ' minutes';
    }
    var hours = Math.floor(minutes / 60);
    var mins = minutes % 60;
    if (mins === 0) {
      return hours + ' hour' + (hours > 1 ? 's' : '');
    }
    return hours + ' hour' + (hours > 1 ? 's' : '') + ' and ' + mins + ' minute' + (mins > 1 ? 's' : '');
  }

  /**
   * Validate email format
   * @param {string} email - Email to validate
   * @returns {boolean} True if valid
   */
  function isValidEmail(email) {
    var re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  /**
   * Escape special characters in string for Regex
   * @param {string} str - String to escape
   * @returns {string} Escaped string
   */
  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  return {
    generateUUID: generateUUID,
    formatISODate: formatISODate,
    parseDate: parseDate,
    formatDate: formatDate,
    fetch: fetch,
    delay: delay,
    isEmpty: isEmpty,
    sanitize: sanitize,
    deepCopy: deepCopy,
    getTimezone: getTimezone,
    getCurrentTime: getCurrentTime,
    addMinutes: addMinutes,
    formatDuration: formatDuration,
    isValidEmail: isValidEmail,
    escapeRegex: escapeRegex
  };
})();

