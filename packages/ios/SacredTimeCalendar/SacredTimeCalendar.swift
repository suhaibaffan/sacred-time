import Foundation
import EventKit

/**
 * Location coordinates for sunset/moon calculations
 */
public struct Location {
    public let latitude: Double
    public let longitude: Double
    
    public init(latitude: Double, longitude: Double) {
        self.latitude = latitude
        self.longitude = longitude
    }
}

/**
 * Islamic date representation
 */
public struct IslamicDate {
    public let year: Int
    public let month: Int
    public let day: Int
    
    public init(year: Int, month: Int, day: Int) {
        self.year = year
        self.month = month
        self.day = day
    }
    
    public var description: String {
        let monthNames = [
            "Muharram", "Safar", "Rabi' al-awwal", "Rabi' al-thani",
            "Jumada al-awwal", "Jumada al-thani", "Rajab", "Sha'ban",
            "Ramadan", "Shawwal", "Dhu al-Qi'dah", "Dhu al-Hijjah"
        ]
        return "\(day) \(monthNames[month - 1]) \(year) AH"
    }
}

/**
 * Moon sighting status
 */
public enum MoonSightingStatus {
    case sighted
    case notSighted
    case pending
}

/**
 * Moon sighting report
 */
public struct MoonSightingReport {
    public let date: Date
    public let status: MoonSightingStatus
    public let location: Location?
    public let reportedAt: Date?
    
    public init(date: Date, status: MoonSightingStatus, location: Location? = nil, reportedAt: Date? = nil) {
        self.date = date
        self.status = status
        self.location = location
        self.reportedAt = reportedAt
    }
}

/**
 * Calendar configuration
 */
public struct CalendarConfig {
    public let location: Location
    public let timezone: String?
    public let moonSightingMethod: String
    
    public init(location: Location, timezone: String? = nil, moonSightingMethod: String = "local") {
        self.location = location
        self.timezone = timezone
        self.moonSightingMethod = moonSightingMethod
    }
}

/**
 * Islamic Calendar class for iOS
 * Handles date calculations based on sunset and moon sighting
 * Provides integration with iOS EventKit (Calendar)
 */
public class IslamicCalendar {
    private let config: CalendarConfig
    private var moonSightings: [String: MoonSightingReport] = [:]
    private let eventStore: EKEventStore
    
    public init(config: CalendarConfig, eventStore: EKEventStore = EKEventStore()) {
        self.config = config
        self.eventStore = eventStore
    }
    
    /**
     * Get current Islamic date based on sunset
     * The date changes at sunset, not midnight
     */
    public func getCurrentDate() -> IslamicDate {
        let now = Date()
        let dateToUse = isAfterSunset(now, location: config.location) ? now : now.addingTimeInterval(-24 * 60 * 60)
        
        var hijriDate = gregorianToHijri(dateToUse)
        hijriDate = applyMoonSightingAdjustments(hijriDate: hijriDate, gregorianDate: dateToUse)
        
        return hijriDate
    }
    
    /**
     * Report moon sighting for a specific month
     */
    public func reportMoonSighting(
        hijriYear: Int,
        hijriMonth: Int,
        status: MoonSightingStatus,
        location: Location? = nil,
        reportedAt: Date? = nil
    ) {
        let key = "\(hijriYear)-\(hijriMonth)"
        let report = MoonSightingReport(
            date: hijriToGregorian(hijriYear: hijriYear, hijriMonth: hijriMonth, hijriDay: 1),
            status: status,
            location: location ?? config.location,
            reportedAt: reportedAt ?? Date()
        )
        moonSightings[key] = report
    }
    
    /**
     * Add Islamic calendar to iOS Calendar app
     */
    public func addToIOSCalendar(
        calendarName: String = "Islamic Calendar",
        startDate: Date,
        endDate: Date,
        completion: @escaping (Result<EKCalendar, Error>) -> Void
    ) {
        eventStore.requestAccess(to: .event) { [weak self] granted, error in
            guard let self = self else { return }
            
            if let error = error {
                completion(.failure(error))
                return
            }
            
            guard granted else {
                completion(.failure(NSError(domain: "SacredTimeCalendar", code: 1, userInfo: [NSLocalizedDescriptionKey: "Calendar access denied"])))
                return
            }
            
            // Find or create calendar
            let calendars = self.eventStore.calendars(for: .event)
            if let existingCalendar = calendars.first(where: { $0.title == calendarName }) {
                completion(.success(existingCalendar))
                return
            }
            
            // Create new calendar
            let calendar = EKCalendar(for: .event, eventStore: self.eventStore)
            calendar.title = calendarName
            calendar.cgColor = UIColor.red.cgColor
            
            // Set source (iCloud or local)
            if let source = self.eventStore.sources.first(where: { $0.sourceType == .calDAV && $0.title == "iCloud" }) {
                calendar.source = source
            } else if let source = self.eventStore.sources.first(where: { $0.sourceType == .local }) {
                calendar.source = source
            }
            
            do {
                try self.eventStore.saveCalendar(calendar, commit: true)
                self.addEventsToCalendar(calendar: calendar, startDate: startDate, endDate: endDate)
                completion(.success(calendar))
            } catch {
                completion(.failure(error))
            }
        }
    }
    
