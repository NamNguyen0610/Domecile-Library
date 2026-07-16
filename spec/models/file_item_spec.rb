require 'rails_helper'

RSpec.describe FileItem, type: :model do
  let(:user) { create(:user) }

  def build_with(filename:, content_type:, size: 100)
    item = user.file_items.new(name: filename)
    item.file.attach(
      io: StringIO.new("x" * size),
      filename: filename,
      content_type: content_type
    )
    item
  end

  it 'is valid with an allowed file' do
    expect(build_with(filename: 'report.txt', content_type: 'text/plain')).to be_valid
  end

  it { is_expected.to belong_to(:user) }
  it { is_expected.to validate_presence_of(:name) }

  it 'is invalid without an attached file' do
    item = user.file_items.new(name: 'a.txt')
    expect(item).not_to be_valid
    expect(item.errors[:file]).to be_present
  end

  it 'rejects a disallowed extension' do
    expect(build_with(filename: 'malware.exe', content_type: 'application/octet-stream')).not_to be_valid
  end

  it 'rejects files larger than 15MB' do
    item = build_with(filename: 'big.txt', content_type: 'text/plain', size: 16.megabytes)
    expect(item).not_to be_valid
  end

  it 'exposes blob helpers' do
    item = build_with(filename: 'a.txt', content_type: 'text/plain', size: 11)
    item.save!
    expect(item.byte_size).to eq(11)
    expect(item.filename).to eq('a.txt')
  end

  describe '.visible_to' do
    it 'returns own files and other public files, not other private files' do
      other = create(:user)
      mine = create(:file_item, user: user)
      other_public = create(:file_item, user: other, private: false)
      other_private = create(:file_item, user: other, private: true)

      result = FileItem.visible_to(user)
      expect(result).to include(mine, other_public)
      expect(result).not_to include(other_private)
    end
  end
end
