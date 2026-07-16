module Api
  class AccountController < BaseController
    
    def update_password
      if current_user.update_with_password(password_params)
        bypass_sign_in(current_user)
        head :no_content
      else
        render json: { errors: current_user.errors.full_messages },
               status: :unprocessable_entity
      end
    end

    def destroy
      user = current_user
      sign_out(user)
      user.destroy!
      head :no_content
    end

    private

    def password_params
      params.require(:user).permit(:current_password, :password, :password_confirmation)
    end
  end
end
