require 'rails_helper'

RSpec.describe 'Api::Files', type: :request do
  let(:user) { create(:user) }
  before { sign_in user }

  def uploaded(name)
    Rack::Test::UploadedFile.new(Rails.root.join('spec/fixtures/files', name))
  end

  # Build the nested items[] payload the staged-upload flow sends.
  def items_payload(*entries)
    entries.each_with_index.to_h { |entry, i| [ i.to_s, entry ] }
  end

  describe 'GET /api/files' do
    it 'lists only the current user files with pagination meta' do
      create(:file_item, user: user)
      create(:file_item, user: create(:user)) # someone else's

      get '/api/files', as: :json

      expect(response).to have_http_status(:ok)
      body = response.parsed_body
      expect(body['files'].size).to eq(1)
      expect(body['pagination']).to include('page' => 1, 'count' => 1)
    end
  end

  describe 'POST /api/files' do
    it 'uploads multiple valid files' do
      expect {
        post '/api/files', params: {
          items: items_payload(
            { file: uploaded('sample.txt'), name: 'sample.txt', private: 'false' },
            { file: uploaded('sample.md'),  name: 'sample.md',  private: 'false' }
          )
        }
      }.to change { user.file_items.count }.by(2)

      expect(response).to have_http_status(:created)
    end

    it 'honours the chosen name and private flag per file' do
      post '/api/files', params: {
        items: items_payload(
          { file: uploaded('sample.txt'), name: 'My Notes', private: 'true' }
        )
      }

      expect(response).to have_http_status(:created)
      item = user.file_items.last
      expect(item.name).to eq('My Notes')
      expect(item.private).to be(true)
    end

    it 'falls back to the original filename when no name is given' do
      post '/api/files', params: {
        items: items_payload({ file: uploaded('sample.txt'), name: '', private: 'false' })
      }

      expect(user.file_items.last.name).to eq('sample.txt')
    end

    it 'rejects a disallowed type and saves nothing' do
      expect {
        post '/api/files', params: {
          items: items_payload({ file: uploaded('bad.exe'), name: 'bad.exe', private: 'false' })
        }
      }.not_to change(FileItem, :count)

      expect(response).to have_http_status(:unprocessable_content)
      expect(response.parsed_body['errors']).to be_present
    end

    it 'rejects more than 5 files per batch' do
      entries = Array.new(6) { { file: uploaded('sample.txt'), name: 'sample.txt', private: 'false' } }

      post '/api/files', params: { items: items_payload(*entries) }

      expect(response).to have_http_status(:unprocessable_content)
    end

    it 'rejects an empty upload' do
      post '/api/files', params: { items: {} }, as: :json
      expect(response).to have_http_status(:unprocessable_content)
    end
  end

  describe 'DELETE /api/files/:id' do
    it 'deletes an own file' do
      item = create(:file_item, user: user)

      expect {
        delete "/api/files/#{item.id}", as: :json
      }.to change { user.file_items.count }.by(-1)

      expect(response).to have_http_status(:no_content)
    end

    it "returns 404 for another user's file" do
      item = create(:file_item, user: create(:user))

      delete "/api/files/#{item.id}", as: :json

      expect(response).to have_http_status(:not_found)
      expect(FileItem.exists?(item.id)).to be(true)
    end
  end

  describe 'GET /api/files/:id/download' do
    it 'redirects to the blob' do
      item = create(:file_item, user: user)

      get "/api/files/#{item.id}/download"

      expect(response).to have_http_status(:redirect)
    end
  end

  context 'when not signed in' do
    before { sign_out user }

    it 'returns 401' do
      get '/api/files', as: :json
      expect(response).to have_http_status(:unauthorized)
    end
  end
end
