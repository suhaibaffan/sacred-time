package com.sacredtime.calendar

import android.content.ContentValues
import android.content.Context
import android.provider.CalendarContract
import java.util.*

/**
 * Location coordinates for sunset/moon calculations
 */
data class Location(
    val latitude: Double,
    val longitude: Double
)

/**
 * Islamic date representation
 */
data class IslamicDate(
    val year: Int,
    val month: Int,
    val day: Int
) {
    override fun toString(): String {
        val monthNames = arrayOf(
            "Muharram", "Safar", "Rabi' al-awwal", "Rabi' al-thani",
            "Jumada al-awwal", "Jumada al-thani", "Rajab", "Sha'ban",
            "Ramadan", "Shawwal", "Dhu al-Qi'dah", "Dhu al-Hijjah"
        )
        return "$day ${monthNames[month - 1]} $year AH"
    }
}

/**
 * Moon sighting status
 */
enum class MoonSightingStatus {
    SIGHTED,
    NOT_SIGHTED,
    PENDING
}

/**
 * Moon sighting report
 */
data class MoonSightingReport(
    val date: Date,
    val status: MoonSightingStatus,
    val location: Location? = null,
    val reportedAt: Date? = null
)

/**
 * Calendar configuration
 */
data class CalendarConfig(
    val location: Location,
    val timezone: String? = null,
    val moonSightingMethod: String = "local" // "local", "global", "hybrid"
)

/**
 * Islamic Calendar class for Android
 * Handles date calculations based on sunset and moon sighting
 * Provides integration with Android Calendar Provider
 */
class IslamicCalendar(private val context: Context, private val config: CalendarConfig) {
    
    private val moonSightings: MutableMap<String, MoonSightingReport> = mutableMapOf()
    
    /**
     * Get current Islamic date based on sunset
     * The date changes at sunset, not midnight
     */
    fun getCurrentDate(): IslamicDate {
        val now = Date()
        val dateToUse = if (isAfterSunset(now, config.location)) {
            now
        } else {
            Date(now.time - 24 * 60 * 60 * 1000) // Use yesterday if before sunset
        }
        
        var hijriDate = gregorianToHijri(dateToUse)
        hijriDate = applyMoonSightingAdjustments(hijriDate, dateToUse)
        
        return hijriDate
    }
    
    /**
     * Report moon sighting for a specific month
     */
    fun reportMoonSighting(
        hijriYear: Int,
        hijriMonth: Int,
        status: MoonSightingStatus,
        location: Location? = null,
        reportedAt: Date? = null
    ) {
        val key = "$hijriYear-$hijriMonth"
        val report = MoonSightingReport(
            date = hijriToGregorian(hijriYear, hijriMonth, 1),
            status = status,
            location = location ?: config.location,
            reportedAt = reportedAt ?: Date()
        )
        moonSightings[key] = report
    }
    
    /**
     * Add Islamic calendar events to Android Calendar
     */
    fun addToAndroidCalendar(
        calendarName: String = "Islamic Calendar",
        startDate: Date,
        endDate: Date
    ): Long? {
        val resolver = context.contentResolver
        val values = ContentValues().apply {
            put(CalendarContract.Calendars.NAME, calendarName)
            put(CalendarContract.Calendars.CALENDAR_DISPLAY_NAME, calendarName)
            put(CalendarContract.Calendars.VISIBLE, 1)
            put(CalendarContract.Calendars.CALENDAR_COLOR, -0x10000) // Red
            put(CalendarContract.Calendars.CALENDAR_ACCESS_LEVEL, CalendarContract.Calendars.CAL_ACCESS_OWNER)
            put(CalendarContract.Calendars.SYNC_EVENTS, 1)
            put(CalendarContract.Calendars.ACCOUNT_NAME, "Islamic Calendar")
            put(CalendarContract.Calendars.ACCOUNT_TYPE, "LOCAL")
            put(CalendarContract.Calendars.OWNER_ACCOUNT, "Islamic Calendar")
        }
        
        val uri = resolver.insert(CalendarContract.Calendars.CONTENT_URI, values)
        val calendarId = uri?.lastPathSegment?.toLongOrNull()
        
        // Add events for the date range
        calendarId?.let { addEventsToCalendar(it, startDate, endDate) }
        
        return calendarId
    }
    
    /**
     * Add events to an existing calendar
     */
    fun addEventsToCalendar(calendarId: Long, startDate: Date, endDate: Date) {
        val resolver = context.contentResolver
        var currentDate = Date(startDate.time)
        
        while (currentDate <= endDate) {
            val hijriDate = getDateFor(currentDate)
            val eventTitle = "${hijriDate.day} ${getMonthName(hijriDate.month)} ${hijriDate.year} AH"
            
            val values = ContentValues().apply {
                put(CalendarContract.Events.CALENDAR_ID, calendarId)
                put(CalendarContract.Events.TITLE, eventTitle)
                put(CalendarContract.Events.DTSTART, currentDate.time)
                put(CalendarContract.Events.DTEND, currentDate.time + 24 * 60 * 60 * 1000)
                put(CalendarContract.Events.EVENT_TIMEZONE, TimeZone.getDefault().id)
                put(CalendarContract.Events.ALL_DAY, 1)
            }
            
            resolver.insert(CalendarContract.Events.CONTENT_URI, values)
            
            // Move to next day
            currentDate = Date(currentDate.time + 24 * 60 * 60 * 1000)
        }
    }
    
