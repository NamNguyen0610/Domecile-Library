class ApplicationController < ActionController::Base
  allow_browser versions: :modern
  after_action :set_csrf_token_header

  private

  def set_csrf_token_header
    response.set_header("X-CSRF-Token", form_authenticity_token)
  end
end
