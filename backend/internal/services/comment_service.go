package services

import (
	"context"
	"fmt"

	"blog-api/internal/models"
	"blog-api/internal/repository"

	"github.com/google/uuid"
)

type CommentService struct {
	commentRepo *repository.CommentRepository
}

func NewCommentService(commentRepo *repository.CommentRepository) *CommentService {
	return &CommentService{commentRepo: commentRepo}
}

// Create creates a new comment
func (s *CommentService) Create(ctx context.Context, req *models.CreateCommentRequest, authorID string) (*models.Comment, error) {
	comment := &models.Comment{
		ID:       uuid.New().String(),
		PostID:   req.PostID,
		AuthorID: authorID,
		Content:  req.Content,
		ParentID: req.ParentID,
		Status:   "approved", // Auto-approve for now
	}

	if err := s.commentRepo.Create(ctx, comment); err != nil {
		return nil, err
	}

	return comment, nil
}

// GetByPost retrieves comments for a post
func (s *CommentService) GetByPost(ctx context.Context, postID string, page, limit int) ([]*models.Comment, int64, error) {
	return s.commentRepo.GetByPostID(ctx, postID, page, limit)
}

// Update updates a comment
func (s *CommentService) Update(ctx context.Context, commentID string, content string, userID string) (*models.Comment, error) {
	// Get existing comment
	comment, err := s.commentRepo.GetByID(ctx, commentID)
	if err != nil {
		return nil, err
	}

	// Check ownership
	if comment.AuthorID != userID {
		return nil, fmt.Errorf("unauthorized")
	}

	updates := map[string]interface{}{
		"content": content,
	}

	if err := s.commentRepo.Update(ctx, commentID, updates); err != nil {
		return nil, err
	}

	return s.commentRepo.GetByID(ctx, commentID)
}

// Delete deletes a comment
func (s *CommentService) Delete(ctx context.Context, commentID string, userID string) error {
	// Get existing comment
	comment, err := s.commentRepo.GetByID(ctx, commentID)
	if err != nil {
		return err
	}

	// Check ownership
	if comment.AuthorID != userID {
		return fmt.Errorf("unauthorized")
	}

	return s.commentRepo.Delete(ctx, commentID)
}
