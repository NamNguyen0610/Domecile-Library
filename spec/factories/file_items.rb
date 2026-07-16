FactoryBot.define do
  factory :file_item do
    association :user
    name { "sample.txt" }
    private { false }

    after(:build) do |file_item|
      file_item.file.attach(
        io: StringIO.new("hello world"),
        filename: "sample.txt",
        content_type: "text/plain"
      )
    end
  end
end