    private fun getDateFor(gregorianDate: Date): IslamicDate {
        val sunset = getSunset(gregorianDate, config.location)
        val dateToUse = if (gregorianDate >= sunset) {
            gregorianDate
        } else {
            Date(gregorianDate.time - 24 * 60 * 60 * 1000)
        }
        
        var hijriDate = gregorianToHijri(dateToUse)
        hijriDate = applyMoonSightingAdjustments(hijriDate, dateToUse)
        
        return hijriDate
    }
    
    private fun applyMoonSightingAdjustments(
        hijriDate: IslamicDate,
        gregorianDate: Date
    ): IslamicDate {
        val report = moonSightings["${hijriDate.year}-${hijriDate.month}"]
        
        if (report != null) {
            if (report.status == MoonSightingStatus.SIGHTED && hijriDate.day == 30) {
                return advanceToNextMonth(hijriDate)
            }
        }
        
        return hijriDate
    }
    
    private fun advanceToNextMonth(date: IslamicDate): IslamicDate {
        return if (date.month == 12) {
            IslamicDate(date.year + 1, 1, 1)
        } else {
            IslamicDate(date.year, date.month + 1, 1)
        }
    }
    
    private fun getMonthName(month: Int): String {
        val monthNames = arrayOf(
            "Muharram", "Safar", "Rabi' al-awwal", "Rabi' al-thani",
            "Jumada al-awwal", "Jumada al-thani", "Rajab", "Sha'ban",
            "Ramadan", "Shawwal", "Dhu al-Qi'dah", "Dhu al-Hijjah"
        )
        return if (month in 1..12) monthNames[month - 1] else ""
    }
    
    // Simplified conversion functions (should use proper astronomical calculations)
    private fun gregorianToHijri(date: Date): IslamicDate {
        val calendar = Calendar.getInstance()
        calendar.time = date
        val gYear = calendar.get(Calendar.YEAR)
        val gMonth = calendar.get(Calendar.MONTH) + 1
        val gDay = calendar.get(Calendar.DAY_OF_MONTH)
        
        // Simplified Umm al-Qura conversion
        val hijriYear = ((gYear - 622) * 0.970224).toInt() + 1
        val jd = gregorianToJulianDay(gYear, gMonth, gDay)
        val epoch = 227014
        val daysSinceEpoch = jd - epoch
        val yearStart = ((hijriYear - 1) * 354.36667).toInt()
        val dayOfYear = (daysSinceEpoch - yearStart).toInt()
        val hijriMonth = (dayOfYear / 29.5).toInt() + 1
        val hijriDay = (dayOfYear % 29.5).toInt() + 1
        
        return IslamicDate(
            year = hijriYear.coerceIn(1, 1500),
            month = hijriMonth.coerceIn(1, 12),
            day = hijriDay.coerceIn(1, 30)
        )
    }
    
    private fun hijriToGregorian(hijriYear: Int, hijriMonth: Int, hijriDay: Int): Date {
        val epoch = 227014
        val yearStart = ((hijriYear - 1) * 354.36667).toInt()
        val monthStart = ((hijriMonth - 1) * 29.5).toInt()
        val daysSinceEpoch = yearStart + monthStart + hijriDay - 1
        val jd = epoch + daysSinceEpoch
        return julianDayToGregorian(jd)
    }
    
    private fun gregorianToJulianDay(year: Int, month: Int, day: Int): Double {
        var y = year
        var m = month
        if (m <= 2) {
            y -= 1
            m += 12
        }
        val a = y / 100
        val b = 2 - a + (a / 4)
        return (365.25 * (y + 4716) + (30.6001 * (m + 1)) + day + b - 1524.5)
    }
    
    private fun julianDayToGregorian(jd: Double): Date {
        val j = jd.toInt()
        val f = jd - j
        
        var a = j
        if (j >= 2299161) {
            val k = ((j - 1867216.25) / 36524.25).toInt()
            a = j + 1 + k - (k / 4)
        }
        
        val b = a + 1524
        val c = ((b - 122.1) / 365.25).toInt()
        val d = (365.25 * c).toInt()
        val e = ((b - d) / 30.6001).toInt()
        
        val day = (b - d - (30.6001 * e).toInt() + f).toInt()
        val month = if (e < 14) e - 1 else e - 13
        val year = if (month > 2) c - 4716 else c - 4715
        
        val calendar = Calendar.getInstance()
        calendar.set(year, month - 1, day)
        return calendar.time
    }
    
    private fun getSunset(date: Date, location: Location): Date {
        // Simplified sunset calculation (should use proper astronomical library)
        val calendar = Calendar.getInstance()
        calendar.time = date
        calendar.set(Calendar.HOUR_OF_DAY, 18) // Approximate sunset
        calendar.set(Calendar.MINUTE, 0)
        calendar.set(Calendar.SECOND, 0)
        return calendar.time
    }
    
    private fun isAfterSunset(date: Date, location: Location): Boolean {
        val sunset = getSunset(date, location)
        return date >= sunset
    }
}

