import Link from 'next/link'
import dynamic from 'next/dynamic'

// Dynamically import the widget since it uses client-side features
const SacredTimeWidget = dynamic(
  () => import('@sacred-time/web').then(mod => mod.SacredTimeWidget),
  { ssr: false }
)

export default function Home() {
  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 to-primary-800 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-5xl font-bold mb-6">🌙 SacredTime</h1>
            <p className="text-xl mb-8 text-primary-100">
              Comprehensive Islamic Calendar Library with Sunset-Based Date Changes
            </p>
            <div className="flex justify-center gap-4">
              <Link href="/docs" className="btn-primary text-lg px-8 py-3">
                Get Started
              </Link>
              <Link href="/modules" className="btn-secondary text-lg px-8 py-3 bg-white text-primary-600 hover:bg-primary-50">
                View Modules
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Live Demo */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-8">Live Demo</h2>
          <div className="flex justify-center">
            <div className="bg-white p-8 rounded-lg shadow-lg">
              <div className="text-center">
                <div className="text-4xl mb-2">🌙</div>
                <div className="text-2xl font-bold mb-1">15 Ramadan</div>
                <div className="text-lg text-gray-600">1445 AH</div>
                <p className="text-sm text-gray-500 mt-4">
                  Interactive widget will load here
                </p>
              </div>
              <SacredTimeWidget 
                autoDetectLocation={true}
                className="sacred-time-widget"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="card text-center">
              <div className="text-4xl mb-4">🌅</div>
              <h3 className="text-xl font-semibold mb-2">Sunset-Based Dates</h3>
              <p className="text-gray-600">
                Dates change at sunset (Maghrib), not midnight, following Islamic tradition
              </p>
            </div>
            <div className="card text-center">
              <div className="text-4xl mb-4">🌒</div>
              <h3 className="text-xl font-semibold mb-2">Moon Sighting</h3>
              <p className="text-gray-600">
                Support for moon sighting reports with two-witness validation system
              </p>
            </div>
            <div className="card text-center">
              <div className="text-4xl mb-4">🌍</div>
              <h3 className="text-xl font-semibold mb-2">Auto Location</h3>
              <p className="text-gray-600">
                Automatic location detection for accurate sunset calculations
              </p>
            </div>
            <div className="card text-center">
              <div className="text-4xl mb-4">📱</div>
              <h3 className="text-xl font-semibold mb-2">Native Integration</h3>
              <p className="text-gray-600">
                Easy integration with Android and iOS native calendar apps
              </p>
            </div>
            <div className="card text-center">
              <div className="text-4xl mb-4">🌐</div>
              <h3 className="text-xl font-semibold mb-2">Web Plugin</h3>
              <p className="text-gray-600">
                Simple widget for websites with React support
              </p>
            </div>
            <div className="card text-center">
              <div className="text-4xl mb-4">🔌</div>
              <h3 className="text-xl font-semibold mb-2">Backend API</h3>
              <p className="text-gray-600">
                RESTful API for moon sighting reports with witness validation
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Modules Overview */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">Modules</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Link href="/modules/core" className="card hover:scale-105 transition-transform">
              <h3 className="text-xl font-semibold mb-2">📦 Core Library</h3>
              <p className="text-gray-600 mb-4">
                TypeScript/JavaScript core library with Islamic calendar calculations
              </p>
              <span className="text-primary-600 font-medium">Learn more →</span>
            </Link>
            <Link href="/modules/backend" className="card hover:scale-105 transition-transform">
              <h3 className="text-xl font-semibold mb-2">🔌 Backend API</h3>
              <p className="text-gray-600 mb-4">
                Express.js API server for moon sighting reports with witness validation
              </p>
              <span className="text-primary-600 font-medium">Learn more →</span>
            </Link>
            <Link href="/modules/web" className="card hover:scale-105 transition-transform">
              <h3 className="text-xl font-semibold mb-2">🌐 Web Plugin</h3>
              <p className="text-gray-600 mb-4">
                Easy-to-integrate widget for websites with automatic location detection
              </p>
              <span className="text-primary-600 font-medium">Learn more →</span>
            </Link>
            <Link href="/modules/android" className="card hover:scale-105 transition-transform">
              <h3 className="text-xl font-semibold mb-2">🤖 Android</h3>
              <p className="text-gray-600 mb-4">
                Kotlin module for Android calendar integration
              </p>
              <span className="text-primary-600 font-medium">Learn more →</span>
            </Link>
            <Link href="/modules/ios" className="card hover:scale-105 transition-transform">
              <h3 className="text-xl font-semibold mb-2">🍎 iOS</h3>
              <p className="text-gray-600 mb-4">
                Swift module for iOS calendar integration with EventKit
              </p>
              <span className="text-primary-600 font-medium">Learn more →</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Start */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-8">Quick Start</h2>
          <div className="max-w-3xl mx-auto">
            <div className="code-block">
              <pre className="text-sm">
{`// Install
npm install @sacred-time/core

// Use
import { IslamicCalendar } from '@sacred-time/core';

const calendar = new IslamicCalendar({
  location: {
    latitude: 24.7136,
    longitude: 46.6753
  }
});

const date = calendar.getCurrentDate();
console.log(\`\${date.day} \${date.month} \${date.year} AH\`);`}
              </pre>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

