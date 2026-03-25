# Blog API Architecture Documentation

## Overview

This document describes the RESTful API architecture for a Blog system following industry best practices.

## Base URL Structure

```
https://api.example.com/api/v1/
```

## Core Resources

| Resource | Endpoint | Description |
|----------|----------|-------------|
| Posts | `/posts` | Blog posts (CRUD) |
| Comments | `/comments` | Comments on posts |
| Categories | `/categories` | Post categorization |
| Users | `/users` | User management |
| Auth | `/auth` | Authentication |

---

## Best Practices for Data Retrieval

### 1. Pagination

All list endpoints support cursor-based or offset pagination:

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 10, max: 100)
- `cursor` (string): For cursor-based pagination (optional)

**Response Structure:**
```json
{
  "data": [...],
  "meta": {
    "current_page": 1,
    "per_page": 10,
    "total": 150,
    "total_pages": 15,
    "has_next_page": true,
    "has_previous_page": false
  },
  "links": {
    "self": "/api/v1/posts?page=1",
    "next": "/api/v1/posts?page=2",
    "prev": null,
    "first": "/api/v1/posts?page=1",
    "last": "/api/v1/posts?page=15"
  }
}
```

### 2. Sorting

Use the `sort` parameter with field names:
- `sort=created_at` - Ascending
- `sort=-created_at` - Descending (newest first)
- `sort=-views,title` - Multiple fields

### 3. Filtering

**Common Filters:**
- `status=published` - Filter by status
- `category=technology` - Filter by category
- `author=user-id` - Filter by author
- `tags=api,rest` - Filter by tags (AND logic)
- `created_after=2024-01-01` - Date range
- `created_before=2024-12-31`

### 4. Field Selection

Use `fields` to limit response payload:
```
GET /api/v1/posts?fields=id,title,slug,excerpt,created_at
```

### 5. Search

Full-text search across posts:
```
GET /api/v1/posts?search=rest api tutorial
```

### 6. Embedding Related Data

Use `include` to fetch related resources:
```
GET /api/v1/posts?include=author,category,tags
```

---

## Response Formats

### Success Response (200 OK)

```json
{
  "data": {
    "id": "uuid",
    "type": "post",
    "attributes": {
      "title": "Post Title",
      "slug": "post-title",
      "content": "...",
      "excerpt": "...",
      "status": "published",
      "published_at": "2024-01-15T10:00:00Z",
      "created_at": "2024-01-15T09:00:00Z",
      "updated_at": "2024-01-15T10:00:00Z",
      "views": 150,
      "reading_time": 5
    },
    "relationships": {
      "author": {
        "data": { "id": "user-uuid", "type": "user" }
      },
      "category": {
        "data": { "id": "cat-uuid", "type": "category" }
      },
      "comments": {
        "meta": { "count": 25 }
      }
    }
  },
  "included": [
    {
      "id": "user-uuid",
      "type": "user",
      "attributes": { "name": "John Doe", "avatar": "..." }
    }
  ]
}
```

### List Response

```json
{
  "data": [...],
  "meta": {
    "current_page": 1,
    "per_page": 10,
    "total": 150
  }
}
```

### Error Response

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request validation failed",
    "details": [
      { "field": "title", "message": "Title is required" },
      { "field": "content", "message": "Content must be at least 100 characters" }
    ]
  }
}
```

---

## HTTP Status Codes

| Code | Meaning | Usage |
|------|---------|-------|
| 200 | OK | Successful GET, PATCH |
| 201 | Created | Successful POST |
| 204 | No Content | Successful DELETE |
| 400 | Bad Request | Validation errors |
| 401 | Unauthorized | Missing/invalid token |
| 403 | Forbidden | No permission |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate data |
| 422 | Unprocessable | Business logic error |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Server Error | Internal error |

---

## Authentication

### JWT Token Flow

1. **Login**: `POST /auth/login` → Returns `access_token` + `refresh_token`
2. **Access**: Include `Authorization: Bearer {access_token}` header
3. **Refresh**: `POST /auth/refresh` with `refresh_token`
4. **Logout**: `POST /auth/logout`

### Token Structure

- **Access Token**: Short-lived (15-30 min)
- **Refresh Token**: Long-lived (7-30 days)

---

## Rate Limiting

Headers included in responses:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640995200
```

