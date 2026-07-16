class User < ApplicationRecord
  # Session-cookie auth. No email recovery/remember-me flow.
  # :registerable is kept for authenticated account update / delete (Phase 5).
  devise :database_authenticatable, :registerable, :validatable

  # Destroying a user purges their files' blobs (Active Storage dependent purge).
  has_many :file_items, dependent: :destroy
end