    /**
     * Add events to an existing calendar
     */
    public func addEventsToCalendar(calendar: EKCalendar, startDate: Date, endDate: Date) {
        var currentDate = startDate
        
        while currentDate <= endDate {
            let hijriDate = getDateFor(gregorianDate: currentDate)
            let eventTitle = "\(hijriDate.day) \(getMonthName(month: hijriDate.month)) \(hijriDate.year) AH"
            
            let event = EKEvent(eventStore: eventStore)
            event.calendar = calendar
            event.title = eventTitle
            event.startDate = currentDate
            event.endDate = currentDate.addingTimeInterval(24 * 60 * 60)
            event.isAllDay = true
            
            do {
                try eventStore.save(event, span: .thisEvent, commit: false)
            } catch {
                print("Error saving event: \(error)")
            }
            
            // Move to next day
            currentDate = currentDate.addingTimeInterval(24 * 60 * 60)
        }
        
        do {
            try eventStore.commit()
        } catch {
            print("Error committing events: \(error)")
        }
    }
    
    private func getDateFor(gregorianDate: Date) -> IslamicDate {
        let sunset = getSunset(date: gregorianDate, location: config.location)
        let dateToUse = gregorianDate >= sunset ? gregorianDate : gregorianDate.addingTimeInterval(-24 * 60 * 60)
        
        var hijriDate = gregorianToHijri(dateToUse)
        hijriDate = applyMoonSightingAdjustments(hijriDate: hijriDate, gregorianDate: dateToUse)
        
        return hijriDate
    }
    
    private func applyMoonSightingAdjustments(hijriDate: IslamicDate, gregorianDate: Date) -> IslamicDate {
        let key = "\(hijriDate.year)-\(hijriDate.month)"
        guard let report = moonSightings[key] else { return hijriDate }
        
        if report.status == .sighted && hijriDate.day == 30 {
            return advanceToNextMonth(date: hijriDate)
        }
        
        return hijriDate
    }
    
    private func advanceToNextMonth(date: IslamicDate) -> IslamicDate {
        if date.month == 12 {
            return IslamicDate(year: date.year + 1, month: 1, day: 1)
        } else {
            return IslamicDate(year: date.year, month: date.month + 1, day: 1)
        }
    }
    
    private func getMonthName(month: Int) -> String {
        let monthNames = [
            "Muharram", "Safar", "Rabi' al-awwal", "Rabi' al-thani",
            "Jumada al-awwal", "Jumada al-thani", "Rajab", "Sha'ban",
            "Ramadan", "Shawwal", "Dhu al-Qi'dah", "Dhu al-Hijjah"
        ]
        return month >= 1 && month <= 12 ? monthNames[month - 1] : ""
    }
    
    // Simplified conversion functions (should use proper astronomical calculations)
    private func gregorianToHijri(_ date: Date) -> IslamicDate {
        let calendar = Calendar.current
        let components = calendar.dateComponents([.year, .month, .day], from: date)
        guard let gYear = components.year, let gMonth = components.month, let gDay = components.day else {
            return IslamicDate(year: 1445, month: 1, day: 1)
        }
        
        let hijriYear = Int((Double(gYear - 622) * 0.970224)) + 1
        let jd = gregorianToJulianDay(year: gYear, month: gMonth, day: gDay)
        let epoch = 227014.0
        let daysSinceEpoch = jd - epoch
        let yearStart = Double((hijriYear - 1)) * 354.36667
        let dayOfYear = daysSinceEpoch - yearStart
        let hijriMonth = Int(dayOfYear / 29.5) + 1
        let hijriDay = Int(dayOfYear.truncatingRemainder(dividingBy: 29.5)) + 1
        
        return IslamicDate(
            year: max(1, min(1500, hijriYear)),
            month: max(1, min(12, hijriMonth)),
            day: max(1, min(30, hijriDay))
        )
    }
    
    private func hijriToGregorian(hijriYear: Int, hijriMonth: Int, hijriDay: Int) -> Date {
        let epoch = 227014.0
        let yearStart = Double((hijriYear - 1)) * 354.36667
        let monthStart = Double((hijriMonth - 1)) * 29.5
        let daysSinceEpoch = yearStart + monthStart + Double(hijriDay) - 1
        let jd = epoch + daysSinceEpoch
        return julianDayToGregorian(jd: jd)
    }
    
    private func gregorianToJulianDay(year: Int, month: Int, day: Int) -> Double {
        var y = year
        var m = month
        if m <= 2 {
            y -= 1
            m += 12
        }
        let a = y / 100
        let b = 2 - a + (a / 4)
        return 365.25 * Double(y + 4716) + 30.6001 * Double(m + 1) + Double(day) + Double(b) - 1524.5
    }
    
    private func julianDayToGregorian(jd: Double) -> Date {
        let j = Int(jd)
        let f = jd - Double(j)
        
        var a = j
        if j >= 2299161 {
            let k = Int((Double(j) - 1867216.25) / 36524.25)
            a = j + 1 + k - (k / 4)
        }
        
        let b = a + 1524
        let c = Int((Double(b) - 122.1) / 365.25)
        let d = Int(365.25 * Double(c))
        let e = Int((Double(b) - d) / 30.6001)
        
        let day = b - d - Int(30.6001 * Double(e)) + Int(f)
        let month = e < 14 ? e - 1 : e - 13
        let year = month > 2 ? c - 4716 : c - 4715
        
        var components = DateComponents()
        components.year = year
        components.month = month
        components.day = day
        
        return Calendar.current.date(from: components) ?? Date()
    }
    
    private func getSunset(date: Date, location: Location) -> Date {
        // Simplified sunset calculation (should use proper astronomical library)
        var components = Calendar.current.dateComponents([.year, .month, .day], from: date)
        components.hour = 18 // Approximate sunset
        components.minute = 0
        components.second = 0
        return Calendar.current.date(from: components) ?? date
    }
    
    private func isAfterSunset(_ date: Date, location: Location) -> Bool {
        let sunset = getSunset(date: date, location: location)
        return date >= sunset
    }
}

// Import UIKit for UIColor
import UIKit

