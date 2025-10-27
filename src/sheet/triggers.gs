/**
 * Triggers Module - Sheet Bound
 * 
 * Manages installable triggers for time-based and event-driven automation.
 * This file is bound to a Google Sheet.
 */

/**
 * Setup installable triggers
 */
function setupTriggers() {
  try {
    // Delete existing triggers first
    var triggers = ScriptApp.getProjectTriggers();
    for (var i = 0; i < triggers.length; i++) {
      if (triggers[i].getHandlerFunction() === 'scheduledSync' ||
          triggers[i].getHandlerFunction() === 'scheduledImport') {
        ScriptApp.deleteTrigger(triggers[i]);
      }
    }

    // Create hourly sync trigger
    ScriptApp.newTrigger('scheduledSync')
      .timeBased()
      .everyHours(1)
      .create();

    // Create daily import trigger
    ScriptApp.newTrigger('scheduledImport')
      .timeBased()
      .everyDays(1)
      .atHour(6) // Run at 6 AM
      .create();

    Logger.log('Triggers created successfully');
    
    return {
      success: true,
      message: 'Triggers created successfully'
    };
  } catch (e) {
    Logger.log('Error creating triggers: ' + e.toString());
    return {
      success: false,
      message: 'Error: ' + e.toString()
    };
  }
}

/**
 * Scheduled function: Run sync hourly
 */
function scheduledSync() {
  try {
    Logger.log('Running scheduled sync...');
    var result = SMA.Orchestrator.runSync();
    
    Logger.log('Scheduled sync completed: ' + 
      result.successful + '/' + result.processed + ' successful');
    
    return result;
  } catch (e) {
    Logger.log('Error in scheduled sync: ' + e.toString());
    SMA.Logger.error('Triggers', 'Error in scheduled sync: ' + e.toString());
  }
}

/**
 * Scheduled function: Import calendars daily
 */
function scheduledImport() {
  try {
    Logger.log('Running scheduled import...');
    
    var startDate = new Date();
    var endDate = new Date();
    endDate.setDate(endDate.getDate() + 7); // Next 7 days
    
    var result = SMA.Orchestrator.importCalendars(startDate, endDate);
    
    Logger.log('Scheduled import completed: ' + result.imported + ' events imported');
    
    return result;
  } catch (e) {
    Logger.log('Error in scheduled import: ' + e.toString());
    SMA.Logger.error('Triggers', 'Error in scheduled import: ' + e.toString());
  }
}

/**
 * Delete all project triggers
 */
function deleteAllTriggers() {
  try {
    var triggers = ScriptApp.getProjectTriggers();
    
    for (var i = 0; i < triggers.length; i++) {
      ScriptApp.deleteTrigger(triggers[i]);
    }
    
    Logger.log('All triggers deleted');
    
    return {
      success: true,
      message: 'All triggers deleted successfully'
    };
  } catch (e) {
    Logger.log('Error deleting triggers: ' + e.toString());
    return {
      success: false,
      message: 'Error: ' + e.toString()
    };
  }
}

/**
 * Get current triggers
 */
function getTriggers() {
  var triggers = ScriptApp.getProjectTriggers();
  var result = [];
  
  for (var i = 0; i < triggers.length; i++) {
    var trigger = triggers[i];
    result.push({
      handlerFunction: trigger.getHandlerFunction(),
      eventType: trigger.getEventType().toString(),
      triggerSource: trigger.getTriggerSource().toString()
    });
  }
  
  return result;
}

