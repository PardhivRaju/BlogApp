# Backend (Express + TypeScript)

This backend provides:
- Email/password user registration and login
- JWT protected routes
- Full CRUD for blogs (create, read, update, delete)
- SQLite database for local development

## Setup

1. Copy env file:
   - `cp .env.example .env`
2. Install dependencies:
   - `npm install`
3. Run development server:
   - `npm run dev`

Server base URL: `http://localhost:3001`

## API Endpoints

### Auth
- `POST /api/auth/register`
  - body: `{ "name": "John", "email": "john@example.com", "password": "secret123" }`
- `POST /api/auth/login`
  - body: `{ "email": "john@example.com", "password": "secret123" }`

### Blogs
- `GET /api/blogs` - public list (pagination + search)
  - query: `page` (default `1`), `limit` (default `10`, max `100`), `q` (optional; matches title or content, case-insensitive in SQLite)
  - response includes `blogs` and `pagination`: `{ page, limit, total, totalPages }`
- `GET /api/blogs/:id` - public single blog
- `POST /api/blogs` - protected
  - body: `{ "title": "My first post", "content": "Long blog content..." }`
- `PUT /api/blogs/:id` - protected (owner only)
  - body: `{ "title": "Updated title", "content": "Updated content..." }` (either field is optional)
- `DELETE /api/blogs/:id` - protected (owner only)

For protected routes pass:
- `Authorization: Bearer <token>`
