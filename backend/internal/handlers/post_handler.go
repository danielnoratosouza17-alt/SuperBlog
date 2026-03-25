package handlers

import (
	"net/http"
	"strconv"

	"blog-api/internal/models"
	"blog-api/internal/services"

	"github.com/gin-gonic/gin"
)

type PostHandler struct {
	postService *services.PostService
}

func NewPostHandler(postService *services.PostService) *PostHandler {
	return &PostHandler{postService: postService}
}

// List handles GET /posts
func (h *PostHandler) List(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))

	filters := map[string]interface{}{
		"status":   c.Query("status"),
		"category_id": c.Query("category"),
		"author_id":   c.Query("author"),
		"search":   c.Query("search"),
		"sort":     c.DefaultQuery("sort", "published_at:desc"),
	}

	// Default to published for public endpoint
	if filters["status"] == "" {
		filters["status"] = "published"
	}

	posts, total, err := h.postService.List(c.Request.Context(), page, limit, filters)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	totalPages := int(total) / limit
	if int(total)%limit > 0 {
		totalPages++
	}

	c.JSON(http.StatusOK, models.ListResponse{
		Data: posts,
		Meta: models.PaginationMeta{
			CurrentPage:     page,
			PerPage:         limit,
			Total:           total,
			TotalPages:      totalPages,
			HasNextPage:     page < totalPages,
			HasPreviousPage: page > 1,
		},
	})
}

// Get handles GET /posts/:id
func (h *PostHandler) Get(c *gin.Context) {
	id := c.Param("id")

	post, err := h.postService.Get(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Post not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": post})
}

// Create handles POST /posts
func (h *PostHandler) Create(c *gin.Context) {
	userID, _ := c.Get("userID")

	var req models.CreatePostRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	post, err := h.postService.Create(c.Request.Context(), &req, userID.(string))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"data": post})
}

// Update handles PATCH /posts/:id
func (h *PostHandler) Update(c *gin.Context) {
	id := c.Param("id")
	userID, _ := c.Get("userID")

	var req models.UpdatePostRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	post, err := h.postService.Update(c.Request.Context(), id, &req, userID.(string))
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": post})
}

// Delete handles DELETE /posts/:id
func (h *PostHandler) Delete(c *gin.Context) {
	id := c.Param("id")
	userID, _ := c.Get("userID")

	if err := h.postService.Delete(c.Request.Context(), id, userID.(string)); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusNoContent, nil)
}

// GetByCategory handles GET /categories/:slug/posts
func (h *PostHandler) GetByCategory(c *gin.Context) {
	slug := c.Param("slug")
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))

	posts, total, err := h.postService.GetByCategory(c.Request.Context(), slug, page, limit)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	totalPages := int(total) / limit
	if int(total)%limit > 0 {
		totalPages++
	}

	c.JSON(http.StatusOK, models.ListResponse{
		Data: posts,
		Meta: models.PaginationMeta{
			CurrentPage:     page,
			PerPage:         limit,
			Total:           total,
			TotalPages:      totalPages,
			HasNextPage:     page < totalPages,
			HasPreviousPage: page > 1,
		},
	})
}

// GetByUser handles GET /users/:id/posts
func (h *PostHandler) GetByUser(c *gin.Context) {
	userID := c.Param("id")
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))

	posts, total, err := h.postService.GetByUser(c.Request.Context(), userID, page, limit)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	totalPages := int(total) / limit
	if int(total)%limit > 0 {
		totalPages++
	}

	c.JSON(http.StatusOK, models.ListResponse{
		Data: posts,
		Meta: models.PaginationMeta{
			CurrentPage:     page,
			PerPage:         limit,
			Total:           total,
			TotalPages:      totalPages,
			HasNextPage:     page < totalPages,
			HasPreviousPage: page > 1,
		},
	})
}
