class Rack::Attack
  # Throttle counters live in Redis (shared across processes), same store as the
  # Rails cache. Disabled in tests so specs can hit /auth/login freely.
  self.cache.store = ActiveSupport::Cache::RedisCacheStore.new(
    url: ENV.fetch("REDIS_URL", "redis://localhost:6379/0")
  )

  # Brute-force protection: cap sign-in attempts per IP.
  throttle("logins/ip", limit: 10, period: 1.minute) do |req|
    req.ip if req.post? && req.path == "/auth/login"
  end

  # JSON response for throttled clients (the SPA expects JSON).
  self.throttled_responder = lambda do |request|
    retry_after = (request.env["rack.attack.match_data"] || {})[:period]
    [
      429,
      { "Content-Type" => "application/json", "Retry-After" => retry_after.to_s },
      [ { error: "Too many requests. Please try again later." }.to_json ]
    ]
  end
end

Rack::Attack.enabled = !Rails.env.test?
