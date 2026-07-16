module Api
  class LibraryController < BaseController
    CACHE_TTL = 5.minutes

    def index
      payload = Rails.cache.fetch(cache_key, expires_in: CACHE_TTL) do
        files, meta = paginate(public_scope)
        {
          files: FileItemBlueprint.render_as_hash(files, view: :with_owner),
          pagination: meta
        }
      end

      render json: payload
    end

    private

    def public_scope
      FileItem.where(private: false)
              .where.not(user_id: current_user.id)
              .includes(:user).with_attached_file
              .order(created_at: :desc)
    end

    def cache_key
      public_files = FileItem.where(private: false)
      page = params[:page].to_i
      page = 1 if page < 1
      [
        "api/library",
        current_user.id,
        page,
        public_files.maximum(:updated_at)&.to_i,
        public_files.count
      ]
    end
  end
end
