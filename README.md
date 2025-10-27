# 📅 Schedule Management Automation — Template

A production-ready Google Apps Script automation system for managing schedules, syncing with Google Calendar, and sending WhatsApp notifications.

## 🌟 Overview

This template provides a ready-to-deploy automation system for businesses and educators to:
- ✅ Manage schedule data in Google Sheets
- ✅ Automatically sync events to Google Calendar (multi-calendar support)
- ✅ Send WhatsApp notifications automatically
- ✅ Import existing calendar events
- ✅ Track status with comprehensive logging
- ✅ Run automated via time-based triggers

## 📁 Project Structure

```
automated-calendar-management/
├── README.md                    # This comprehensive guide
├── .gitignore                   # Git ignore file
└── src/
    ├── library/                 # Reusable library (standalone)
    │   ├── appsscript.json     # Library manifest
    │   ├── config.gs           # Configuration management
    │   ├── utils.gs            # Utility functions
    │   ├── storage.gs          # CRUD operations
    │   ├── calendarSync.gs     # Calendar synchronization
    │   ├── whatsappService.gs  # WhatsApp integration
    │   ├── orchestrator.gs    # Main orchestration
    │   ├── logger.gs           # Logging system
    │   └── tests.gs            # Unit tests
    └── sheet/                  # Sheet-bound scripts
        ├── appsscript.json     # Sheet manifest
        ├── ui.gs               # UI and menus
        ├── triggers.gs         # Trigger management
        ├── customClientLogic.gs # Client customizations
        ├── importCalendars.html # Import dialog
        ├── configureSettings.html # Settings dialog
        └── dashboard.html      # Dashboard
```

## 🚀 Quick Start

### Prerequisites
- Google account with Sheets and Calendar access
- WhatsApp API provider account
- Basic knowledge of Google Apps Script

### Step 1: Initialize the Sheets Structure

The easiest way is to run the initialization function:

1. Open your Google Sheet
2. Go to **Extensions > Apps Script**
3. Copy all files from `src/sheet/` to your Apps Script project
4. Run the function `initializeSheetsStructure()`
5. This will create all required sheets with proper headers

### Step 2: Deploy Library Code

