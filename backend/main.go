package main

import (
	"log"
	"os"

	"backend/internal/database"
	"backend/internal/middleware"
	"backend/internal/handlers"
	"backend/internal/services"
	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
)

func main() {
	// Load environment variables
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found")
	}

	// Initialize Database
	database.InitDB()

	// Start Background Alert Scheduler
	services.StartScheduler(database.DB)

	// Initialise the Gin router
	r := gin.Default()

	// Middleware
	r.Use(middleware.CORSMiddleware())

	// Public Routes
	r.POST("/api/login", handlers.LoginHandler)

	// Protected Routes (JWT)
	api := r.Group("/api")
	api.Use(middleware.AuthMiddleware())
	{
		// Dashboard
		api.GET("/dashboard/stats", handlers.GetDashboardStats)
		api.GET("/stats/advanced", handlers.GetAdvancedStats)

		// Keys CRUD
		api.GET("/keys", handlers.GetKeysList)
		api.POST("/keys", handlers.CreateKeyRecord)
		api.GET("/keys/:id", handlers.GetKeyDetail)
		api.PUT("/keys/:id", handlers.UpdateKeyRecord)
		api.DELETE("/keys/:id", handlers.DeleteKeyRecord)
		api.POST("/keys/:id/renew", handlers.RenewKeyRecord)
		
		// Key Metadata Extraction (Upload)
		api.POST("/keys/extract", handlers.ExtractKeyMetadata)
		
		// Report Exporting
		api.GET("/reports/pdf", handlers.GeneratePdfReport)

		// Alerts
		api.GET("/alerts", handlers.GetAlerts)
		api.DELETE("/alerts/:id", handlers.DeleteAlert)

		// Audit Logs
		api.GET("/audit-logs", handlers.GetAuditLogs)

		// Teams & Locations (Organizational Units)
		api.GET("/teams", handlers.GetTeams)
		api.POST("/teams", handlers.CreateTeam)
		api.DELETE("/teams/:id", handlers.DeleteTeam)
		api.GET("/locations", handlers.GetLocations)
		api.POST("/locations", handlers.CreateLocation)
		api.DELETE("/locations/:id", handlers.DeleteLocation)
		api.GET("/clients", handlers.GetClients)
		api.POST("/clients", handlers.CreateClient)
		api.DELETE("/clients/:id", handlers.DeleteClient)
		api.GET("/projects", handlers.GetProjects)
		api.POST("/projects", handlers.CreateProject)
		api.DELETE("/projects/:id", handlers.DeleteProject)
	}

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Server starting on port %s", port)
	r.Run(":" + port)
}
