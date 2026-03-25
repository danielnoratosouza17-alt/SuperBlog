package models

import (
	"time"
)

// Post represents a blog post
type Post struct {
	ID              string     `json:"id"`
	Title           string     `json:"title"`
	Slug            string     `json:"slug"`
	Content         string     `json:"content"`
	Excerpt         string     `json:"excerpt"`
	Status          string     `json:"status"` // draft, published, archived
	AuthorID        string     `json:"author_id"`
	CategoryID      string     `json:"category_id"`
	Tags            []string   `json:"tags"`
	FeaturedImage   string     `json:"featured_image,omitempty"`
	MetaTitle       string     `json:"meta_title,omitempty"`
	MetaDescription string     `json:"meta_description,omitempty"`
	PublishedAt     *time.Time `json:"published_at,omitempty"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
	Views           int64      `json:"views"`
	ReadingTime     int        `json:"reading_time"`
}

// User represents a blog user
type User struct {
	ID        string    `json:"id"`
	Name      string    `json:"name"`
	Email     string    `json:"email"`
	Password  string    `json:"-"` // Never expose in JSON
	Bio       string    `json:"bio,omitempty"`
	Avatar    string    `json:"avatar,omitempty"`
	Role      string    `json:"role"` // admin, author, reader
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

// Comment represents a post comment
type Comment struct {
	ID        string     `json:"id"`
	PostID    string     `json:"post_id"`
	AuthorID  string     `json:"author_id"`
	Content   string     `json:"content"`
	ParentID  *string    `json:"parent_id,omitempty"`
	Status    string     `json:"status"` // pending, approved, rejected
	CreatedAt time.Time  `json:"created_at"`
	UpdatedAt time.Time  `json:"updated_at"`
}

// Category represents a post category
type Category struct {
	ID          string    `json:"id"`
	Name        string    `json:"name"`
	Slug        string    `json:"slug"`
	Description string    `json:"description,omitempty"`
	ParentID    *string   `json:"parent_id,omitempty"`
	PostCount   int64     `json:"post_count"`
	CreatedAt   time.Time `json:"created_at"`
}

// Auth tokens
type TokenResponse struct {
	AccessToken  string `json:"access_token"`
	RefreshToken string `json:"refresh_token"`
	TokenType    string `json:"token_type"`
	ExpiresIn    int64  `json:"expires_in"`
}

// Pagination response
type PaginationMeta struct {
	CurrentPage      int   `json:"current_page"`
	PerPage          int   `json:"per_page"`
	Total            int64 `json:"total"`
	TotalPages       int   `json:"total_pages"`
	HasNextPage      bool  `json:"has_next_page"`
	HasPreviousPage  bool  `json:"has_previous_page"`
}

type ListResponse struct {
	Data interface{}    `json:"data"`
	Meta PaginationMeta `json:"meta"`
}

// Request/Response DTOs
type CreatePostRequest struct {
	Title           string   `json:"title" binding:"required,max=200"`
	Content         string   `json:"content" binding:"required,min=100"`
	Excerpt         string   `json:"excerpt" binding:"max=500"`
	Status          string   `json:"status" binding:"oneof=draft published archived"`
	CategoryID      string   `json:"category_id" binding:"required"`
	Tags            []string `json:"tags"`
	FeaturedImage   string   `json:"featured_image"`
	MetaTitle       string   `json:"meta_title"`
	MetaDescription string   `json:"meta_description"`
}

type UpdatePostRequest struct {
	Title           *string   `json:"title,omitempty"`
	Content         *string   `json:"content,omitempty"`
	Excerpt         *string   `json:"excerpt,omitempty"`
	Status          *string   `json:"status,omitempty"`
	CategoryID      *string   `json:"category_id,omitempty"`
	Tags            []string  `json:"tags,omitempty"`
	FeaturedImage   *string   `json:"featured_image,omitempty"`
	MetaTitle       *string   `json:"meta_title,omitempty"`
	MetaDescription *string   `json:"meta_description,omitempty"`
}

type RegisterRequest struct {
	Name     string `json:"name" binding:"required,min=2,max=100"`
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required,min=8"`
}

type LoginRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required"`
}

type CreateCommentRequest struct {
	PostID   string  `json:"post_id" binding:"required"`
	Content  string  `json:"content" binding:"required,min=5,max=5000"`
	ParentID *string `json:"parent_id,omitempty"`
}
