module Api
  class FilesController < BaseController

    def index
      scope = current_user.file_items.with_attached_file.order(created_at: :desc)
      files, meta = paginate(scope)
      render json: {
        files: FileItemBlueprint.render_as_hash(files),
        pagination: meta
      }
    end


    def create
      entries = upload_entries

      if entries.empty?
        return render json: { error: "No files selected" }, status: :unprocessable_entity
      end

      if entries.size > FileItem::MAX_FILES_PER_BATCH
        return render json: {
          error: "You can upload at most #{FileItem::MAX_FILES_PER_BATCH} files at a time"
        }, status: :unprocessable_entity
      end

      items = entries.map do |entry|
        upload = entry[:file]
        current_user.file_items.new(
          name: entry[:name].to_s.strip.presence || upload&.original_filename,
          private: ActiveModel::Type::Boolean.new.cast(entry[:private]),
          file: upload
        )
      end

      if items.all?(&:valid?)
        items.each(&:save!)
        render json: FileItemBlueprint.render(items), status: :created
      else
        errors = items.select { |i| i.errors.any? }.map do |item|
          { file: item.name, messages: item.errors.full_messages }
        end
        render json: { errors: errors }, status: :unprocessable_entity
      end
    end

    # GET /api/files/:id — details of a file the user is allowed to see.
    def show
      item = FileItem.visible_to(current_user).find(params[:id])
      render json: FileItemBlueprint.render(item, view: :with_owner)
    end


    def preview
      item = FileItem.visible_to(current_user).find(params[:id])

      case item.preview_kind
      when "text"
        raw = item.file.download
        truncated = raw.bytesize > FileItem::PREVIEW_MAX_BYTES
        content = raw.byteslice(0, FileItem::PREVIEW_MAX_BYTES).to_s.force_encoding("UTF-8").scrub
        render json: { kind: "text", content: content, truncated: truncated }
      when "pdf"
        redirect_to rails_blob_path(item.file, disposition: "inline"), allow_other_host: false
      else
        render json: { error: "Preview is not available for this file type" },
               status: :unsupported_media_type
      end
    end

    def update
      item = current_user.file_items.find(params[:id])

      if item.update(file_item_params)
        render json: FileItemBlueprint.render(item), status: :ok
      else
        render json: { errors: item.errors.full_messages }, status: :unprocessable_entity
      end
    end

    def destroy
      item = current_user.file_items.find(params[:id])
      item.destroy!
      head :no_content
    end

    def download
      item = FileItem.visible_to(current_user).find(params[:id])
      redirect_to rails_blob_path(item.file, disposition: "attachment"), allow_other_host: false
    end

    def copy
      source = FileItem.visible_to(current_user).find(params[:id])

      new_item = current_user.file_items.new(
        name: source.name,
        copied_from: source,
        private: false
      )


      source.file.blob.open do |tempfile|
        new_item.file.attach(
          io: tempfile,
          filename: source.file.filename.to_s,
          content_type: source.file.content_type
        )
        new_item.save!
      end

      render json: FileItemBlueprint.render(new_item), status: :created
    end

    private

    def upload_entries
      raw = params[:items]
      list =
        case raw
        when ActionController::Parameters then raw.values
        when Array then raw
        else []
        end

      list.filter_map do |entry|
        next unless entry.is_a?(ActionController::Parameters)

        permitted = entry.permit(:file, :name, :private)
        permitted if permitted[:file].present?
      end
    end

    def file_item_params
      params.require(:file_item).permit(:private, :name)
    end
  end
end
