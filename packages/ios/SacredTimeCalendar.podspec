Pod::Spec.new do |spec|
  spec.name         = "SacredTimeCalendar"
  spec.version      = "1.0.0"
  spec.summary      = "Islamic calendar library with sunset-based date changes and moon sighting support"
  spec.description  = <<-DESC
    A library for Islamic calendar calculations that changes dates based on sunset
    and supports moon sighting reports for accurate lunar calendar tracking.
    Easily integrates with iOS Calendar framework.
  DESC
  spec.homepage     = "https://github.com/suhaibaffan/sacred-time"
  spec.license      = { :type => "MIT", :file => "LICENSE" }
  spec.author       = { "Your Name" => "your.email@example.com" }
  spec.platform     = :ios, "13.0"
  spec.source       = { :git => "https://github.com/yourusername/sacred-time.git", :tag => "#{spec.version}" }
  spec.source_files = "SacredTimeCalendar/**/*.{h,m,swift}"
  spec.swift_version = "5.0"
  spec.frameworks   = "Foundation", "EventKit"
end

