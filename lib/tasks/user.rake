namespace :user do
  desc "Create a user. Usage: bin/rails 'user:create[email@example.com,password]'"
  task :create, [ :email, :password ] => :environment do |_t, args|
    email = args[:email].to_s.strip
    password = args[:password].to_s

    if email.empty? || password.empty?
      abort "Usage: bin/rails 'user:create[email@example.com,password]'"
    end

    user = User.new(email: email, password: password)

    if user.save
      puts "Created user ##{user.id} <#{user.email}>"
    else
      abort "Could not create user: #{user.errors.full_messages.join(', ')}"
    end
  end
end
