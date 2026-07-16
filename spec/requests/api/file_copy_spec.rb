require 'rails_helper'

RSpec.describe 'Api::Files#copy', type: :request do
  let(:user) { create(:user) }
  before { sign_in user }

  it 'copies a public file as an independent duplicate' do
    other = create(:user)
    source = create(:file_item, user: other, private: false)

    expect {
      post "/api/files/#{source.id}/copy", as: :json
    }.to change { user.file_items.count }.by(1)

    expect(response).to have_http_status(:created)

    copy = user.file_items.order(:created_at).last
    expect(copy.copied_from).to eq(source)
    # Independent blob (not the same underlying storage record) but same content.
    expect(copy.file.blob.id).not_to eq(source.file.blob.id)
    expect(copy.file.download).to eq(source.file.download)
  end

  it 'the copy survives deletion of the source (own blob)' do
    other = create(:user)
    source = create(:file_item, user: other, private: false)
    post "/api/files/#{source.id}/copy", as: :json
    copy = user.file_items.last

    source.destroy!

    expect(copy.reload.file.attached?).to be(true)
    expect(copy.file.download).to eq('hello world')
  end

  it 'cannot copy another user private file (404)' do
    other = create(:user)
    source = create(:file_item, user: other, private: true)

    expect {
      post "/api/files/#{source.id}/copy", as: :json
    }.not_to change(FileItem, :count)

    expect(response).to have_http_status(:not_found)
  end
end
