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

const userIndex = "users"

type UserRepository struct {
	es *elasticsearch.Client
}

// userDocument is the internal struct used for Elasticsearch storage.
// It includes the password field (unlike models.User which hides it via json:"-").
type userDocument struct {
	ID        string    `json:"id"`
	Name      string    `json:"name"`
	Email     string    `json:"email"`
	Password  string    `json:"password"`
	Bio       string    `json:"bio,omitempty"`
	Avatar    string    `json:"avatar,omitempty"`
	Role      string    `json:"role"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

func docToUser(doc userDocument) *models.User {
	return &models.User{
		ID:        doc.ID,
		Name:      doc.Name,
		Email:     doc.Email,
		Password:  doc.Password,
		Bio:       doc.Bio,
		Avatar:    doc.Avatar,
		Role:      doc.Role,
		CreatedAt: doc.CreatedAt,
		UpdatedAt: doc.UpdatedAt,
	}
}

func userToDoc(user *models.User) userDocument {
	return userDocument{
		ID:        user.ID,
		Name:      user.Name,
		Email:     user.Email,
		Password:  user.Password,
		Bio:       user.Bio,
		Avatar:    user.Avatar,
		Role:      user.Role,
		CreatedAt: user.CreatedAt,
		UpdatedAt: user.UpdatedAt,
	}
}

func NewUserRepository(es *elasticsearch.Client) *UserRepository {
	return &UserRepository{es: es}
}

// CreateIndex creates the users index with mappings
func (r *UserRepository) CreateIndex(ctx context.Context) error {
	mapping := `{
		"mappings": {
			"properties": {
				"name": { "type": "text" },
				"email": { "type": "keyword" },
				"password": { "type": "keyword", "index": false },
				"bio": { "type": "text" },
				"avatar": { "type": "keyword" },
				"role": { "type": "keyword" },
				"created_at": { "type": "date" },
				"updated_at": { "type": "date" }
			}
		}
	}`

	res, err := r.es.Indices.Create(
		userIndex,
		r.es.Indices.Create.WithBody(strings.NewReader(mapping)),
		r.es.Indices.Create.WithContext(ctx),
	)
	if err != nil {
		return err
	}
	defer res.Body.Close()

	return nil
}

// Create creates a new user
func (r *UserRepository) Create(ctx context.Context, user *models.User) error {
	user.CreatedAt = time.Now()
	user.UpdatedAt = time.Now()

	doc := userToDoc(user)
	data, err := json.Marshal(doc)
	if err != nil {
		return err
	}

	res, err := r.es.Index(
		userIndex,
		bytes.NewReader(data),
		r.es.Index.WithDocumentID(user.ID),
		r.es.Index.WithContext(ctx),
	)
	if err != nil {
		return err
	}
	defer res.Body.Close()

	return nil
}

// GetByID retrieves a user by ID
func (r *UserRepository) GetByID(ctx context.Context, id string) (*models.User, error) {
	res, err := r.es.Get(userIndex, id, r.es.Get.WithContext(ctx))
	if err != nil {
		return nil, err
	}
	defer res.Body.Close()

	if res.IsError() {
		if res.StatusCode == 404 {
			return nil, fmt.Errorf("user not found")
		}
		return nil, fmt.Errorf("elasticsearch error: %s", res.String())
	}

	var result struct {
		Source userDocument `json:"_source"`
	}
	if err := json.NewDecoder(res.Body).Decode(&result); err != nil {
		return nil, err
	}

	result.Source.ID = id
	return docToUser(result.Source), nil
}

// GetByEmail retrieves a user by email
func (r *UserRepository) GetByEmail(ctx context.Context, email string) (*models.User, error) {
	query := map[string]interface{}{
		"query": map[string]interface{}{
			"term": map[string]interface{}{
				"email": email,
			},
		},
	}

	data, err := json.Marshal(query)
	if err != nil {
		return nil, err
	}

	res, err := r.es.Search(
		r.es.Search.WithIndex(userIndex),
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
				ID     string       `json:"_id"`
				Source userDocument `json:"_source"`
			} `json:"hits"`
		} `json:"hits"`
	}

	if err := json.NewDecoder(res.Body).Decode(&result); err != nil {
		return nil, err
	}

	if len(result.Hits.Hits) == 0 {
		return nil, fmt.Errorf("user not found")
	}

	doc := result.Hits.Hits[0].Source
	doc.ID = result.Hits.Hits[0].ID
	return docToUser(doc), nil
}

// Update updates a user
func (r *UserRepository) Update(ctx context.Context, id string, updates map[string]interface{}) error {
	updates["updated_at"] = time.Now()

	doc := map[string]interface{}{
		"doc": updates,
	}

	data, err := json.Marshal(doc)
	if err != nil {
		return err
	}

	res, err := r.es.Update(
		userIndex,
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

// EmailExists checks if email already exists
func (r *UserRepository) EmailExists(ctx context.Context, email string) (bool, error) {
	query := map[string]interface{}{
		"query": map[string]interface{}{
			"term": map[string]interface{}{
				"email": email,
			},
		},
	}

	data, err := json.Marshal(query)
	if err != nil {
		return false, err
	}

	res, err := r.es.Count(
		r.es.Count.WithIndex(userIndex),
		r.es.Count.WithBody(bytes.NewReader(data)),
		r.es.Count.WithContext(ctx),
	)
	if err != nil {
		return false, err
	}
	defer res.Body.Close()

	var result struct {
		Count int `json:"count"`
	}
	if err := json.NewDecoder(res.Body).Decode(&result); err != nil {
		return false, err
	}

	return result.Count > 0, nil
}
