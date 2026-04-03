package services

import (
	"log"
	"time"

	"backend/internal/models"
	"gorm.io/gorm"
)

func StartScheduler(db *gorm.DB) {
	// Simple ticker that runs every 24 hours
	// For demo/testing, we could run it every 1 minute
	go func() {
		ticker := time.NewTicker(24 * time.Hour)
		defer ticker.Stop()

		// Run once at start
		checkExpirations(db)

		for range ticker.C {
			checkExpirations(db)
		}
	}()
}

func checkExpirations(db *gorm.DB) {
	log.Println("Checking for key expirations...")
	
	var activeKeys []models.Key
	db.Where("status = ?", "active").Find(&activeKeys)

	now := time.Now()
	for _, key := range activeKeys {
		daysLeft := int(key.ExpiryDate.Sub(now).Hours() / 24)

		// Check for thresholds
		if daysLeft == 30 || daysLeft == 7 || daysLeft == 1 {
			alertType := ""
			switch daysLeft {
			case 30: alertType = "J-30"
			case 7:  alertType = "J-7"
			case 1:  alertType = "J-1"
			}

			// Check if alert already sent for this type and key
			var count int64
			db.Model(&models.Alert{}).Where("key_id = ? AND type = ?", key.ID, alertType).Count(&count)
			
			if count == 0 {
				alert := models.Alert{
					KeyID:    key.ID,
					Type:     alertType,
					Status:   "sent", // Simulate sending
					NotifyAt: now,
				}
				db.Create(&alert)
				log.Printf("[ALERT] Key '%s' expires in %d days (%s). Notification logged.", key.Name, daysLeft, alertType)
			}
		}

		// Auto-Archive if expired
		if daysLeft < 0 {
			key.Status = "expired"
			db.Save(&key)
			log.Printf("[ARCHIVE] Key '%s' has expired and was marked accordingly.", key.Name)
		}
	}
}
