require 'rails_helper'

RSpec.describe 'Sessions', type: :request do
  let(:password) { 'password123' }
  let(:user) { create(:user, password: password) }

  describe 'POST /auth/login' do
    it 'signs in with valid credentials' do
      post '/auth/login',
        params: { user: { email: user.email, password: password } }, as: :json

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body).to include('id' => user.id, 'email' => user.email)
    end

    it 'rejects invalid credentials with 401' do
      post '/auth/login',
        params: { user: { email: user.email, password: 'wrong' } }, as: :json

      expect(response).to have_http_status(:unauthorized)
    end
  end

  describe 'DELETE /auth/logout' do
    it 'signs the user out' do
      sign_in user

      delete '/auth/logout', as: :json

      expect(response).to have_http_status(:no_content)
    end
  end
end
