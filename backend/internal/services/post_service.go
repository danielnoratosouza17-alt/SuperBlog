package services

import (
	"context"
	"fmt"
	"strings"
	"time"

	"blog-api/internal/models"
	"blog-api/internal/repository"

	"github.com/google/uuid"
)

type PostService struct {
	postRepo *repository.PostRepository
}

func NewPostService(postRepo *repository.PostRepository) *PostService {
	return &PostService{postRepo: postRepo}
}

// Create creates a new post
func (s *PostService) Create(ctx context.Context, req *models.CreatePostRequest, authorID string) (*models.Post, error) {
	// Generate slug from title
	slug := generateSlug(req.Title)

	// Calculate reading time (rough estimate: 200 words per minute)
	wordCount := len(strings.Fields(req.Content))
	readingTime := wordCount / 200
	if readingTime < 1 {
		readingTime = 1
	}

	// Generate excerpt if not provided
	excerpt := req.Excerpt
	if excerpt == "" {
		excerpt = generateExcerpt(req.Content, 150)
	}

	post := &models.Post{
		ID:              uuid.New().String(),
		Title:           req.Title,
		Slug:            slug,
		Content:         req.Content,
		Excerpt:         excerpt,
		Status:          req.Status,
		AuthorID:        authorID,
		CategoryID:      req.CategoryID,
		Tags:            req.Tags,
		FeaturedImage:   req.FeaturedImage,
		MetaTitle:       req.MetaTitle,
		MetaDescription: req.MetaDescription,
		Views:           0,
		ReadingTime:     readingTime,
	}

	// Set published_at if status is published
	if req.Status == "published" {
		now := time.Now()
		post.PublishedAt = &now
	}

	if err := s.postRepo.Create(ctx, post); err != nil {
		return nil, err
	}

	return post, nil
}

// Get retrieves a post by ID
func (s *PostService) Get(ctx context.Context, id string) (*models.Post, error) {
	post, err := s.postRepo.GetByID(ctx, id)
	if err != nil {
		return nil, err
	}

	// Increment views asynchronously
	go s.postRepo.IncrementViews(context.Background(), id)

	return post, nil
}

// List retrieves posts with filters
func (s *PostService) List(ctx context.Context, page, limit int, filters map[string]interface{}) ([]*models.Post, int64, error) {
	return s.postRepo.List(ctx, page, limit, filters)
}

// Update updates a post
func (s *PostService) Update(ctx context.Context, id string, req *models.UpdatePostRequest, userID string) (*models.Post, error) {
	// Get existing post
	post, err := s.postRepo.GetByID(ctx, id)
	if err != nil {
		return nil, err
	}

	// Check ownership
	if post.AuthorID != userID {
		return nil, fmt.Errorf("unauthorized")
	}

	// Build updates
	updates := make(map[string]interface{})

	if req.Title != nil {
		updates["title"] = *req.Title
		updates["slug"] = generateSlug(*req.Title)
	}
	if req.Content != nil {
		updates["content"] = *req.Content
		// Recalculate reading time
		wordCount := len(strings.Fields(*req.Content))
		readingTime := wordCount / 200
		if readingTime < 1 {
			readingTime = 1
		}
		updates["reading_time"] = readingTime
	}
	if req.Excerpt != nil {
		updates["excerpt"] = *req.Excerpt
	}
	if req.Status != nil {
		updates["status"] = *req.Status
		// Set published_at when publishing
		if *req.Status == "published" && post.Status != "published" {
			now := time.Now()
			updates["published_at"] = now
		}
	}
	if req.CategoryID != nil {
		updates["category_id"] = *req.CategoryID
	}
	if req.Tags != nil {
		updates["tags"] = req.Tags
	}
	if req.FeaturedImage != nil {
		updates["featured_image"] = *req.FeaturedImage
	}
	if req.MetaTitle != nil {
		updates["meta_title"] = *req.MetaTitle
	}
	if req.MetaDescription != nil {
		updates["meta_description"] = *req.MetaDescription
	}

	if err := s.postRepo.Update(ctx, id, updates); err != nil {
		return nil, err
	}

	// Return updated post
	return s.postRepo.GetByID(ctx, id)
}

// Delete deletes a post
func (s *PostService) Delete(ctx context.Context, id string, userID string) error {
	// Get existing post
	post, err := s.postRepo.GetByID(ctx, id)
	if err != nil {
		return err
	}

	// Check ownership
	if post.AuthorID != userID {
		return fmt.Errorf("unauthorized")
	}

	return s.postRepo.Delete(ctx, id)
}

// GetByCategory retrieves posts by category
func (s *PostService) GetByCategory(ctx context.Context, categorySlug string, page, limit int) ([]*models.Post, int64, error) {
	// Note: In a real implementation, you'd first get the category ID from the slug
	// Then filter by category_id
	filters := map[string]interface{}{
		"status": "published",
		"sort":   "published_at:desc",
	}
	return s.postRepo.List(ctx, page, limit, filters)
}

// GetByUser retrieves posts by user
func (s *PostService) GetByUser(ctx context.Context, userID string, page, limit int) ([]*models.Post, int64, error) {
	filters := map[string]interface{}{
		"author_id": userID,
		"sort":      "created_at:desc",
	}
	return s.postRepo.List(ctx, page, limit, filters)
}

func generateSlug(title string) string {
	slug := strings.ToLower(title)
	slug = strings.ReplaceAll(slug, " ", "-")
	// Add UUID suffix for uniqueness
	return fmt.Sprintf("%s-%s", slug, uuid.New().String()[:8])
}

func generateExcerpt(content string, length int) string {
	// Strip HTML tags (simplified)
	plain := strings.ReplaceAll(content, "<[^>]*>", "")
	if len(plain) <= length {
		return plain
	}
	return plain[:length] + "..."
}
