# SacredTime iOS Module

iOS module for Islamic calendar integration with native iOS EventKit (Calendar).

## Setup

Add to your `Podfile`:

```ruby
pod 'SacredTimeCalendar', :path => '../packages/ios'
```

Then run:

```bash
pod install
```

## Usage

```swift
import SacredTimeCalendar

let location = Location(latitude: 24.7136, longitude: 46.6753)
let config = CalendarConfig(location: location)
let calendar = IslamicCalendar(config: config)

// Get current date
let date = calendar.getCurrentDate()

// Add to iOS Calendar
calendar.addToIOSCalendar(
    calendarName: "Islamic Calendar",
    startDate: Date(),
    endDate: Date(timeIntervalSinceNow: 365 * 24 * 60 * 60)
) { result in
    // Handle result
}
```

## Permissions

The library will request calendar access automatically when you call `addToIOSCalendar`. Make sure to add the following to your `Info.plist`:

```xml
<key>NSCalendarsUsageDescription</key>
<string>We need access to your calendar to add Islamic dates</string>
```

