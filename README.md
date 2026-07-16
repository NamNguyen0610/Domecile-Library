# Domecile Library

Thư viện file cộng tác: đăng nhập, upload file để lưu trữ & chia sẻ. File public hiển
thị cho mọi người và có thể copy về library của mình; file private chỉ chủ sở hữu thấy.

## Tech stack

| Layer | Công nghệ |
|---|---|
| Backend | Ruby on Rails 8 (monolith), PostgreSQL |
| Auth | Devise (session-cookie) |
| File | Active Storage |
| API JSON | Blueprinter |
| Frontend | React 18 + Vite (pnpm), React Router, React Query, Tailwind CSS v4 |
| Jobs / Cache | Sidekiq + Redis (cache store, rack-attack rate-limit) |
| Test | RSpec, FactoryBot, Faker, shoulda-matchers, SimpleCov |
| Infra | Docker Compose (web / db / redis / sidekiq) |

## Cách chạy

### 1) Bằng Docker (khuyến nghị — clone là chạy, không cần key)

```bash
git clone <repo> && cd Domecile-Library

docker compose build
docker compose up                     # web tự chạy db:prepare khi boot

# Tạo user đầu tiên (không có màn hình đăng ký):
docker compose run --rm web bin/rails "user:create[user@example.com,password]"
```

Mở <http://localhost:3000> và đăng nhập bằng user vừa tạo.

Cổng host: web `3000`, Vite HMR `3036`, Postgres `5433`, Redis `6380`.
Cấu hình kết nối DB/Redis đã khai báo sẵn trong `docker-compose.yml` (non-secret) —
**không cần `config/master.key`** ở development.

### 2) Chạy thường (không Docker)

Cần: Ruby 3.4.9, Node 20, pnpm 9, PostgreSQL, Redis chạy sẵn.

```bash
bundle install
pnpm install
bin/rails db:prepare
bin/dev                               # Rails (:3000) + Vite dev server song song
bin/rails "user:create[user@example.com,password]"
```

Mặc định kết nối `localhost:5432` / `redis://localhost:6379`. Nếu khác, override bằng
biến môi trường: `DATABASE_HOST`, `DATABASE_USERNAME`, `DATABASE_PASSWORD`, `REDIS_URL`.

**Chạy test:** `bundle exec rspec` (hoặc `docker compose exec web bundle exec rspec`).

## Cấu trúc chính

```
app/
  controllers/api/    # files, library, account, me, base (JSON API)
  controllers/        # sessions (Devise), home (SPA shell)
  models/             # user, file_item (+ validate upload, scope visible_to)
  blueprints/         # blueprinter serializers (JSON)
  javascript/         # React SPA (Vite)
    entrypoints/      # application.jsx (Vite entry)
    pages/            # LoginPage, DashboardPage, BrowsePage, AccountPage
    components/       # UploadPanel, FileList, FilePreviewModal, AppHeader…
    hooks/ api/ auth/ lib/
    styles/           # application.css (@import "tailwindcss")
config/
  routes.rb           # Devise /auth/* + namespace :api + SPA catch-all
  database.yml        # kết nối qua ENV (fallback localhost)
  vite.json           # Vite proxy qua cổng 3000
  initializers/       # sidekiq, rack_attack
lib/tasks/user.rake   # rake user:create
spec/                 # RSpec (models + requests)
Dockerfile.dev  docker-compose.yml
```
