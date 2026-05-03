//go:build ignore

package main

import (
	"fmt"
	"log"
	"os"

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
	if err != nil { log.Fatal(err) }

	// First delete associations for duplicate keys
	result := db.Exec(`DELETE FROM asset_associations WHERE asset_id IN (
		SELECT id FROM (
			SELECT k1.id FROM key_metadata k1 
			INNER JOIN key_metadata k2 
			WHERE k1.id > k2.id AND k1.name = k2.name
		) AS dupes
	)`)
	fmt.Printf("Deleted %d duplicate associations\n", result.RowsAffected)

	// Now delete duplicate keys
	result = db.Exec("DELETE k1 FROM key_metadata k1 INNER JOIN key_metadata k2 WHERE k1.id > k2.id AND k1.name = k2.name")
	fmt.Printf("Deleted %d duplicate keys\n", result.RowsAffected)

	// Add unique index (varchar length)
	db.Exec("ALTER TABLE key_metadata MODIFY name VARCHAR(255) NOT NULL")
	db.Exec("ALTER TABLE key_metadata ADD UNIQUE INDEX idx_name_unique (name)")

	type Result struct { Count int }
	var r Result
	db.Raw("SELECT COUNT(*) as count FROM key_metadata").Scan(&r)
	fmt.Printf("Remaining keys: %d\n", r.Count)
	db.Raw("SELECT COUNT(*) as count FROM asset_associations").Scan(&r)
	fmt.Printf("Remaining associations: %d\n", r.Count)
}
