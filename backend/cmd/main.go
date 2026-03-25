package main

import (
	"context"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"blog-api/internal/config"
	"blog-api/internal/handlers"
	"blog-api/internal/middleware"
	"blog-api/internal/repository"
	"blog-api/internal/seed"
	"blog-api/internal/services"
	"blog-api/pkg/logger"

	"github.com/elastic/go-elasticsearch/v8"
	"github.com/gin-gonic/gin"
)

func main() {
	// Load configuration
	cfg := config.Load()

	// Initialize logger
	log := logger.New(cfg.LogLevel)

	// Initialize Elasticsearch client
	esClient, err := elasticsearch.NewClient(elasticsearch.Config{
		Addresses: []string{cfg.ElasticsearchURL},
	})
	if err != nil {
		log.Fatal("Failed to create Elasticsearch client: ", err)
	}

	// Test Elasticsearch connection with retry
	var res *http.Response
	for i := 0; i < 30; i++ {
		esRes, connErr := esClient.Info()
		if connErr == nil {
			esRes.Body.Close()
			log.Info("Connected to Elasticsearch")
			break
		}
		if i == 29 {
			log.Fatal("Failed to connect to Elasticsearch after 30 attempts: ", connErr)
		}
		log.Info("Waiting for Elasticsearch... attempt ", i+1)
		time.Sleep(2 * time.Second)
	}
	_ = res

	// Initialize repositories
	postRepo := repository.NewPostRepository(esClient)
	userRepo := repository.NewUserRepository(esClient)
	commentRepo := repository.NewCommentRepository(esClient)
	categoryRepo := repository.NewCategoryRepository(esClient)

	// Create Elasticsearch indices
	ctx := context.Background()
	if err := postRepo.CreateIndex(ctx); err != nil {
		log.Warn("Post index may already exist: ", err)
	}
	if err := userRepo.CreateIndex(ctx); err != nil {
		log.Warn("User index may already exist: ", err)
	}

	// Seed initial data
	seeder := seed.NewSeeder(categoryRepo)
	if err := seeder.SeedCategories(ctx); err != nil {
		log.Warn("Could not seed categories: ", err)
	} else {
		log.Info("Categories seeded successfully")
	}

	// Initialize services
	authService := services.NewAuthService(userRepo, cfg.JWTSecret)
	postService := services.NewPostService(postRepo)
	commentService := services.NewCommentService(commentRepo)
	categoryService := services.NewCategoryService(categoryRepo)

	// Initialize handlers
	authHandler := handlers.NewAuthHandler(authService)
	postHandler := handlers.NewPostHandler(postService)
	commentHandler := handlers.NewCommentHandler(commentService)
	categoryHandler := handlers.NewCategoryHandler(categoryService)

	// Setup Gin router
	router := gin.New()
	router.Use(gin.Recovery())
	router.Use(middleware.Logger(log))
	router.Use(middleware.CORS())

	// Health check
	router.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	// API v1 routes
	v1 := router.Group("/api/v1")
	{
		// Auth routes
		auth := v1.Group("/auth")
		{
			auth.POST("/register", authHandler.Register)
			auth.POST("/login", authHandler.Login)
			auth.POST("/refresh", authHandler.Refresh)
		}

		// Public routes
		v1.GET("/posts", postHandler.List)
		v1.GET("/posts/:id", postHandler.Get)
		v1.GET("/posts/:id/comments", commentHandler.GetByPost)
		v1.GET("/categories", categoryHandler.List)
		v1.GET("/categories/:slug", categoryHandler.Get)
		v1.GET("/categories/:slug/posts", postHandler.GetByCategory)

		// Protected routes
		protected := v1.Group("")
		protected.Use(middleware.Auth(cfg.JWTSecret))
		{
			protected.POST("/posts", postHandler.Create)
			protected.PATCH("/posts/:id", postHandler.Update)
			protected.DELETE("/posts/:id", postHandler.Delete)

			protected.POST("/comments", commentHandler.Create)
			protected.PATCH("/comments/:id", commentHandler.Update)
			protected.DELETE("/comments/:id", commentHandler.Delete)

			protected.GET("/users/me", authHandler.Me)
			protected.PATCH("/users/me", authHandler.UpdateProfile)
			protected.GET("/users/:id/posts", postHandler.GetByUser)

			auth.POST("/logout", authHandler.Logout)
		}
	}

	// Start server
	srv := &http.Server{
		Addr:    ":" + cfg.Port,
		Handler: router,
	}

	go func() {
		log.Info("Server starting on port ", cfg.Port)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatal("Failed to start server: ", err)
		}
	}()

	// Wait for interrupt signal
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit
	log.Info("Shutting down server...")

	// Graceful shutdown
	shutdownCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	if err := srv.Shutdown(shutdownCtx); err != nil {
		log.Fatal("Server forced to shutdown: ", err)
	}

	log.Info("Server exited")
}
