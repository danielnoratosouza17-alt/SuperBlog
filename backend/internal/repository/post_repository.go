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

const postIndex = "posts"

type PostRepository struct {
	es *elasticsearch.Client
}

func NewPostRepository(es *elasticsearch.Client) *PostRepository {
	return &PostRepository{es: es}
}

// CreateIndex creates the posts index with mappings
func (r *PostRepository) CreateIndex(ctx context.Context) error {
	mapping := `{
		"mappings": {
			"properties": {
				"title": { "type": "text", "analyzer": "standard" },
				"slug": { "type": "keyword" },
				"content": { "type": "text", "analyzer": "standard" },
				"excerpt": { "type": "text" },
				"status": { "type": "keyword" },
				"author_id": { "type": "keyword" },
				"category_id": { "type": "keyword" },
				"tags": { "type": "keyword" },
				"published_at": { "type": "date" },
				"created_at": { "type": "date" },
				"updated_at": { "type": "date" },
				"views": { "type": "long" }
			}
		}
	}`

	res, err := r.es.Indices.Create(
		postIndex,
		r.es.Indices.Create.WithBody(strings.NewReader(mapping)),
		r.es.Indices.Create.WithContext(ctx),
	)
	if err != nil {
		return err
	}
	defer res.Body.Close()

	return nil
}

// Create creates a new post
func (r *PostRepository) Create(ctx context.Context, post *models.Post) error {
	post.CreatedAt = time.Now()
	post.UpdatedAt = time.Now()

	data, err := json.Marshal(post)
	if err != nil {
		return err
	}

	res, err := r.es.Index(
		postIndex,
		bytes.NewReader(data),
		r.es.Index.WithDocumentID(post.ID),
		r.es.Index.WithContext(ctx),
	)
	if err != nil {
		return err
	}
	defer res.Body.Close()

	return nil
}

// GetByID retrieves a post by ID
func (r *PostRepository) GetByID(ctx context.Context, id string) (*models.Post, error) {
	res, err := r.es.Get(postIndex, id, r.es.Get.WithContext(ctx))
	if err != nil {
		return nil, err
	}
	defer res.Body.Close()

	if res.IsError() {
		if res.StatusCode == 404 {
			return nil, fmt.Errorf("post not found")
		}
		return nil, fmt.Errorf("elasticsearch error: %s", res.String())
	}

	var result struct {
		Source models.Post `json:"_source"`
	}
	if err := json.NewDecoder(res.Body).Decode(&result); err != nil {
		return nil, err
	}

	result.Source.ID = id
	return &result.Source, nil
}

// List retrieves posts with pagination and filters
func (r *PostRepository) List(ctx context.Context, page, limit int, filters map[string]interface{}) ([]*models.Post, int64, error) {
	from := (page - 1) * limit

	// Build query
	query := map[string]interface{}{
		"bool": map[string]interface{}{
			"must": []map[string]interface{}{},
		},
	}

	// Apply filters
	mustQueries := query["bool"].(map[string]interface{})["must"].([]map[string]interface{})

	if status, ok := filters["status"].(string); ok && status != "" {
		mustQueries = append(mustQueries, map[string]interface{}{
			"term": map[string]interface{}{"status": status},
		})
	}

	if categoryID, ok := filters["category_id"].(string); ok && categoryID != "" {
		mustQueries = append(mustQueries, map[string]interface{}{
			"term": map[string]interface{}{"category_id": categoryID},
		})
	}

	if authorID, ok := filters["author_id"].(string); ok && authorID != "" {
		mustQueries = append(mustQueries, map[string]interface{}{
			"term": map[string]interface{}{"author_id": authorID},
		})
	}

	if search, ok := filters["search"].(string); ok && search != "" {
		mustQueries = append(mustQueries, map[string]interface{}{
			"multi_match": map[string]interface{}{
				"query":  search,
				"fields": []string{"title^2", "content", "excerpt"},
			},
		})
	}

	query["bool"].(map[string]interface{})["must"] = mustQueries

	// Sort
	sort := filters["sort"].(string)
	if sort == "" {
		sort = "created_at:desc"
	}

	field := "created_at"
	order := "desc"
	if sort != "" {
		if strings.HasPrefix(sort, "-") {
			field = strings.TrimPrefix(sort, "-")
			order = "desc"
		} else if parts := strings.Split(sort, ":"); len(parts) == 2 {
			field = parts[0]
			order = parts[1]
		} else {
			field = sort
			order = "asc"
		}
	}

	searchBody := map[string]interface{}{
		"query": query,
		"from":  from,
		"size":  limit,
		"sort": []map[string]interface{}{
			{field: order},
		},
	}

	data, err := json.Marshal(searchBody)
	if err != nil {
		return nil, 0, err
	}

	res, err := r.es.Search(
		r.es.Search.WithIndex(postIndex),
		r.es.Search.WithBody(bytes.NewReader(data)),
		r.es.Search.WithContext(ctx),
	)
	if err != nil {
		return nil, 0, err
	}
	defer res.Body.Close()

	if res.IsError() {
		var errRes map[string]interface{}
		json.NewDecoder(res.Body).Decode(&errRes)
		return nil, 0, fmt.Errorf("elasticsearch error: %v", errRes)
	}

	var result struct {
		Hits struct {
			Total struct {
				Value int64 `json:"value"`
			} `json:"total"`
			Hits []struct {
				ID     string      `json:"_id"`
				Source models.Post `json:"_source"`
			} `json:"hits"`
		} `json:"hits"`
	}

	if err := json.NewDecoder(res.Body).Decode(&result); err != nil {
		return nil, 0, err
	}

	posts := make([]*models.Post, 0, len(result.Hits.Hits))
	for _, hit := range result.Hits.Hits {
		post := hit.Source
		post.ID = hit.ID
		posts = append(posts, &post)
	}

	return posts, result.Hits.Total.Value, nil
}

// Update updates a post
func (r *PostRepository) Update(ctx context.Context, id string, updates map[string]interface{}) error {
	updates["updated_at"] = time.Now()

	doc := map[string]interface{}{
		"doc": updates,
	}

	data, err := json.Marshal(doc)
	if err != nil {
		return err
	}

	res, err := r.es.Update(
		postIndex,
		id,
		bytes.NewReader(data),
		r.es.Update.WithContext(ctx),
	)
	if err != nil {
		return err
	}
	defer res.Body.Close()

	return nil
}

// Delete deletes a post
func (r *PostRepository) Delete(ctx context.Context, id string) error {
	res, err := r.es.Delete(postIndex, id, r.es.Delete.WithContext(ctx))
	if err != nil {
		return err
	}
	defer res.Body.Close()

	return nil
}

// IncrementViews increments post view count
func (r *PostRepository) IncrementViews(ctx context.Context, id string) error {
	script := `{
		"script": {
			"source": "ctx._source.views += params.increment",
			"lang": "painless",
			"params": {
				"increment": 1
			}
		}
	}`

	res, err := r.es.Update(
		postIndex,
		id,
		strings.NewReader(script),
		r.es.Update.WithContext(ctx),
	)
	if err != nil {
		return err
	}
	defer res.Body.Close()

	return nil
}
