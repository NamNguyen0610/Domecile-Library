require 'rails_helper'

RSpec.describe 'Private files', type: :request do
  let(:user) { create(:user) }
  let(:other) { create(:user) }
  before { sign_in user }

  describe 'PATCH /api/files/:id' do
    it 'toggles an own file to private' do
      item = create(:file_item, user: user, private: false)

      patch "/api/files/#{item.id}", params: { file_item: { private: true } }, as: :json

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body['private']).to be(true)
      expect(item.reload.private).to be(true)
    end

    it 'toggles an own file back to public' do
      item = create(:file_item, user: user, private: true)

      patch "/api/files/#{item.id}", params: { file_item: { private: false } }, as: :json

      expect(response).to have_http_status(:ok)
      expect(item.reload.private).to be(false)
    end

    it "returns 404 for another user's file" do
      item = create(:file_item, user: other, private: false)

      patch "/api/files/#{item.id}", params: { file_item: { private: true } }, as: :json

      expect(response).to have_http_status(:not_found)
      expect(item.reload.private).to be(false)
    end
  end

  describe 'visibility rules across endpoints' do
    it 'keeps own private files visible in my library' do
      create(:file_item, user: user, private: true)

      get '/api/files', as: :json

      expect(response.parsed_body['files'].size).to eq(1)
    end

    it "hides another user's private file from the browse library" do
      create(:file_item, user: other, private: true)

      get '/api/library', as: :json

      expect(response.parsed_body['files']).to be_empty
    end

    it "blocks download of another user's private file" do
      item = create(:file_item, user: other, private: true)

      get "/api/files/#{item.id}/download"

      expect(response).to have_http_status(:not_found)
    end

    it "allows download of another user's public file" do
      item = create(:file_item, user: other, private: false)

      get "/api/files/#{item.id}/download"

      expect(response).to have_http_status(:redirect)
    end

    it 'allows download of an own private file' do
      item = create(:file_item, user: user, private: true)

      get "/api/files/#{item.id}/download"

      expect(response).to have_http_status(:redirect)
    end

    it "blocks copying another user's private file" do
      item = create(:file_item, user: other, private: true)

      expect {
        post "/api/files/#{item.id}/copy", as: :json
      }.not_to change(FileItem, :count)

      expect(response).to have_http_status(:not_found)
    end

    it 'existing copies are unaffected when the source becomes private' do
      source = create(:file_item, user: other, private: false)
      post "/api/files/#{source.id}/copy", as: :json
      copy = user.file_items.last

      source.update!(private: true)

      expect(copy.reload.private).to be(false)
      expect(copy.file.download).to eq('hello world')
    end
  end
end
