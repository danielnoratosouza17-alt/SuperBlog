package seed

import (
	"context"
	"log"

	"blog-api/internal/models"
	"blog-api/internal/repository"

	"github.com/google/uuid"
)

type Seeder struct {
	categoryRepo *repository.CategoryRepository
}

func NewSeeder(categoryRepo *repository.CategoryRepository) *Seeder {
	return &Seeder{categoryRepo: categoryRepo}
}

// SeedCategories seeds initial categories if none exist
func (s *Seeder) SeedCategories(ctx context.Context) error {
	// Check if categories already exist
	existing, err := s.categoryRepo.List(ctx)
	if err == nil && len(existing) > 0 {
		log.Println("Categories already seeded, skipping...")
		return nil
	}

	categories := []struct {
		Name        string
		Slug        string
		Description string
	}{
		{
			Name:        "Technology",
			Slug:        "technology",
			Description: "Articles about software development, AI, cloud computing, and emerging technologies",
		},
		{
			Name:        "Lifestyle",
			Slug:        "lifestyle",
			Description: "Tips and stories about daily life, productivity, and personal growth",
		},
		{
			Name:        "Travel",
			Slug:        "travel",
			Description: "Travel guides, destination reviews, and adventure stories from around the world",
		},
		{
			Name:        "Food",
			Slug:        "food",
			Description: "Recipes, restaurant reviews, and culinary explorations",
		},
		{
			Name:        "Science",
			Slug:        "science",
			Description: "Breaking discoveries, research highlights, and scientific explanations",
		},
		{
			Name:        "Health",
			Slug:        "health",
			Description: "Wellness tips, fitness advice, and mental health awareness",
		},
	}

	for _, cat := range categories {
		category := &models.Category{
			ID:          uuid.New().String(),
			Name:        cat.Name,
			Slug:        cat.Slug,
			Description: cat.Description,
			PostCount:   0,
		}

		if err := s.categoryRepo.Create(ctx, category); err != nil {
			log.Printf("Failed to seed category %s: %v", cat.Name, err)
			continue
		}
		log.Printf("Seeded category: %s", cat.Name)
	}

	return nil
}
