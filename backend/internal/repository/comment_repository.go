package repository

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"time"

	"blog-api/internal/models"

	"github.com/elastic/go-elasticsearch/v8"
)

const commentIndex = "comments"

type CommentRepository struct {
	es *elasticsearch.Client
}

func NewCommentRepository(es *elasticsearch.Client) *CommentRepository {
	return &CommentRepository{es: es}
}

// Create creates a new comment
func (r *CommentRepository) Create(ctx context.Context, comment *models.Comment) error {
	comment.CreatedAt = time.Now()
	comment.UpdatedAt = time.Now()

	data, err := json.Marshal(comment)
	if err != nil {
		return err
	}

	res, err := r.es.Index(
		commentIndex,
		bytes.NewReader(data),
		r.es.Index.WithDocumentID(comment.ID),
		r.es.Index.WithContext(ctx),
	)
	if err != nil {
		return err
	}
	defer res.Body.Close()

	return nil
}

// GetByPostID retrieves comments for a post
func (r *CommentRepository) GetByPostID(ctx context.Context, postID string, page, limit int) ([]*models.Comment, int64, error) {
	from := (page - 1) * limit

	query := map[string]interface{}{
		"bool": map[string]interface{}{
			"must": []map[string]interface{}{
				{
					"term": map[string]interface{}{"post_id": postID},
				},
				{
					"term": map[string]interface{}{"status": "approved"},
				},
			},
		},
	}

	searchBody := map[string]interface{}{
		"query": query,
		"from":  from,
		"size":  limit,
		"sort":  []string{"created_at:desc"},
	}

	data, err := json.Marshal(searchBody)
	if err != nil {
		return nil, 0, err
	}

	res, err := r.es.Search(
		r.es.Search.WithIndex(commentIndex),
		r.es.Search.WithBody(bytes.NewReader(data)),
		r.es.Search.WithContext(ctx),
	)
	if err != nil {
		return nil, 0, err
	}
	defer res.Body.Close()

	var result struct {
		Hits struct {
			Total struct {
				Value int64 `json:"value"`
			} `json:"total"`
			Hits []struct {
				ID     string         `json:"_id"`
				Source models.Comment `json:"_source"`
			} `json:"hits"`
		} `json:"hits"`
	}

	if err := json.NewDecoder(res.Body).Decode(&result); err != nil {
		return nil, 0, err
	}

	comments := make([]*models.Comment, 0, len(result.Hits.Hits))
	for _, hit := range result.Hits.Hits {
		comment := hit.Source
		comment.ID = hit.ID
		comments = append(comments, &comment)
	}

	return comments, result.Hits.Total.Value, nil
}

// GetByID retrieves a comment by ID
func (r *CommentRepository) GetByID(ctx context.Context, id string) (*models.Comment, error) {
	res, err := r.es.Get(commentIndex, id, r.es.Get.WithContext(ctx))
	if err != nil {
		return nil, err
	}
	defer res.Body.Close()

	if res.IsError() {
		if res.StatusCode == 404 {
			return nil, fmt.Errorf("comment not found")
		}
		return nil, fmt.Errorf("elasticsearch error: %s", res.String())
	}

	var result struct {
		Source models.Comment `json:"_source"`
	}
	if err := json.NewDecoder(res.Body).Decode(&result); err != nil {
		return nil, err
	}

	result.Source.ID = id
	return &result.Source, nil
}

// Update updates a comment
func (r *CommentRepository) Update(ctx context.Context, id string, updates map[string]interface{}) error {
	updates["updated_at"] = time.Now()

	doc := map[string]interface{}{
		"doc": updates,
	}

	data, err := json.Marshal(doc)
	if err != nil {
		return err
	}

	res, err := r.es.Update(
		commentIndex,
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

// Delete deletes a comment
func (r *CommentRepository) Delete(ctx context.Context, id string) error {
	res, err := r.es.Delete(commentIndex, id, r.es.Delete.WithContext(ctx))
	if err != nil {
		return err
	}
	defer res.Body.Close()

	return nil
}
