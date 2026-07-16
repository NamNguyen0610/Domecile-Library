require 'rails_helper'

RSpec.describe 'File details & preview', type: :request do
  let(:user) { create(:user) }
  let(:other) { create(:user) }
  before { sign_in user }

  def file_with(filename:, content_type:, body: 'hello world', owner: nil, private_flag: false)
    item = (owner || user).file_items.new(name: filename, private: private_flag)
    item.file.attach(io: StringIO.new(body), filename: filename, content_type: content_type)
    item.save!
    item
  end

  describe 'GET /api/files/:id' do
    it 'returns details of an own file including owner and preview_kind' do
      item = file_with(filename: 'notes.txt', content_type: 'text/plain')

      get "/api/files/#{item.id}", as: :json

      expect(response).to have_http_status(:ok)
      body = response.parsed_body
      expect(body).to include('name' => 'notes.txt', 'owner' => user.email, 'preview_kind' => 'text')
    end

    it "returns details of another user's public file" do
      item = file_with(filename: 'shared.txt', content_type: 'text/plain', owner: other)

      get "/api/files/#{item.id}", as: :json

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body['owner']).to eq(other.email)
    end

    it "returns 404 for another user's private file" do
      item = file_with(filename: 'secret.txt', content_type: 'text/plain', owner: other, private_flag: true)

      get "/api/files/#{item.id}", as: :json

      expect(response).to have_http_status(:not_found)
    end
  end

  describe 'GET /api/files/:id/preview' do
    it 'returns text content for a text-family file' do
      item = file_with(filename: 'notes.md', content_type: 'text/markdown', body: '# Title')

      get "/api/files/#{item.id}/preview", as: :json

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body).to include('kind' => 'text', 'content' => '# Title', 'truncated' => false)
    end

    it 'serves html uploads as text, not as rendered HTML' do
      item = file_with(filename: 'page.html', content_type: 'text/html', body: '<script>alert(1)</script>')

      get "/api/files/#{item.id}/preview", as: :json

      expect(response).to have_http_status(:ok)
      expect(response.media_type).to eq('application/json')
      expect(response.parsed_body['content']).to eq('<script>alert(1)</script>')
    end

    it 'truncates very large text previews' do
      big = 'x' * (FileItem::PREVIEW_MAX_BYTES + 100)
      item = file_with(filename: 'big.txt', content_type: 'text/plain', body: big)

      get "/api/files/#{item.id}/preview", as: :json

      expect(response.parsed_body['truncated']).to be(true)
      expect(response.parsed_body['content'].bytesize).to eq(FileItem::PREVIEW_MAX_BYTES)
    end

    it 'redirects to the inline blob for a pdf' do
      item = file_with(filename: 'doc.pdf', content_type: 'application/pdf', body: '%PDF-1.4 fake')

      get "/api/files/#{item.id}/preview"

      expect(response).to have_http_status(:redirect)
      expect(response.location).to include('disposition=inline')
    end

    it 'returns 415 for a format without preview support' do
      item = file_with(
        filename: 'sheet.xlsx',
        content_type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      )

      get "/api/files/#{item.id}/preview", as: :json

      expect(response).to have_http_status(:unsupported_media_type)
    end

    it "returns 404 for another user's private file" do
      item = file_with(filename: 'secret.txt', content_type: 'text/plain', owner: other, private_flag: true)

      get "/api/files/#{item.id}/preview", as: :json

      expect(response).to have_http_status(:not_found)
    end
  end

  describe 'FileItem#preview_kind' do
    it 'classifies text, pdf and unsupported formats' do
      expect(file_with(filename: 'a.csv', content_type: 'text/csv').preview_kind).to eq('text')
      expect(file_with(filename: 'a.pdf', content_type: 'application/pdf').preview_kind).to eq('pdf')
      expect(file_with(filename: 'a.docx', content_type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document').preview_kind).to eq('none')
    end
  end
end
