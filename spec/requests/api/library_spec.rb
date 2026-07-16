require 'rails_helper'

RSpec.describe 'Api::Library', type: :request do
  let(:user) { create(:user) }
  before { sign_in user }

  describe 'GET /api/library' do
    it 'lists public files from other users, excluding own and private files' do
      other = create(:user)
      other_public  = create(:file_item, user: other, private: false)
      other_private = create(:file_item, user: other, private: true)
      mine          = create(:file_item, user: user, private: false)

      get '/api/library', as: :json

      expect(response).to have_http_status(:ok)
      ids = response.parsed_body['files'].map { |f| f['id'] }
      expect(ids).to include(other_public.id)
      expect(ids).not_to include(other_private.id)
      expect(ids).not_to include(mine.id)
    end

    it 'includes the owner email' do
      other = create(:user, email: 'owner@example.com')
      create(:file_item, user: other, private: false)

      get '/api/library', as: :json

      expect(response.parsed_body['files'].first['owner']).to eq('owner@example.com')
    end

    it 'returns 401 when not signed in' do
      sign_out user
      get '/api/library', as: :json
      expect(response).to have_http_status(:unauthorized)
    end
  end
end
