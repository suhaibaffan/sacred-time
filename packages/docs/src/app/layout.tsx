import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Link from 'next/link'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'SacredTime - Islamic Calendar Library',
  description: 'Comprehensive Islamic calendar library with sunset-based date changes and moon sighting support',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <nav className="bg-white shadow-lg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex">
                <Link href="/" className="flex items-center px-2 py-2 text-xl font-bold text-primary-600">
                  🌙 SacredTime
                </Link>
                <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                  <Link href="/" className="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">
                    Home
                  </Link>
                  <Link href="/modules" className="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">
                    Modules
                  </Link>
                  <Link href="/docs" className="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">
                    Documentation
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </nav>
        {children}
        <footer className="bg-gray-800 text-white mt-20">
          <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <h3 className="text-lg font-semibold mb-4">SacredTime</h3>
                <p className="text-gray-400">
                  Islamic calendar library with sunset-based date changes and moon sighting support.
                </p>
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-4">Modules</h3>
                <ul className="space-y-2 text-gray-400">
                  <li><Link href="/modules/core" className="hover:text-white">Core Library</Link></li>
                  <li><Link href="/modules/backend" className="hover:text-white">Backend API</Link></li>
                  <li><Link href="/modules/web" className="hover:text-white">Web Plugin</Link></li>
                  <li><Link href="/modules/android" className="hover:text-white">Android</Link></li>
                  <li><Link href="/modules/ios" className="hover:text-white">iOS</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-4">Resources</h3>
                <ul className="space-y-2 text-gray-400">
                  <li><Link href="/docs" className="hover:text-white">Documentation</Link></li>
                  <li><a href="https://github.com/suhaibaffan/sacred-time" className="hover:text-white">GitHub</a></li>
                </ul>
              </div>
            </div>
            <div className="mt-8 border-t border-gray-700 pt-8 text-center text-gray-400">
              <p>&copy; 2024 SacredTime. MIT License.</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  )
}

