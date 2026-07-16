class FileItem < ApplicationRecord
  # --- Upload rules (Phase 2) ------------------------------------------------
  ALLOWED_EXTENSIONS = %w[
    csv pdf xlsx md properties xls vtt html txt htm docx mdx markdown
  ].freeze

  ALLOWED_CONTENT_TYPES = %w[
    application/pdf
    application/vnd.ms-excel
    application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
    application/vnd.openxmlformats-officedocument.wordprocessingml.document
    text/csv
    text/markdown
    text/html
    text/vtt
    text/plain
  ].freeze

  MAX_FILE_SIZE       = 15.megabytes
  MAX_FILES_PER_BATCH = 5

  # --- Preview rules (Phase 6) -----------------------------------------------
  # Text-family files are previewed as plain text (never rendered as HTML, which
  # would allow stored XSS). PDFs are embedded. Office formats are download-only.
  TEXT_PREVIEW_EXTENSIONS = %w[txt md mdx markdown csv properties vtt html htm].freeze
  PREVIEW_MAX_BYTES = 200.kilobytes

  # --- Associations ----------------------------------------------------------
  belongs_to :user
  belongs_to :copied_from, class_name: "FileItem", optional: true
  has_many :copies, class_name: "FileItem", foreign_key: :copied_from_id,
           dependent: :nullify, inverse_of: :copied_from
  has_one_attached :file

  # --- Validations -----------------------------------------------------------
  validates :name, presence: true
  validate :acceptable_file

  # --- Scopes ----------------------------------------------------------------
  scope :visible_to, ->(user) { where(user: user).or(where(private: false)) }

  # --- Blob helpers ----------------------------------------------------------
  def byte_size
    file.blob&.byte_size
  end

  def content_type
    file.blob&.content_type
  end

  def filename
    file.blob&.filename.to_s
  end

  def extension
    file.blob&.filename&.extension.to_s.downcase
  end

  # "text" | "pdf" | "none" — drives how the SPA previews the file.
  def preview_kind
    return "text" if TEXT_PREVIEW_EXTENSIONS.include?(extension)
    return "pdf"  if extension == "pdf"
    "none"
  end

  private

  def acceptable_file
    unless file.attached?
      errors.add(:file, "must be attached")
      return
    end

    blob = file.blob
    ext = blob.filename.extension.to_s.downcase

    unless ALLOWED_EXTENSIONS.include?(ext)
      errors.add(:file, "type \".#{ext}\" is not allowed")
    end

    type = blob.content_type.to_s
    unless ALLOWED_CONTENT_TYPES.include?(type) || type.start_with?("text/")
      errors.add(:file, "has an invalid content type")
    end

    if blob.byte_size.to_i > MAX_FILE_SIZE
      errors.add(:file, "exceeds #{MAX_FILE_SIZE / 1.megabyte}MB")
    end
  end
end