1. Go to [script.google.com](https://script.google.com)
2. Create new project "SMA Library"
3. Copy all files from `src/library/` to the project
4. Save the project

### Step 3: Configure Settings

#### Set Script Properties
In the sheet-bound Apps Script, go to **Project Settings > Script Properties** and add:

| Property Name | Value | Description |
|--------------|-------|-------------|
| `WHATSAPP_API_URL` | `https://api.provider.com/send` | WhatsApp API endpoint |
| `WHATSAPP_TOKEN` | `your-token` | API token |
| `ADMIN_EMAIL` | `admin@example.com` | Admin email |
| `DEFAULT_CALENDAR_ID` | `calendar@group.calendar.google.com` | Default calendar |
| `ENVIRONMENT` | `production` | Environment |

### Step 4: Setup Triggers

1. Run the function `setupTriggers()`
2. Authorize permissions
3. Triggers will be created automatically

### Step 5: Test

1. Run `SMA.Tests.runAllTests()`
2. Check health: Menu > **Run Health Check**
3. Create a test event and sync

## 📊 Sheet Structure

### Schedule_Master Sheet

| Column | Header | Type | Purpose |
|--------|--------|------|---------|
| A | EventID | Text | Calendar Event ID |
| B | UID | Text | Internal UUID |
| C | Title | Text | Session title |
| D | Description | Text | Session details |
| E | StartDateTime | DateTime | Start time |
| F | EndDateTime | DateTime | End time |
| G | Owner | Text | Mentor/Staff name |
| H | CalendarIDs | Text | Target calendar IDs (comma-separated) |
| I | Status | Enum | pending, synced, error |
| J | LastSynced | DateTime | Last sync timestamp |
| K | WhatsAppSent | Boolean | TRUE/FALSE |
| L | Notes | Text | Optional notes |

### Calendar_Map Sheet

| Column | Header |
|--------|--------|
| A | Owner |
| B | CalendarID |
| C | Active |

### Config Sheet

| Column | Header |
|--------|--------|
| A | Key |
| B | Value |

### Logs Sheet

| Column | Header |
|--------|--------|
| A | Timestamp |
| B | Level |
| C | Module |
| D | Message |
| E | Meta |

## 🔧 Usage

### Adding Events

1. Add row to `Schedule_Master` sheet
2. Fill required fields (Title, StartDateTime, EndDateTime, Owner)
3. Set Status to "pending"
4. System auto-syncs hourly (or run manually)

### Manual Sync

1. Open Google Sheet
2. Click **Schedule Automation > Run Sync Now**
3. Pending events sync to calendars

### Import from Calendars

1. Click **Schedule Automation > Import from Calendars**
2. Select date range
3. Events import to sheet

### View Status

- Click **Schedule Automation > View Status Summary**
- Or view the dashboard sidebar

### Health Check

- Click **Schedule Automation > Run Health Check**
- Verifies all components

## 📚 API Reference

### SMA.Config
Configuration management
```javascript
SMA.Config.getProperty('KEY')
SMA.Config.setProperty('KEY', 'value')
SMA.Config.validateConfig()
```

### SMA.Storage
Data operations
```javascript
SMA.Storage.getPendingEvents()
SMA.Storage.addEvent(eventData)
SMA.Storage.updateStatus(rowNumber, status)
SMA.Storage.getCalendarMap()
```

### SMA.CalendarSync
Calendar operations
```javascript
SMA.CalendarSync.createEvent(calendarId, eventData)
SMA.CalendarSync.updateEvent(eventId, eventData)
SMA.CalendarSync.importEvents(calendarId, startDate, endDate)
```

### SMA.WhatsApp
Notifications
```javascript
SMA.WhatsApp.sendMessage(phoneNumber, message)
SMA.WhatsApp.sendEventNotification(eventData, phoneNumber)
```

### SMA.Orchestrator
Main orchestration
```javascript
SMA.Orchestrator.runSync()
SMA.Orchestrator.importCalendars(startDate, endDate)
SMA.Orchestrator.healthCheck()
SMA.Orchestrator.getStatusSummary()
```

### SMA.Logger
Logging
```javascript
SMA.Logger.info('Module', 'Message')
SMA.Logger.error('Module', 'Message', {meta})
SMA.Logger.exportLogs(7) // Last 7 days
```

## 🎯 Common Functions

### Initialize Sheets (Run Once)
```javascript
initializeSheetsStructure()
```

### Run Sync
```javascript
SMA.Orchestrator.runSync()
```

### Health Check
```javascript
SMA.Orchestrator.healthCheck()
```

### Run Tests
```javascript
SMA.Tests.runAllTests()
```

### Setup Triggers
```javascript
setupTriggers()
```

## 🧪 Testing

Run tests from menu:
1. **Schedule Automation > Testing > Run Tests**
2. Or run: `SMA.Tests.runAllTests()`

Test results show:
- Module name
- Test name
- Pass/Fail status
- Error details (if failed)

## 🔐 Permissions Required

The system requires:
- **Calendar**: Read/write calendar events
- **Sheets**: Read/write spreadsheet data
- **Script Properties**: Store configuration
- **External API**: Send WhatsApp messages

## 🐛 Troubleshooting

### Events Not Syncing

**Check:**
1. Status column is "pending"
2. All required fields filled
3. Calendar ID is valid
4. Permissions granted

**Fix:**
```javascript
SMA.Orchestrator.runSync()
```

### WhatsApp Not Sending

**Check:**
1. API URL and token in Script Properties
2. Phone number format correct
3. API provider status

**Fix:**
```javascript
SMA.Config.getProperty('WHATSAPP_API_URL')
SMA.Config.getProperty('WHATSAPP_TOKEN')
```

### Health Check Fails

**Check:**
1. All 4 sheets exist
2. Script properties configured
3. Calendar IDs valid
4. Permissions granted

**Fix:**
Run `initializeSheetsStructure()` to recreate sheets

## 🎯 Use Cases

### 1. Coaching Business
- Schedule client sessions
- Auto-notify clients via WhatsApp
- Sync to instructor calendars
- Track session status

### 2. Educational Institution
- Manage class schedules
- Notify students
- Import existing calendars
- Multi-instructor coordination

### 3. Consulting Services
- Book consultations
- Send reminders
- Multi-calendar sync
- Status tracking

### 4. Small Business
- General appointments
- Customer notifications
- Staff scheduling
- Calendar integration

## 🔧 Customization

### Custom Logic
Edit `customClientLogic.gs`:
```javascript
function customNotificationLogic(eventData) {
  // Your custom logic
  return { success: true, message: 'Custom message' };
}
```

### Add Notification Channel
1. Create new module (e.g., `slackService.gs`)
2. Follow pattern from `whatsappService.gs`
3. Integrate in `orchestrator.gs`

### Custom Validation
```javascript
function customValidation(eventData) {
  // Add your rules
  return { isValid: true, errors: [] };
}
```

## 📈 Features

### ✅ Core Features
- Sheet-to-calendar sync
- Multi-calendar support
- WhatsApp notifications
- Automatic triggers
- Comprehensive logging
- Error handling
- Health monitoring
- Testing framework

### ✅ Enhanced Features
- Calendar import
- Status tracking
- Bulk operations
- Custom validation
- Flexible mapping
- Configuration management
- Log export
- Dashboard UI

## 🚧 Future Enhancements

- [ ] Slack/Telegram notifications
- [ ] Meeting link auto-generation
- [ ] Multi-tenant support
- [ ] Admin dashboard
- [ ] Webhook support
- [ ] Advanced scheduling
- [ ] Recurring events

## 📝 License

This is a template for deployment. Customize as needed for your use case.

---

**Version**: 1.0.0  
**Status**: Production Ready  
**Last Updated**: 2024
