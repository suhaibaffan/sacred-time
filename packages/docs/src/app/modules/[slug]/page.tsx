import { notFound } from 'next/navigation'
import Link from 'next/link'
import { CodeBlock } from '@/components/CodeBlock'

const moduleData: Record<string, any> = {
  core: {
    name: 'Core Library',
    icon: '📦',
    description: 'TypeScript/JavaScript core library with Islamic calendar calculations',
    npm: '@sacred-time/core',
    version: '1.0.0',
    features: [
      'Sunset-based date changes',
      'Hijri calendar conversions',
      'Moon sighting support',
      'Backend integration',
      'Astronomical calculations'
    ],
    installation: 'npm install @sacred-time/core',
    usage: `import { IslamicCalendar, MoonSightingStatus } from '@sacred-time/core';

const calendar = new IslamicCalendar({
  location: {
    latitude: 24.7136,
    longitude: 46.6753
  }
});

// Get current date
const date = calendar.getCurrentDate();
console.log(\`\${date.day} \${date.month} \${date.year} AH\`);

// Report moon sighting
calendar.reportMoonSighting(
  1445, 9, MoonSightingStatus.SIGHTED
);`,
    api: [
      {
        name: 'getCurrentDate()',
        description: 'Get current Islamic date based on sunset',
        returns: 'IslamicDate'
      },
      {
        name: 'getDateFor(gregorianDate: Date)',
        description: 'Convert Gregorian date to Islamic',
        returns: 'IslamicDate'
      },
      {
        name: 'reportMoonSighting(year, month, status)',
        description: 'Report moon sighting for a month',
        returns: 'void'
      },
      {
        name: 'fetchMoonSightingFromBackend(year, month)',
        description: 'Fetch confirmed moon sighting from backend',
        returns: 'Promise<MoonSightingReport | null>'
      }
    ]
  },
  backend: {
    name: 'Backend API',
    icon: '🔌',
    description: 'Express.js API server for moon sighting reports with two-witness validation',
    npm: '@sacred-time/backend',
    version: '1.0.0',
    features: [
      'RESTful API endpoints',
      'Two-witness validation system',
      'SQLite database',
      'Location-based filtering',
      'Automatic confirmation'
    ],
    installation: 'cd packages/backend && npm install',
    usage: `// Start the server
npm run dev

// Report moon sighting
POST /api/moon-sighting/report
{
  "hijriYear": 1445,
  "hijriMonth": 9,
  "status": "sighted",
  "location": {
    "latitude": 24.7136,
    "longitude": 46.6753,
    "name": "Riyadh"
  },
  "witness": {
    "name": "Ahmed Ali",
    "email": "ahmed@example.com",
    "location": {
      "latitude": 24.7140,
      "longitude": 46.6755
    }
  }
}

// Get confirmed sighting
GET /api/moon-sighting/confirmed/1445/9`,
    api: [
      {
        name: 'POST /api/moon-sighting/report',
        description: 'Report a moon sighting with witness',
        returns: 'MoonSightingReportResponse'
      },
      {
        name: 'GET /api/moon-sighting',
        description: 'Get moon sightings with filters',
        returns: 'MoonSightingReportResponse[]'
      },
      {
        name: 'GET /api/moon-sighting/confirmed/:year/:month',
        description: 'Get confirmed sighting for a month',
        returns: 'MoonSightingReportResponse'
      }
    ]
  },
  web: {
    name: 'Web Plugin',
    icon: '🌐',
    description: 'Easy-to-integrate widget for websites with automatic location detection',
    npm: '@sacred-time/web',
    version: '1.0.0',
    features: [
      'Automatic location detection',
      'Real-time updates',
      'React component',
      'Vanilla JS support',
      'Customizable styling'
    ],
    installation: 'npm install @sacred-time/web',
    usage: `// Vanilla JavaScript
<div id="islamic-date"></div>
<script>
  SacredTime.initSacredTime({
    target: 'islamic-date',
    autoDetectLocation: true
  });
</script>

// React
import { SacredTimeWidget } from '@sacred-time/web';

<SacredTimeWidget
  autoDetectLocation={true}
  onDateChange={(date) => console.log(date)}
/>`,
    api: [
      {
        name: 'initSacredTime(config)',
        description: 'Initialize the plugin',
        returns: 'Promise<SacredTimePlugin>'
      },
      {
        name: 'SacredTimeWidget (React)',
        description: 'React component for displaying Islamic date',
        returns: 'JSX.Element'
      },
      {
        name: 'updateLocation(location)',
        description: 'Update location manually',
        returns: 'Promise<void>'
      }
    ]
  },
  android: {
    name: 'Android Module',
    icon: '🤖',
    description: 'Kotlin module for Android calendar integration',
    npm: null,
    version: '1.0.0',
    features: [
      'Android Calendar Provider',
      'Native Kotlin API',
      'Moon sighting support',
      'Easy integration',
      'Calendar sync'
    ],
    installation: 'Add to build.gradle:\nimplementation project(\':sacredtime-android\')',
    usage: `import com.sacredtime.calendar.IslamicCalendar
import com.sacredtime.calendar.Location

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
)`,
    api: [
      {
        name: 'getCurrentDate()',
        description: 'Get current Islamic date',
        returns: 'IslamicDate'
      },
      {
        name: 'addToAndroidCalendar(name, startDate, endDate)',
        description: 'Add events to Android Calendar',
        returns: 'Long? (calendar ID)'
      },
      {
        name: 'reportMoonSighting(year, month, status)',
        description: 'Report moon sighting',
        returns: 'void'
      }
    ]
  },
  ios: {
    name: 'iOS Module',
    icon: '🍎',
    description: 'Swift module for iOS calendar integration with EventKit',
    npm: null,
    version: '1.0.0',
    features: [
      'EventKit integration',
      'Native Swift API',
      'Calendar app sync',
      'Moon sighting support',
      'iCloud sync'
    ],
    installation: 'Add to Podfile:\npod \'SacredTimeCalendar\', :path => \'../packages/ios\'',
    usage: `import SacredTimeCalendar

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
    switch result {
    case .success(let calendar):
        print("Calendar created: \\(calendar.title)")
    case .failure(let error):
        print("Error: \\(error)")
    }
}`,
    api: [
      {
        name: 'getCurrentDate()',
        description: 'Get current Islamic date',
        returns: 'IslamicDate'
      },
      {
        name: 'addToIOSCalendar(name, startDate, endDate, completion)',
        description: 'Add events to iOS Calendar',
        returns: 'void (async via completion)'
      },
      {
        name: 'reportMoonSighting(year, month, status)',
        description: 'Report moon sighting',
        returns: 'void'
      }
    ]
  }
}

