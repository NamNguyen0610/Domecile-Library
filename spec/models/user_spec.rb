require 'rails_helper'

RSpec.describe User, type: :model do
  subject { build(:user) }

  it 'is valid with valid attributes' do
    expect(subject).to be_valid
  end

  it { is_expected.to validate_presence_of(:email) }
  it { is_expected.to validate_uniqueness_of(:email).case_insensitive }

  it 'is invalid without a password' do
    expect(build(:user, password: nil)).not_to be_valid
  end

  it 'is invalid with a too-short password' do
    expect(build(:user, password: '123')).not_to be_valid
  end
end
