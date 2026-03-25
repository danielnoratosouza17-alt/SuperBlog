package config

import (
	"os"
)

type Config struct {
	Port             string
	ElasticsearchURL string
	JWTSecret        string
	LogLevel         string
}

func Load() *Config {
	return &Config{
		Port:             getEnv("PORT", "8080"),
		ElasticsearchURL: getEnv("ELASTICSEARCH_URL", "http://localhost:9200"),
		JWTSecret:        getEnv("JWT_SECRET", "your-secret-key-change-in-production"),
		LogLevel:         getEnv("LOG_LEVEL", "info"),
	}
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}
