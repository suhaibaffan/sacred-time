# SacredTime Android Module

Android module for Islamic calendar integration with native Android Calendar Provider.

## Setup

Add to your `build.gradle`:

```gradle
dependencies {
    implementation project(':sacredtime-android')
}
```

## Usage

```kotlin
import com.sacredtime.calendar.IslamicCalendar
import com.sacredtime.calendar.Location
import com.sacredtime.calendar.MoonSightingStatus

val location = Location(24.7136, 46.6753)
val config = CalendarConfig(location)
val calendar = IslamicCalendar(context, config)

// Get current date
val date = calendar.getCurrentDate()

// Add to Android Calendar
calendar.addToAndroidCalendar(
    calendarName = "Islamic Calendar",
    startDate = Date(),
    endDate = Date(System.currentTimeMillis() + 365L * 24 * 60 * 60 * 1000)
)
```

## Permissions

Add to your `AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.READ_CALENDAR" />
<uses-permission android:name="android.permission.WRITE_CALENDAR" />
```

