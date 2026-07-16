Rails.application.routes.draw do
  # Devise auth as JSON endpoints under /auth (no registration UI).
  #   POST   /auth/login   -> sessions#create
  #   DELETE /auth/logout  -> sessions#destroy
  devise_for :users,
    path: "auth",
    path_names: { sign_in: "login", sign_out: "logout" },
    controllers: { sessions: "sessions" },
    skip: [ :registrations, :passwords ]

  # JSON API consumed by the React SPA.
  namespace :api do
    get "me", to: "me#show"
    get "library", to: "library#index"
    patch "account/password", to: "account#update_password"
    delete "account", to: "account#destroy"
    resources :files, only: [ :index, :show, :create, :update, :destroy ] do
      member do
        get :download
        get :preview
        post :copy
      end
    end
  end

  # Reveal health status on /up that returns 200 if the app boots with no exceptions.
  get "up" => "rails/health#show", as: :rails_health_check

  # Defines the root path route ("/")
  root "home#index"

  # SPA catch-all: any other GET (except API/engine/asset prefixes) renders the
  # React shell so client-side routes (e.g. /login, /library) work on refresh.
  get "*path", to: "home#index", constraints: ->(req) {
    !req.path.start_with?("/api", "/auth", "/rails", "/vite", "/up")
  }
end