---

## Caching Strategy

### Cache Headers

```
Cache-Control: public, max-age=300
ETag: "abc123"
Last-Modified: Wed, 15 Jan 2024 10:00:00 GMT
```

### Cache Invalidation

- Published posts: Cache for 5 minutes
- Static data (categories): Cache for 1 hour
- User-specific data: No cache or short cache

---

## API Endpoints Reference

### Posts

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/posts` | No | List all published posts |
| GET | `/posts/:id` | No | Get single post |
| POST | `/posts` | Yes | Create new post |
| PATCH | `/posts/:id` | Yes | Update post |
| DELETE | `/posts/:id` | Yes | Delete post |
| GET | `/posts/:id/comments` | No | Get post comments |

### Comments

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/comments` | Yes | Create comment |
| PATCH | `/comments/:id` | Yes | Update own comment |
| DELETE | `/comments/:id` | Yes | Delete own comment |

### Categories

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/categories` | No | List categories |
| GET | `/categories/:slug` | No | Get category |
| GET | `/categories/:slug/posts` | No | Get posts by category |

### Users

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/users/me` | Yes | Current user profile |
| PATCH | `/users/me` | Yes | Update profile |
| GET | `/users/:id/posts` | No | Get user's posts |

---

## Data Models

### Post

```typescript
interface Post {
  id: string;           // UUID
  title: string;          // Max 200 chars
  slug: string;           // URL-friendly, unique
  content: string;        // HTML/Markdown
  excerpt: string;        // Max 500 chars
  status: 'draft' | 'published' | 'archived';
  author_id: string;      // User reference
  category_id: string;    // Category reference
  tags: string[];         // Array of tag names
  featured_image?: string;
  meta_title?: string;    // SEO title
  meta_description?: string;
  published_at?: Date;
  created_at: Date;
  updated_at: Date;
  views: number;
  reading_time: number;   // Minutes
}
```

### Comment

```typescript
interface Comment {
  id: string;
  post_id: string;
  author_id: string;
  content: string;
  parent_id?: string;     // For nested replies
  status: 'pending' | 'approved' | 'rejected';
  created_at: Date;
  updated_at: Date;
}
```

### Category

```typescript
interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  parent_id?: string;     // For subcategories
  post_count: number;
  created_at: Date;
}
```

---

## Performance Optimization

### 1. Database Indexing

```sql
-- Essential indexes
CREATE INDEX idx_posts_status ON posts(status);
CREATE INDEX idx_posts_published_at ON posts(published_at DESC);
CREATE INDEX idx_posts_author ON posts(author_id);
CREATE INDEX idx_posts_category ON posts(category_id);
CREATE INDEX idx_comments_post ON comments(post_id);
CREATE INDEX idx_comments_parent ON comments(parent_id);
```

### 2. Query Optimization

- Use eager loading for relationships
- Implement query result caching
- Use database views for complex aggregations
- Consider read replicas for GET requests

### 3. Response Optimization

- Compress responses (gzip/brotli)
- Use field selection to reduce payload
- Implement cursor pagination for large datasets

---

## Security Considerations

1. **Input Validation**: Sanitize all user inputs
2. **SQL Injection**: Use parameterized queries/ORM
3. **XSS Protection**: Escape HTML in content
4. **CSRF Protection**: For cookie-based auth
5. **Rate Limiting**: Prevent abuse
6. **Content Security**: Validate file uploads
7. **HTTPS Only**: Enforce TLS

---

## Versioning Strategy

- URL-based versioning: `/api/v1/`, `/api/v2/`
- Maintain backward compatibility
- Deprecate old versions with notice
- Support at least 2 versions simultaneously
