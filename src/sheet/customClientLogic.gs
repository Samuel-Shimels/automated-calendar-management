/**
 * Custom Client Logic - Sheet Bound
 * 
 * Add client-specific customizations here.
 * This file is meant to be customized for each client deployment.
 */

/**
 * Example: Custom notification logic for specific client needs
 */
function customNotificationLogic(eventData) {
  // Add your custom logic here
  // For example: Different message templates, additional recipients, etc.
  
  Logger.log('Running custom notification logic for: ' + eventData.title);
  
  return {
    success: true,
    customMessage: 'Your custom notification message here'
  };
}

/**
 * Example: Custom validation rules
 */
function customValidation(eventData) {
  // Add custom validation rules here
  
  var errors = [];
  
  // Example: Check if owner is in approved list
  var approvedOwners = ['John Doe', 'Jane Smith'];
  if (approvedOwners.indexOf(eventData.owner) === -1) {
    errors.push('Owner not in approved list');
  }
  
  return {
    isValid: errors.length === 0,
    errors: errors
  };
}

/**
 * Example: Custom calendar selection logic
 */
function customCalendarSelection(eventData) {
  // Override default calendar selection logic
  
  // Example: Select calendar based on event type
  var calendarId;
  
  if (eventData.description && eventData.description.toLowerCase().indexOf('coaching') >= 0) {
    calendarId = 'coaching@domain.com';
  } else {
    calendarId = 'general@domain.com';
  }
  
  return calendarId;
}

/**
 * Example: Pre-sync hook - customize data before syncing
 */
function preSyncHook(eventData) {
  // Modify event data before it's synced
  // For example: Add default location, adjust duration, etc.
  
  eventData.location = eventData.location || 'Online';
  
  return eventData;
}

/**
 * Example: Post-sync hook - actions after sync completes
 */
function postSyncHook(eventData, syncResult) {
  // Perform actions after sync completes
  // For example: Send additional notifications, create follow-up tasks, etc.
  
  if (syncResult.success) {
    Logger.log('Event synced successfully: ' + eventData.title);
    // Add your custom logic here
  }
  
  return true;
}

/**
 * Example: Custom data transformation
 */
function transformEventData(rawData) {
  // Transform raw data from sheet before processing
  
  return {
    title: rawData.title.trim(),
    description: rawData.description.trim(),
    startDateTime: rawData.startDateTime,
    endDateTime: rawData.endDateTime,
    owner: rawData.owner.trim(),
    // Add any additional transformations
  };
}

/**
 * Example: Custom error handling
 */
function handleSyncError(eventData, error) {
  // Custom error handling logic
  
  Logger.log('Custom error handler called for: ' + eventData.title);
  Logger.log('Error: ' + error);
  
  // Example: Send notification to admin
  var adminEmail = SMA.Config.getProperty('ADMIN_EMAIL');
  if (adminEmail) {
    MailApp.sendEmail({
      to: adminEmail,
      subject: 'Schedule Sync Error',
      body: 'Error syncing event: ' + eventData.title + '\n\n' + error
    });
  }
  
  return true;
}

