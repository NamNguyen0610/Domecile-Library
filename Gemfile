source "https://rubygems.org"

# Bundle edge Rails instead: gem "rails", github: "rails/rails", branch: "main"
gem "rails", "~> 8.1.3"
# The modern asset pipeline for Rails [https://github.com/rails/propshaft]
gem "propshaft"
# Use postgresql as the database for Active Record
gem "pg", "~> 1.1"
# Use the Puma web server [https://github.com/puma/puma]
gem "puma", ">= 5.0"
# Vite integration for Rails — bundles React (Vite + pnpm) [https://vite-ruby.netlify.app]
gem "vite_rails"
# Authentication [https://github.com/heartcombo/devise]
gem "devise"
# JSON serializer for API responses to React [https://github.com/procore-oss/blueprinter]
gem "blueprinter"
# Redis client — cache store, Sidekiq broker, rack-attack store
gem "redis", ">= 4.0.1"
# Background jobs [https://github.com/sidekiq/sidekiq]
gem "sidekiq"
# Rate limiting / throttling (login brute-force protection) [https://github.com/rack/rack-attack]
gem "rack-attack"
# Pagination [https://github.com/ddnexus/pagy] — latest 43.x line (redesigned API)
gem "pagy", "~> 43.6"

# Windows does not include zoneinfo files, so bundle the tzinfo-data gem
gem "tzinfo-data", platforms: %i[ windows jruby ]

# Reduces boot times through caching; required in config/boot.rb
gem "bootsnap", require: false

group :development, :test do
  # See https://guides.rubyonrails.org/debugging_rails_applications.html#debugging-with-the-debug-gem
  gem "debug", platforms: %i[ mri windows ], require: "debug/prelude"

  # Audits gems for known security defects (use config/bundler-audit.yml to ignore issues)
  gem "bundler-audit", require: false

  # Static analysis for security vulnerabilities [https://brakemanscanner.org/]
  gem "brakeman", require: false

  # Omakase Ruby styling [https://github.com/rails/rubocop-rails-omakase/]
  gem "rubocop-rails-omakase", require: false

  # Testing framework + fixtures [https://rspec.info]
  gem "rspec-rails"
  gem "factory_bot_rails"
end

group :test do
  gem "faker"
  gem "shoulda-matchers"
  gem "simplecov", require: false
end

group :development do
  # Use console on exceptions pages [https://github.com/rails/web-console]
  gem "web-console"
end
