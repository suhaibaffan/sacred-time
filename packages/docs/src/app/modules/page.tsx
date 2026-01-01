import Link from 'next/link'

const modules = [
  {
    id: 'core',
    name: 'Core Library',
    icon: '📦',
    description: 'TypeScript/JavaScript core library with Islamic calendar calculations',
    features: [
      'Sunset-based date changes',
      'Hijri calendar conversions',
      'Moon sighting support',
      'Backend integration'
    ],
    npm: '@sacred-time/core',
    link: '/modules/core'
  },
  {
    id: 'backend',
    name: 'Backend API',
    icon: '🔌',
    description: 'Express.js API server for moon sighting reports',
    features: [
      'RESTful API endpoints',
      'Two-witness validation',
      'SQLite database',
      'Location-based filtering'
    ],
    npm: '@sacred-time/backend',
    link: '/modules/backend'
  },
  {
    id: 'web',
    name: 'Web Plugin',
    icon: '🌐',
    description: 'Easy-to-integrate widget for websites',
    features: [
      'Automatic location detection',
      'Real-time updates',
      'React component',
      'Vanilla JS support'
    ],
    npm: '@sacred-time/web',
    link: '/modules/web'
  },
  {
    id: 'android',
    name: 'Android Module',
    icon: '🤖',
    description: 'Kotlin module for Android calendar integration',
    features: [
      'Android Calendar Provider',
      'Native Kotlin API',
      'Moon sighting support',
      'Easy integration'
    ],
    npm: null,
    link: '/modules/android'
  },
  {
    id: 'ios',
    name: 'iOS Module',
    icon: '🍎',
    description: 'Swift module for iOS calendar integration',
    features: [
      'EventKit integration',
      'Native Swift API',
      'Calendar app sync',
      'Moon sighting support'
    ],
    npm: null,
    link: '/modules/ios'
  }
]

export default function ModulesPage() {
  return (
    <main className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold mb-4">Modules</h1>
        <p className="text-xl text-gray-600 mb-12">
          Explore all available modules and packages in the SacredTime ecosystem
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((module) => (
            <Link
              key={module.id}
              href={module.link}
              className="card hover:scale-105 transition-transform block"
            >
              <div className="text-4xl mb-4">{module.icon}</div>
              <h2 className="text-2xl font-semibold mb-2">{module.name}</h2>
              <p className="text-gray-600 mb-4">{module.description}</p>
              {module.npm && (
                <div className="mb-4">
                  <code className="bg-gray-100 px-2 py-1 rounded text-sm">
                    {module.npm}
                  </code>
                </div>
              )}
              <ul className="list-disc list-inside text-sm text-gray-600 mb-4">
                {module.features.slice(0, 3).map((feature, idx) => (
                  <li key={idx}>{feature}</li>
                ))}
              </ul>
              <span className="text-primary-600 font-medium">View details →</span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  )
}

