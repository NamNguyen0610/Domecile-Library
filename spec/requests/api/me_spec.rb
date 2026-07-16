require 'rails_helper'

RSpec.describe 'Api::Me', type: :request do
  let(:user) { create(:user) }

  describe 'GET /api/me' do
    it 'returns the current user when signed in' do
      sign_in user

      get '/api/me', as: :json

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body).to include('id' => user.id, 'email' => user.email)
    end

    it 'returns 401 when not signed in' do
      get '/api/me', as: :json

      expect(response).to have_http_status(:unauthorized)
    end
  end
end
