class FileItemBlueprint < Blueprinter::Base
  identifier :id

  field :name
  field :private
  field :content_type
  field(:size) { |f| f.byte_size }
  field(:filename) { |f| f.filename }
  field(:created_at) { |f| f.created_at.iso8601 }
  field(:download_url) { |f| "/api/files/#{f.id}/download" }
  field(:preview_kind) { |f| f.preview_kind }
  field(:preview_url) { |f| "/api/files/#{f.id}/preview" }

  view :with_owner do
    field(:owner) { |f| f.user.email }
  end
end
