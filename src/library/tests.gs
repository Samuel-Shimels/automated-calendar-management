/**
 * SMA.Tests - Testing Module
 * 
 * Unit tests and validation functions for the SMA library.
 * 
 * @namespace SMA.Tests
 */

var SMA = SMA || {};

SMA.Tests = (function() {
  'use strict';

  var testResults = [];

  /**
   * Run all tests
   * @returns {Object} Test results summary
   */
  function runAllTests() {
    testResults = [];
    SMA.Logger.info('Tests', 'Starting test suite...');

    testConfig();
    testUtils();
    testStorage();
    testCalendarSync();
    testWhatsApp();
    testLogger();

    var summary = {
      total: testResults.length,
      passed: 0,
      failed: 0,
      results: testResults
    };

    for (var i = 0; i < testResults.length; i++) {
      if (testResults[i].passed) {
        summary.passed++;
      } else {
        summary.failed++;
      }
    }

    SMA.Logger.info('Tests', 'Tests completed: ' + summary.passed + '/' + summary.total + ' passed');
    return summary;
  }

  /**
   * Test configuration module
   */
  function testConfig() {
    var tests = [
      {
        name: 'getProperty should return null for non-existent key',
        test: function() {
          var result = SMA.Config.getProperty('NON_EXISTENT_KEY');
          return result === null;
        }
      },
      {
        name: 'setProperty should store value',
        test: function() {
          SMA.Config.setProperty('TEST_KEY', 'TEST_VALUE');
          var result = SMA.Config.getProperty('TEST_KEY');
          return result === 'TEST_VALUE';
        }
      },
      {
        name: 'getAllProperties should return object',
        test: function() {
          var props = SMA.Config.getAllProperties();
          return typeof props === 'object';
        }
      }
    ];

    runTests('Config', tests);
  }

  /**
   * Test utilities module
   */
  function testUtils() {
    var tests = [
      {
        name: 'generateUUID should return valid UUID format',
        test: function() {
          var uuid = SMA.Utils.generateUUID();
          return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(uuid);
        }
      },
      {
        name: 'isEmpty should detect empty values',
        test: function() {
          return SMA.Utils.isEmpty(null) && 
                 SMA.Utils.isEmpty(undefined) && 
                 SMA.Utils.isEmpty('') &&
                 !SMA.Utils.isEmpty('test');
        }
      },
      {
        name: 'sanitize should clean strings',
        test: function() {
          var result = SMA.Utils.sanitize('  hello   world  ');
          return result === 'hello world';
        }
      },
      {
        name: 'isValidEmail should validate email format',
        test: function() {
          return SMA.Utils.isValidEmail('test@example.com') &&
                 !SMA.Utils.isValidEmail('not-an-email');
        }
      },
      {
        name: 'addMinutes should add time correctly',
        test: function() {
          var date = new Date('2024-01-01 10:00:00');
          var result = SMA.Utils.addMinutes(date, 30);
          return result.getTime() === date.getTime() + 30 * 60 * 1000;
        }
      }
    ];

    runTests('Utils', tests);
  }

  /**
   * Test storage module
   */
  function testStorage() {
    var tests = [
      {
        name: 'parseCalendarIds should split comma-separated IDs',
        test: function() {
          var result = SMA.Storage.parseCalendarIds('id1, id2, id3');
          return result.length === 3 && result[0] === 'id1' && result[1] === 'id2' && result[2] === 'id3';
        }
      },
      {
        name: 'validateEvent should detect missing fields',
        test: function() {
          var result1 = SMA.Storage.validateEvent({});
          var result2 = SMA.Storage.validateEvent({
            title: 'Test',
            startDateTime: new Date('2024-01-01'),
            endDateTime: new Date('2024-01-02'),
            owner: 'Test Owner'
          });
          return !result1.isValid && result2.isValid;
        }
      }
    ];

    runTests('Storage', tests);
  }

  /**
   * Test calendar sync module
   */
  function testCalendarSync() {
    var tests = [
      {
        name: 'eventExists should handle invalid calendar',
        test: function() {
          var result = SMA.CalendarSync.eventExists('test', 'invalid-calendar-id');
          return result === false;
        }
      }
    ];

    runTests('CalendarSync', tests);
  }

  /**
   * Test WhatsApp module
   */
  function testWhatsApp() {
    var tests = [
      {
        name: 'formatPhoneNumber should clean phone numbers',
        test: function() {
          var result1 = SMA.WhatsApp.formatPhoneNumber('+1-234-567-8900');
          var result2 = SMA.WhatsApp.formatPhoneNumber('12345678900');
          return result1 === '12345678900' && result2 === '12345678900';
        }
      }
    ];

    runTests('WhatsApp', tests);
  }

  /**
   * Test logger module
   */
  function testLogger() {
    var tests = [
      {
        name: 'Logger should have all log levels',
        test: function() {
          return SMA.Logger.LOG_LEVELS.DEBUG && 
                 SMA.Logger.LOG_LEVELS.INFO &&
                 SMA.Logger.LOG_LEVELS.WARN &&
                 SMA.Logger.LOG_LEVELS.ERROR &&
                 SMA.Logger.LOG_LEVELS.CRITICAL;
        }
      },
      {
        name: 'Logger functions should exist',
        test: function() {
          return typeof SMA.Logger.debug === 'function' &&
                 typeof SMA.Logger.info === 'function' &&
                 typeof SMA.Logger.warn === 'function' &&
                 typeof SMA.Logger.error === 'function';
        }
      }
    ];

    runTests('Logger', tests);
  }

  /**
   * Run a suite of tests
   * @param {string} moduleName - Module name
   * @param {Array} tests - Array of test objects
   */
  function runTests(moduleName, tests) {
    for (var i = 0; i < tests.length; i++) {
      var test = tests[i];
      try {
        var passed = test.test();
        testResults.push({
          module: moduleName,
          name: test.name,
          passed: passed
        });
      } catch (e) {
        testResults.push({
          module: moduleName,
          name: test.name,
          passed: false,
          error: e.toString()
        });
      }
    }
  }

  /**
   * Test orchestrator health check
   * @returns {Object} Health check results
   */
  function testOrchestrator() {
    return SMA.Orchestrator.healthCheck();
  }

  /**
   * Get test results formatted as HTML
   * @returns {string} HTML formatted test results
   */
  function getResultsAsHTML() {
    var html = '<html><body><h1>Test Results</h1><table border="1">';
    html += '<tr><th>Module</th><th>Test</th><th>Status</th></tr>';

    for (var i = 0; i < testResults.length; i++) {
      var result = testResults[i];
      var status = result.passed ? 'PASS' : 'FAIL';
      var color = result.passed ? 'green' : 'red';
      
      html += '<tr>';
      html += '<td>' + result.module + '</td>';
      html += '<td>' + result.name + '</td>';
      html += '<td style="color: ' + color + '">' + status + '</td>';
      html += '</tr>';
    }

    html += '</table></body></html>';
    return html;
  }

  return {
    runAllTests: runAllTests,
    testConfig: testConfig,
    testUtils: testUtils,
    testStorage: testStorage,
    testCalendarSync: testCalendarSync,
    testWhatsApp: testWhatsApp,
    testLogger: testLogger,
    testOrchestrator: testOrchestrator,
    getResultsAsHTML: getResultsAsHTML,
    testResults: testResults
  };
})();

