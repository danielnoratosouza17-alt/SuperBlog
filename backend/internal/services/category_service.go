package services

import (
	"context"

	"blog-api/internal/models"
	"blog-api/internal/repository"

	"github.com/google/uuid"
)

type CategoryService struct {
	categoryRepo *repository.CategoryRepository
}

func NewCategoryService(categoryRepo *repository.CategoryRepository) *CategoryService {
	return &CategoryService{categoryRepo: categoryRepo}
}

// List retrieves all categories
func (s *CategoryService) List(ctx context.Context) ([]*models.Category, error) {
	return s.categoryRepo.List(ctx)
}

// Get retrieves a category by slug
func (s *CategoryService) Get(ctx context.Context, slug string) (*models.Category, error) {
	return s.categoryRepo.GetBySlug(ctx, slug)
}

// Create creates a new category (admin only)
func (s *CategoryService) Create(ctx context.Context, name, description string, parentID *string) (*models.Category, error) {
	category := &models.Category{
		ID:          uuid.New().String(),
		Name:        name,
		Slug:        generateSlug(name),
		Description: description,
		ParentID:    parentID,
		PostCount:   0,
	}

	if err := s.categoryRepo.Create(ctx, category); err != nil {
		return nil, err
	}

	return category, nil
}
