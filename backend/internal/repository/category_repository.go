package repository

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"strings"
	"time"

	"blog-api/internal/models"

	"github.com/elastic/go-elasticsearch/v8"
)

const categoryIndex = "categories"

type CategoryRepository struct {
	es *elasticsearch.Client
}

func NewCategoryRepository(es *elasticsearch.Client) *CategoryRepository {
	return &CategoryRepository{es: es}
}

// Create creates a new category
func (r *CategoryRepository) Create(ctx context.Context, category *models.Category) error {
	category.CreatedAt = time.Now()

	data, err := json.Marshal(category)
	if err != nil {
		return err
	}

	res, err := r.es.Index(
		categoryIndex,
		bytes.NewReader(data),
		r.es.Index.WithDocumentID(category.ID),
		r.es.Index.WithContext(ctx),
	)
	if err != nil {
		return err
	}
	defer res.Body.Close()

	return nil
}

// GetBySlug retrieves a category by slug
func (r *CategoryRepository) GetBySlug(ctx context.Context, slug string) (*models.Category, error) {
	query := map[string]interface{}{
		"query": map[string]interface{}{
			"term": map[string]interface{}{
				"slug": slug,
			},
		},
	}

	data, err := json.Marshal(query)
	if err != nil {
		return nil, err
	}

	res, err := r.es.Search(
		r.es.Search.WithIndex(categoryIndex),
		r.es.Search.WithBody(bytes.NewReader(data)),
		r.es.Search.WithSize(1),
		r.es.Search.WithContext(ctx),
	)
	if err != nil {
		return nil, err
	}
	defer res.Body.Close()

	var result struct {
		Hits struct {
			Hits []struct {
				ID     string         `json:"_id"`
				Source models.Category `json:"_source"`
			} `json:"hits"`
		} `json:"hits"`
	}

	if err := json.NewDecoder(res.Body).Decode(&result); err != nil {
		return nil, err
	}

	if len(result.Hits.Hits) == 0 {
		return nil, fmt.Errorf("category not found")
	}

	category := result.Hits.Hits[0].Source
	category.ID = result.Hits.Hits[0].ID
	return &category, nil
}

// List retrieves all categories
func (r *CategoryRepository) List(ctx context.Context) ([]*models.Category, error) {
	query := map[string]interface{}{
		"query": map[string]interface{}{
			"match_all": map[string]interface{}{},
		},
		"sort": []map[string]interface{}{
			{"name.keyword": "asc"},
		},
	}

	data, err := json.Marshal(query)
	if err != nil {
		return nil, err
	}

	res, err := r.es.Search(
		r.es.Search.WithIndex(categoryIndex),
		r.es.Search.WithBody(bytes.NewReader(data)),
		r.es.Search.WithContext(ctx),
	)
	if err != nil {
		return nil, err
	}
	defer res.Body.Close()

	if res.IsError() {
		var errRes map[string]interface{}
		json.NewDecoder(res.Body).Decode(&errRes)
		return nil, fmt.Errorf("elasticsearch error: %v", errRes)
	}

	var result struct {
		Hits struct {
			Hits []struct {
				ID     string          `json:"_id"`
				Source models.Category `json:"_source"`
			} `json:"hits"`
		} `json:"hits"`
	}

	if err := json.NewDecoder(res.Body).Decode(&result); err != nil {
		return nil, err
	}

	categories := make([]*models.Category, 0, len(result.Hits.Hits))
	for _, hit := range result.Hits.Hits {
		category := hit.Source
		category.ID = hit.ID
		categories = append(categories, &category)
	}

	return categories, nil
}

// UpdatePostCount updates the post count for a category
func (r *CategoryRepository) UpdatePostCount(ctx context.Context, categoryID string, delta int) error {
	script := fmt.Sprintf(`{
		"script": {
			"source": "ctx._source.post_count += params.delta",
			"lang": "painless",
			"params": {
				"delta": %d
			}
		}
	}`, delta)

	res, err := r.es.Update(
		categoryIndex,
		categoryID,
		strings.NewReader(script),
		r.es.Update.WithContext(ctx),
	)
	if err != nil {
		return err
	}
	defer res.Body.Close()

	return nil
}
