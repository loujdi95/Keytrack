package main

import (
	"fmt"
	"log"
	"os"
	"time"

	"keytrack/handlers"
	"keytrack/models"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/driver/mysql"
	"gorm.io/gorm"
)

func main() {
	// Load .env file
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found")
	}

	// DB connection
	dbHost := os.Getenv("DB_HOST")
	if dbHost == "" {
		dbHost = "127.0.0.1" // fallback for local tests
	}
	dbUser := os.Getenv("DB_USER")
	if dbUser == "" {
		dbUser = "root"
	}
	dbPassword := os.Getenv("DB_PASSWORD")
	if dbPassword == "" {
		dbPassword = "Root12C&"
	}
	dbName := os.Getenv("DB_NAME")
	if dbName == "" {
		dbName = "keytrack"
	}
	dbPort := os.Getenv("DB_PORT")
	if dbPort == "" {
		dbPort = "3306"
	}

	dsnBase := fmt.Sprintf("%s:%s@tcp(%s:%s)/?charset=utf8mb4&parseTime=True&loc=Local", dbUser, dbPassword, dbHost, dbPort)
	dsn := fmt.Sprintf("%s:%s@tcp(%s:%s)/%s?charset=utf8mb4&parseTime=True&loc=Local", dbUser, dbPassword, dbHost, dbPort, dbName)

	var err error
	for i := 0; i < 10; i++ {
		// D'abord on se connecte sans préciser de dbName pour la créer
		dbSetup, setupErr := gorm.Open(mysql.Open(dsnBase), &gorm.Config{})
		if setupErr == nil {
			dbSetup.Exec(fmt.Sprintf("CREATE DATABASE IF NOT EXISTS %s;", dbName))
			break
		}
		log.Printf("Connecting to DB server... Retrying in 5s... (%s)", dsnBase)
		time.Sleep(5 * time.Second)
	}

	var db *gorm.DB
	for i := 0; i < 5; i++ {
		db, err = gorm.Open(mysql.Open(dsn), &gorm.Config{})
		if err == nil {
			break
		}
		time.Sleep(2 * time.Second)
	}

	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}

	// Auto migrate
	db.AutoMigrate(&models.Team{}, &models.User{}, &models.KeyMetadata{}, &models.KeyOption{}, &models.AssetAssociation{}, &models.AppCustomer{})
	handlers.DB = db

	// Seed Admin
	var admin models.User
	if err := db.Where("username = ?", "admin").First(&admin).Error; err != nil {
		hash, _ := bcrypt.GenerateFromPassword([]byte("admin123"), bcrypt.DefaultCost)
		db.Create(&models.User{Username: "admin", Password: string(hash), Role: "admin"})
	}

	// Setup Router
	r := gin.Default()
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"*"},
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}))

	api := r.Group("/api")
	api.Static("/uploads", "./uploads") // serve local files

	{
		api.POST("/register", handlers.Register)
		api.POST("/login", handlers.Login)
		api.POST("/upload-public-key", handlers.UploadPublicKey)

		keys := api.Group("/keys")
		keys.Use(handlers.AuthMiddleware())
		{
			keys.GET("/", handlers.GetKeys)
			keys.POST("/", handlers.CreateKey)
			keys.GET("/:id", handlers.GetKeyByID)
			keys.PUT("/:id", handlers.UpdateKey)
			keys.POST("/:id/renew", handlers.RenewKey)
			keys.POST("/:id/upload", handlers.UploadKeyDocument)
		}

		api.GET("/dashboard", handlers.AuthMiddleware(), handlers.GetActiveAndAlertKeys)
		api.GET("/options", handlers.AuthMiddleware(), handlers.GetKeyOptions)
		api.PUT("/me/password", handlers.AuthMiddleware(), handlers.ChangePassword)

		metadata := api.Group("/metadata-options")
		metadata.Use(handlers.AuthMiddleware())
		{
			metadata.GET("/", handlers.GetKeyOptionManagement)
			metadata.POST("/", handlers.RoleMiddleware("admin", "manager"), handlers.CreateKeyOption)
			metadata.GET("/usage", handlers.GetReferenceUsage)
			metadata.PUT("/:id", handlers.RoleMiddleware("admin", "manager"), handlers.UpdateKeyOption)
			metadata.DELETE("/:id", handlers.RoleMiddleware("admin", "manager"), handlers.DeleteKeyOption)
		}


		users := api.Group("/users")
		users.Use(handlers.AuthMiddleware())
		{
			users.GET("/", handlers.GetUsers)
			users.POST("/", handlers.CreateUser)
			users.PUT("/:id", handlers.RoleMiddleware("admin", "manager"), handlers.UpdateUser)
			users.DELETE("/:id", handlers.RoleMiddleware("admin", "manager"), handlers.DeleteUser)
		}

		teams := api.Group("/teams")
		teams.Use(handlers.AuthMiddleware())
		{
			teams.GET("/", handlers.GetTeams)
			teams.GET("/:id", handlers.GetTeamByID)
			teams.POST("/", handlers.RoleMiddleware("admin"), handlers.CreateTeam)
			teams.PUT("/:id", handlers.RoleMiddleware("admin"), handlers.UpdateTeam)
			teams.DELETE("/:id", handlers.RoleMiddleware("admin"), handlers.DeleteTeam)
		}

		api.GET("/app-customers", handlers.AuthMiddleware(), handlers.GetAppCustomers)
		api.POST("/app-customers", handlers.AuthMiddleware(), handlers.RoleMiddleware("admin", "manager"), handlers.SetAppCustomers)
	}

	// Cron job pour archiver les clés expirées
	go func() {
		for {
			db.Model(&models.KeyMetadata{}).
				Where("status = ? AND expiration_date < ?", "Active", time.Now()).
				Update("status", "Archived")
			time.Sleep(1 * time.Hour)
		}
	}()

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	r.Run(":" + port)
}
