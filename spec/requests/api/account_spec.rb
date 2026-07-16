require 'rails_helper'

RSpec.describe 'Api::Account', type: :request do
  let(:password) { 'password123' }
  let(:user) { create(:user, password: password) }
  before { sign_in user }

  describe 'PATCH /api/account/password' do
    it 'changes the password with the correct current password' do
      patch '/api/account/password', params: {
        user: { current_password: password, password: 'newpassword456', password_confirmation: 'newpassword456' }
      }, as: :json

      expect(response).to have_http_status(:no_content)
      expect(user.reload.valid_password?('newpassword456')).to be(true)
    end

    it 'keeps the user signed in after the change' do
      patch '/api/account/password', params: {
        user: { current_password: password, password: 'newpassword456', password_confirmation: 'newpassword456' }
      }, as: :json

      get '/api/me', as: :json
      expect(response).to have_http_status(:ok)
    end

    it 'rejects a wrong current password' do
      patch '/api/account/password', params: {
        user: { current_password: 'wrong', password: 'newpassword456', password_confirmation: 'newpassword456' }
      }, as: :json

      expect(response).to have_http_status(:unprocessable_content)
      expect(user.reload.valid_password?(password)).to be(true)
    end

    it 'rejects a mismatched confirmation' do
      patch '/api/account/password', params: {
        user: { current_password: password, password: 'newpassword456', password_confirmation: 'different' }
      }, as: :json

      expect(response).to have_http_status(:unprocessable_content)
    end

    it 'rejects a too-short password' do
      patch '/api/account/password', params: {
        user: { current_password: password, password: '123', password_confirmation: '123' }
      }, as: :json

      expect(response).to have_http_status(:unprocessable_content)
    end

    it 'returns 401 when not signed in' do
      sign_out user
      patch '/api/account/password', params: {
        user: { current_password: password, password: 'newpassword456', password_confirmation: 'newpassword456' }
      }, as: :json

      expect(response).to have_http_status(:unauthorized)
    end
  end

  describe 'DELETE /api/account' do
    it 'deletes the account and its files' do
      create(:file_item, user: user)
      create(:file_item, user: user)

      expect {
        delete '/api/account', as: :json
      }.to change(User, :count).by(-1).and change(FileItem, :count).by(-2)

      expect(response).to have_http_status(:no_content)
    end

    it 'purges the blobs of the deleted files' do
      create(:file_item, user: user)

      expect {
        perform_enqueued_jobs { delete '/api/account', as: :json }
      }.to change(ActiveStorage::Blob, :count).by(-1)
    end

    it 'signs the user out (subsequent requests are 401)' do
      delete '/api/account', as: :json

      get '/api/me', as: :json
      expect(response).to have_http_status(:unauthorized)
    end

    it 'leaves copies made by other users intact' do
      other = create(:user)
      source = create(:file_item, user: user, private: false)
      # other user copies the file
      sign_out user
      sign_in other
      post "/api/files/#{source.id}/copy", as: :json
      copy = other.file_items.last

      sign_out other
      sign_in user
      delete '/api/account', as: :json

      expect(FileItem.exists?(copy.id)).to be(true)
      expect(copy.reload.file.attached?).to be(true)
    end

    it 'returns 401 when not signed in' do
      sign_out user
      delete '/api/account', as: :json
      expect(response).to have_http_status(:unauthorized)
    end
  end
end
