//go:build ignore

package main

import (
	"fmt"
	"log"
	"os"
	"time"

	"keytrack/models"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/driver/mysql"
	"gorm.io/gorm"
)

func main() {
	dbHost := os.Getenv("DB_HOST")
	if dbHost == "" { dbHost = "127.0.0.1" }
	dbUser := os.Getenv("DB_USER")
	if dbUser == "" { dbUser = "root" }
	dbPassword := os.Getenv("DB_PASSWORD")
	if dbPassword == "" { dbPassword = "Root12C&" }
	dbName := os.Getenv("DB_NAME")
	if dbName == "" { dbName = "keytrack" }
	dbPort := os.Getenv("DB_PORT")
	if dbPort == "" { dbPort = "3306" }

	dsn := fmt.Sprintf("%s:%s@tcp(%s:%s)/%s?charset=utf8mb4&parseTime=True&loc=Local", dbUser, dbPassword, dbHost, dbPort, dbName)

	db, err := gorm.Open(mysql.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatalf("Failed to connect: %v", err)
	}

	fmt.Println("Seeding Mock Data...")

	// 1. Teams
	networkTeam := models.Team{Name: "Network Security", Description: "Handles firewalls and SSL caching"}
	devopsTeam := models.Team{Name: "DevOps", Description: "Infra structure deployments"}
	db.Create(&networkTeam)
	db.Create(&devopsTeam)

	// 2. Users 
	pwd1, _ := bcrypt.GenerateFromPassword([]byte("password123"), bcrypt.DefaultCost)
	db.Create(&models.User{Username: "johndoe", Password: string(pwd1), Role: "manager", TeamID: &networkTeam.ID})

	// 3. Metadata Options (Drop-down contexts)
	db.Create(&models.KeyOption{Type: "client", Value: "Acme Corp", EntityType: "Client"})
	db.Create(&models.KeyOption{Type: "client", Value: "AWS", EntityType: "Provider"})
	db.Create(&models.KeyOption{Type: "app", Value: "Customer Portal"})
	db.Create(&models.KeyOption{Type: "location", Value: "AWS eu-west-3"})

	// 4. Fake Assets
	future30 := time.Now().Add(30 * 24 * time.Hour)
	future180 := time.Now().Add(180 * 24 * time.Hour)
	past10 := time.Now().Add(-10 * 24 * time.Hour)
	now := time.Now()

	db.Create(&models.KeyMetadata{
		Category: "Certificate", Subtype: "End-entity",
		Name: "acme-portal-tls.crt", Application: "Customer Portal",
		GenerationMethod: "Generated", Algorithm: "RSA/2048",
		CreationDate: now,
		ExpirationDate: future30, ResponsibleTeam: "DevOps",
		DeploymentLocation: "AWS eu-west-3", Status: "Active",
		Associations: []models.AssetAssociation{
			{Entity: "Acme Corp", Role: "Impacted"},
			{Entity: "AWS", Role: "Provider"},
		},
	})

	db.Create(&models.KeyMetadata{
		Category: "Key", Subtype: "Private",
		Name: "globalbank-api-signing.key", Application: "Payment Gateway API",
		GenerationMethod: "Third Party", Algorithm: "ECDSA/P-384",
		CreationDate: now,
		ExpirationDate: future180, ResponsibleTeam: "Network Security",
		DeploymentLocation: "On-Premises DataCenter", Status: "Active",
		Associations: []models.AssetAssociation{
			{Entity: "GlobalBank", Role: "Impacted"},
		},
	})
	
	db.Create(&models.KeyMetadata{
		Category: "Certificate", Subtype: "Intermediate CA",
		Name: "corp-internal-ca.pem", Application: "N/A",
		GenerationMethod: "Generated", Algorithm: "RSA/4096",
		CreationDate: now,
		ExpirationDate: past10, ResponsibleTeam: "DevOps",
		DeploymentLocation: "AWS eu-west-3", Status: "Archived",
		Associations: []models.AssetAssociation{
			{Entity: "AWS", Role: "Infrastructure"},
		},
	})

	db.Create(&models.KeyMetadata{
		Category: "Key", Subtype: "Symmetric",
		Name: "db-encryption-master.key", Application: "Database Core",
		GenerationMethod: "Internal", Algorithm: "AES-256-GCM",
		CreationDate: now,
		ExpirationDate: future180, ResponsibleTeam: "DevOps",
		DeploymentLocation: "HashiCorp Vault", Status: "Active",
		Associations: []models.AssetAssociation{
			{Entity: "Acme Corp", Role: "Responsible"},
		},
	})

	fmt.Println("Mock Data Seeded Successfully!")
}