export default function ModulePage({ params }: { params: { slug: string } }) {
  const module = moduleData[params.slug]

  if (!module) {
    notFound()
  }

  return (
    <main className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link href="/modules" className="text-primary-600 hover:text-primary-700 mb-4 inline-block">
          ← Back to Modules
        </Link>

        <div className="mb-8">
          <div className="text-6xl mb-4">{module.icon}</div>
          <h1 className="text-4xl font-bold mb-2">{module.name}</h1>
          <p className="text-xl text-gray-600 mb-4">{module.description}</p>
          {module.npm && (
            <div className="flex items-center gap-4">
              <code className="bg-gray-100 px-4 py-2 rounded">{module.npm}</code>
              <span className="text-gray-500">v{module.version}</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">Features</h2>
              <ul className="list-disc list-inside space-y-2 text-gray-700">
                {module.features.map((feature: string, idx: number) => (
                  <li key={idx}>{feature}</li>
                ))}
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">Installation</h2>
              <CodeBlock code={module.installation} language="bash" />
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">Usage</h2>
              <CodeBlock code={module.usage} language="typescript" />
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">API Reference</h2>
              <div className="space-y-4">
                {module.api.map((endpoint: any, idx: number) => (
                  <div key={idx} className="card">
                    <h3 className="font-mono font-semibold text-lg mb-2">{endpoint.name}</h3>
                    <p className="text-gray-600 mb-2">{endpoint.description}</p>
                    <div className="text-sm text-gray-500">
                      Returns: <code className="bg-gray-100 px-2 py-1 rounded">{endpoint.returns}</code>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="lg:col-span-1">
            <div className="card sticky top-4">
              <h3 className="font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2">
                <li><Link href="/docs" className="text-primary-600 hover:underline">Documentation</Link></li>
                <li><a href="https://github.com/suhaibaffan/sacred-time" className="text-primary-600 hover:underline">GitHub</a></li>
                <li><Link href="/modules" className="text-primary-600 hover:underline">All Modules</Link></li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

