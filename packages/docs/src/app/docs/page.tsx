import Link from 'next/link'
import { CodeBlock } from '@/components/CodeBlock'

export default function DocsPage() {
  return (
    <main className="min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold mb-4">Documentation</h1>
        <p className="text-xl text-gray-600 mb-12">
          Complete guide to using SacredTime Islamic Calendar library
        </p>

        <div className="space-y-12">
          <section>
            <h2 className="text-3xl font-semibold mb-4">Getting Started</h2>
            <p className="text-gray-700 mb-4">
              SacredTime is a comprehensive Islamic calendar library that changes dates based on sunset
              and supports moon sighting reports. It's available as multiple modules for different platforms.
            </p>
          </section>

          <section>
            <h2 className="text-3xl font-semibold mb-4">Core Concepts</h2>
            
            <div className="space-y-6">
              <div className="card">
                <h3 className="text-xl font-semibold mb-2">Sunset-Based Date Changes</h3>
                <p className="text-gray-700">
                  In Islamic tradition, the day begins at sunset (Maghrib), not midnight. 
                  SacredTime automatically adjusts dates based on sunset times for your location.
                </p>
              </div>

              <div className="card">
                <h3 className="text-xl font-semibold mb-2">Moon Sighting</h3>
                <p className="text-gray-700 mb-2">
                  The Islamic calendar is lunar, and months can be either 29 or 30 days depending on moon sighting:
                </p>
                <ul className="list-disc list-inside text-gray-700 space-y-1">
                  <li><strong>Moon Sighted on Day 29:</strong> The month ends on day 29, and the next month begins</li>
                  <li><strong>Moon Not Sighted on Day 29:</strong> The month continues to day 30</li>
                </ul>
              </div>

              <div className="card">
                <h3 className="text-xl font-semibold mb-2">Two-Witness Validation</h3>
                <p className="text-gray-700">
                  The backend API implements a two-witness validation system. A moon sighting is only confirmed
                  when 2 witnesses from the same location (within 10km) have reported. This ensures accuracy and
                  follows Islamic tradition.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-3xl font-semibold mb-4">Quick Examples</h2>
            
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-semibold mb-2">Core Library</h3>
                <CodeBlock code={`import { IslamicCalendar } from '@sacred-time/core';

const calendar = new IslamicCalendar({
  location: {
    latitude: 24.7136,
    longitude: 46.6753
  }
});

const date = calendar.getCurrentDate();
console.log(\`\${date.day} \${date.month} \${date.year} AH\`);`} />
              </div>

              <div>
                <h3 className="text-xl font-semibold mb-2">Web Plugin</h3>
                <CodeBlock code={`<div id="islamic-date"></div>
<script>
  SacredTime.initSacredTime({
    target: 'islamic-date',
    autoDetectLocation: true
  });
</script>`} language="html" />
              </div>

              <div>
                <h3 className="text-xl font-semibold mb-2">Backend API</h3>
                <CodeBlock code={`POST /api/moon-sighting/report
{
  "hijriYear": 1445,
  "hijriMonth": 9,
  "status": "sighted",
  "location": {
    "latitude": 24.7136,
    "longitude": 46.6753
  },
  "witness": {
    "name": "Ahmed Ali",
    "location": {
      "latitude": 24.7140,
      "longitude": 46.6755
    }
  }
}`} language="json" />
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-3xl font-semibold mb-4">Module Guides</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Link href="/modules/core" className="card hover:scale-105 transition-transform">
                <h3 className="text-xl font-semibold mb-2">📦 Core Library</h3>
                <p className="text-gray-600">TypeScript/JavaScript core library</p>
              </Link>
              <Link href="/modules/backend" className="card hover:scale-105 transition-transform">
                <h3 className="text-xl font-semibold mb-2">🔌 Backend API</h3>
                <p className="text-gray-600">Express.js API server</p>
              </Link>
              <Link href="/modules/web" className="card hover:scale-105 transition-transform">
                <h3 className="text-xl font-semibold mb-2">🌐 Web Plugin</h3>
                <p className="text-gray-600">Website integration widget</p>
              </Link>
              <Link href="/modules/android" className="card hover:scale-105 transition-transform">
                <h3 className="text-xl font-semibold mb-2">🤖 Android</h3>
                <p className="text-gray-600">Kotlin module for Android</p>
              </Link>
              <Link href="/modules/ios" className="card hover:scale-105 transition-transform">
                <h3 className="text-xl font-semibold mb-2">🍎 iOS</h3>
                <p className="text-gray-600">Swift module for iOS</p>
              </Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}

