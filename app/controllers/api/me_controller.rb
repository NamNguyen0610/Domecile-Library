module Api
  class MeController < BaseController

    def show
      render json: UserBlueprint.render(current_user), status: :ok
    end
  end
end
