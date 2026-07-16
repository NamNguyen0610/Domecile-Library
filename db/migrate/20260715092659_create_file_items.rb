class CreateFileItems < ActiveRecord::Migration[8.1]
  def change
    create_table :file_items do |t|
      t.references :user, null: false, foreign_key: true
      t.string :name, null: false
      t.boolean :private, null: false, default: false
      t.references :copied_from, null: true, foreign_key: { to_table: :file_items }

      t.timestamps
    end

    add_index :file_items, [ :user_id, :created_at ]
    add_index :file_items, :private
  end
end
