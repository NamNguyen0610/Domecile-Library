module Api
  class BaseController < ApplicationController
    include Pagy::Method

    PER_PAGE = 20

    before_action :authenticate_user!

    respond_to :json

    rescue_from ActiveRecord::RecordNotFound do
      render json: { error: "Not found" }, status: :not_found
    end

    rescue_from Pagy::RangeError do
      render json: { error: "Invalid page" }, status: :unprocessable_entity
    end

    private

    def paginate(scope)
      pagy, records = pagy(:offset, scope, limit: PER_PAGE)
      meta = {
        page: pagy.page,
        items: pagy.limit,
        count: pagy.count,
        pages: pagy.pages
      }
      [ records, meta ]
    end
  end
end
