package database

import (
	"fmt"
	"log"
	"os"
	"time"

	"backend/internal/models"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/driver/mysql"
	"gorm.io/gorm"
)

var DB *gorm.DB

func InitDB() {
	dsn := fmt.Sprintf("%s:%s@tcp(%s:%s)/%s?charset=utf8mb4&parseTime=True&loc=Local&tls=skip-verify",
		os.Getenv("DB_USER"),
		os.Getenv("DB_PASSWORD"),
		os.Getenv("DB_HOST"),
		os.Getenv("DB_PORT"),
		os.Getenv("DB_NAME"),
	)

	var err error
	DB, err = gorm.Open(mysql.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}

	// Migrate models
	err = DB.AutoMigrate(&models.User{}, &models.Key{}, &models.Alert{}, &models.Team{}, &models.Location{}, &models.Client{}, &models.Project{})
	if err != nil {
		log.Fatalf("Failed to migrate database: %v", err)
	}

	// Seed initial data
	seedData()
}

func seedData() {
	// 1. Seed Teams
	var teamCount int64
	DB.Model(&models.Team{}).Count(&teamCount)
	if teamCount == 0 {
		defaultTeams := []string{"DevOps", "CyberSecurity", "Infrastructure", "Marketing", "Core Services"}
		for _, name := range defaultTeams {
			DB.Create(&models.Team{Name: name})
		}
		log.Println("Seeded default teams!")
	}

	// 2. Seed Locations
	var locCount int64
	DB.Model(&models.Location{}).Count(&locCount)
	if locCount == 0 {
		defaultLocs := []string{"AWS US-East-1", "Azure West-Europe", "On-Prem DC Paris", "Cloudflare Edge", "GCP Central"}
		for _, name := range defaultLocs {
			DB.Create(&models.Location{Name: name})
		}
		log.Println("Seeded default locations!")
	}

	// 3. Seed Clients
	var clientCount int64
	DB.Model(&models.Client{}).Count(&clientCount)
	if clientCount == 0 {
		defaultClients := []string{"Alphabet Inc.", "Global CDN", "Amazon WS", "Internal Security", "Cloudflare"}
		for _, name := range defaultClients {
			DB.Create(&models.Client{Name: name})
		}
		log.Println("Seeded default clients!")
	}

	// 4. Seed Projects
	var projectCount int64
	DB.Model(&models.Project{}).Count(&projectCount)
	if projectCount == 0 {
		defaultProjects := []string{"KeyTrack Platform", "Cloud Migration 2026", "Internal Security Audit", "CDN Modernization", "API Gateway"}
		for _, name := range defaultProjects {
			DB.Create(&models.Project{Name: name})
		}
		log.Println("Seeded default projects!")
	}

	// 5. Seed Admin user
	var userCount int64
	DB.Model(&models.User{}).Count(&userCount)
	if userCount == 0 {
		password := "admin123"
		hashedPassword, _ := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)

		admin := models.User{
			Username: "admin",
			Password: string(hashedPassword),
			Role:     "admin",
		}
		DB.Create(&admin)
		log.Println("Admin user created (admin / admin123)")
	}

	// 4. Seed Realistic Keys
	var keyCount int64
	DB.Model(&models.Key{}).Count(&keyCount)
	if keyCount == 0 {
		now := time.Now()
		testKeys := []models.Key{
			{
				Name: "Google SSL Production",
				Label: "SSL Prod Core",
				Client: "Alphabet Inc.",
				Entity: "Core Services",
				CreationDate: now.AddDate(0, -11, 0),
				ExpiryDate: now.AddDate(0, 1, 0), // Expire dans 1 mois
				Team: "DevOps",
				DeploymentLocation: "AWS US-East-1",
				Algorithm: "RSA-2048",
				Status: "active",
			},
			{
				Name: "AWS Root Access Key",
				Label: "AWS Identity Root",
				Client: "Internal Cloud",
				Entity: "Infrastructure",
				CreationDate: now.AddDate(0, -6, 0),
				ExpiryDate: now.AddDate(0, 0, 8), // Expire dans 8 jours
				Team: "DevOps",
				DeploymentLocation: "AWS US-East-1",
				Algorithm: "Ed25519",
				Status: "active",
			},
			{
				Name: "Cloudflare Edge Certificate",
				Label: "WAF Edge SSL",
				Client: "Global CDN",
				Entity: "Marketing",
				CreationDate: now.AddDate(-1, 0, 0),
				ExpiryDate: now.AddDate(0, 0, -2), // Expiré il y a 2 jours
				Team: "Infrastructure",
				DeploymentLocation: "Cloudflare Edge",
				Algorithm: "ECDSA P-256",
				Status: "active",
			},
		}

		for _, k := range testKeys {
			DB.Create(&k)
		}
		log.Println("Seeded realistic test keys!")
	}
}
