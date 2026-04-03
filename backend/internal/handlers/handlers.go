package handlers

import (
	"net/http"
	"os"
	"time"

	"backend/internal/database"
	"backend/internal/models"
	"backend/internal/services"
	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"github.com/jung-kurt/gofpdf"
	"golang.org/x/crypto/bcrypt"
)

// --- AUTH HANDLERS ---

type LoginRequest struct {
	Username string `json:"username" binding:"required"`
	Password string `json:"password" binding:"required"`
}

func LoginHandler(c *gin.Context) {
	var req LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var user models.User
	if err := database.DB.Where("username = ?", req.Username).First(&user).Error; err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid credentials"})
		return
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(req.Password)); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid credentials"})
		return
	}

	// Generate JWT
	jwtSecret := os.Getenv("JWT_SECRET")
	if jwtSecret == "" {
		jwtSecret = "super-secret-key"
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"sub":  user.ID,
		"role": user.Role,
		"exp":  time.Now().Add(time.Hour * 24).Unix(),
	})

	tokenString, err := token.SignedString([]byte(jwtSecret))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate token"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"token": tokenString,
		"user": gin.H{
			"id":       user.ID,
			"username": user.Username,
			"role":     user.Role,
		},
	})
}

// --- DASHBOARD HANDLERS ---

func GetDashboardStats(c *gin.Context) {
	var totalActive int64
	var totalArchived int64
	var expiringSoon int64

	database.DB.Model(&models.Key{}).Where("status = ?", "active").Count(&totalActive)
	database.DB.Model(&models.Key{}).Where("status = ?", "archived").Count(&totalArchived)
	
	// Expiring in next 30 days
	database.DB.Model(&models.Key{}).
		Where("status = ? AND expiry_date <= ?", "active", time.Now().AddDate(0, 0, 30)).
		Count(&expiringSoon)

	// Keys by team (example of aggregation)
	type TeamCount struct {
		Team  string `json:"team"`
		Count int    `json:"count"`
	}
	var teamStats []TeamCount
	database.DB.Model(&models.Key{}).Select("team, count(*) as count").Group("team").Scan(&teamStats)

	c.JSON(http.StatusOK, gin.H{
		"stats": gin.H{
			"active":        totalActive,
			"archived":      totalArchived,
			"expiring_soon": expiringSoon,
		},
		"team_distribution": teamStats,
	})
}

func GetAdvancedStats(c *gin.Context) {
	// 1. Algorithm Distribution
	type CountResult struct {
		Label string `json:"label"`
		Count int    `json:"count"`
	}
	var algoStats []CountResult
	database.DB.Model(&models.Key{}).Select("algorithm as label, count(*) as count").Group("algorithm").Scan(&algoStats)

	// 2. Status Distribution
	var statusStats []CountResult
	database.DB.Model(&models.Key{}).Select("status as label, count(*) as count").Group("status").Scan(&statusStats)

	// 3. Expiration Timeline (Next 12 months)
	type TimelineResult struct {
		Month string `json:"month"`
		Count int    `json:"count"`
	}
	var timeline []TimelineResult
	
	now := time.Now()
	for i := 0; i < 12; i++ {
		monthStart := time.Date(now.Year(), now.Month()+time.Month(i), 1, 0, 0, 0, 0, now.Location())
		monthEnd := monthStart.AddDate(0, 1, 0)
		
		var count int64
		database.DB.Model(&models.Key{}).
			Where("status = ? AND expiry_date >= ? AND expiry_date < ?", "active", monthStart, monthEnd).
			Count(&count)
		
		timeline = append(timeline, TimelineResult{
			Month: monthStart.Format("Jan 06"),
			Count: int(count),
		})
	}

	c.JSON(http.StatusOK, gin.H{
		"algorithms": algoStats,
		"statuses":   statusStats,
		"timeline":   timeline,
	})
}

// --- KEY METADATA EXTRACTION ---

func ExtractKeyMetadata(c *gin.Context) {
	file, err := c.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "No file uploaded"})
		return
	}

	f, _ := file.Open()
	defer f.Close()

	content := make([]byte, file.Size)
	f.Read(content)

	metadata, err := services.ExtractMetadata(content)
	if err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, metadata)
}

// --- KEYS CRUD HANDLERS ---

func GetKeysList(c *gin.Context) {
	var keys []models.Key
	query := database.DB.Preload("PreviousKey")

	// Filtering
	if status := c.Query("status"); status != "" {
		query = query.Where("status = ?", status)
	}
	if team := c.Query("team"); team != "" {
		query = query.Where("team = ?", team)
	}
	if client := c.Query("client"); client != "" {
		query = query.Where("client = ?", client)
	}
	if search := c.Query("search"); search != "" {
		query = query.Where("name LIKE ? OR client LIKE ?", "%"+search+"%", "%"+search+"%")
	}

	if err := query.Find(&keys).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch keys"})
		return
	}

	c.JSON(http.StatusOK, keys)
}

func GetKeyDetail(c *gin.Context) {
	id := c.Param("id")
	var key models.Key
	if err := database.DB.Preload("PreviousKey").First(&key, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Key not found"})
		return
	}
	c.JSON(http.StatusOK, key)
}

func CreateKeyRecord(c *gin.Context) {
	var key models.Key
	if err := c.ShouldBindJSON(&key); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid registration data"})
		return
	}

	// Double check PreviousKeyID - if it's 0, set to nil for GORM
	if key.PreviousKeyID != nil && *key.PreviousKeyID == 0 {
		key.PreviousKeyID = nil
	}

	if err := database.DB.Create(&key).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to persist instance data to the secure ledger"})
		return
	}

	database.DB.Preload("PreviousKey").First(&key, key.ID)
	c.JSON(http.StatusCreated, key)
}

func UpdateKeyRecord(c *gin.Context) {
	id := c.Param("id")
	var key models.Key
	if err := database.DB.First(&key, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Key not found"})
		return
	}

	if err := c.ShouldBindJSON(&key); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	database.DB.Save(&key)
	c.JSON(http.StatusOK, key)
}

func DeleteKeyRecord(c *gin.Context) {
	id := c.Param("id")
	if err := database.DB.Delete(&models.Key{}, id).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete key record"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Key record deleted successfully"})
}

func RenewKeyRecord(c *gin.Context) {
	id := c.Param("id")
	var oldKey models.Key
	if err := database.DB.First(&oldKey, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Old key not found"})
		return
	}

	var newKey models.Key
	if err := c.ShouldBindJSON(&newKey); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Link them
	newKey.PreviousKeyID = &oldKey.ID
	newKey.Status = "active"

	// Archive the old one
	oldKey.Status = "archived"

	// Transaction to update both
	tx := database.DB.Begin()
	if err := tx.Save(&oldKey).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to archive old key"})
		return
	}
	if err := tx.Create(&newKey).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create new key"})
		return
	}
	tx.Commit()

	c.JSON(http.StatusCreated, newKey)
}

func GeneratePdfReport(c *gin.Context) {
	var keys []models.Key
	query := database.DB

	// Filtering
	if team := c.Query("team"); team != "" {
		query = query.Where("team = ?", team)
	}
	if client := c.Query("client"); client != "" {
		query = query.Where("client = ?", client)
	}

	if err := query.Find(&keys).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch keys for report"})
		return
	}

	// Create PDF
	pdf := gofpdf.New("P", "mm", "A4", "")
	pdf.AddPage()
	pdf.SetFont("Arial", "B", 16)
	pdf.Cell(40, 10, "Rapport du Référentiel de Clés")
	pdf.Ln(12)

	pdf.SetFont("Arial", "B", 12)
	pdf.Cell(50, 10, "Nom")
	pdf.Cell(40, 10, "Client")
	pdf.Cell(40, 10, "Expiration")
	pdf.Cell(30, 10, "Statut")
	pdf.Ln(10)

	pdf.SetFont("Arial", "", 10)
	for _, key := range keys {
		pdf.Cell(50, 8, key.Name)
		pdf.Cell(40, 8, key.Client)
		pdf.Cell(40, 8, key.ExpiryDate.Format("2006-01-02"))
		pdf.Cell(30, 8, key.Status)
		pdf.Ln(8)
	}

	c.Header("Content-Type", "application/pdf")
	c.Header("Content-Disposition", "attachment; filename=rapport_cles.pdf")

	err := pdf.Output(c.Writer)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate PDF"})
	}
}

// --- ALERT HANDLERS ---

func GetAlerts(c *gin.Context) {
	var alerts []models.Alert
	if err := database.DB.Preload("Key").Order("notify_at desc").Find(&alerts).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch alerts"})
		return
	}
	c.JSON(http.StatusOK, alerts)
}

func DeleteAlert(c *gin.Context) {
	id := c.Param("id")
	if err := database.DB.Delete(&models.Alert{}, id).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete alert"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Alert deleted successfully"})
}

func GetAuditLogs(c *gin.Context) {
	type LogEntry struct {
		ID        uint      `json:"id"`
		Event     string    `json:"event"`
		Level     string    `json:"level"` // info, warning, critical
		Source    string    `json:"source"`
		Timestamp time.Time `json:"timestamp"`
	}

	var logs []LogEntry
	
	var keys []models.Key
	database.DB.Limit(10).Order("created_at desc").Find(&keys)
	for _, k := range keys {
		logs = append(logs, LogEntry{
			ID:        k.ID,
			Event:     "New Key Registered: " + k.Name,
			Level:     "info",
			Source:    "System Auditor",
			Timestamp: k.CreatedAt,
		})
	}

	var alerts []models.Alert
	database.DB.Preload("Key").Limit(10).Order("created_at desc").Find(&alerts)
	for _, a := range alerts {
		logs = append(logs, LogEntry{
			ID:        a.ID + 1000,
			Event:     "Lifecycle Alert (" + a.Type + ") for " + a.Key.Name,
			Level:     "warning",
			Source:    "Alert Scheduler",
			Timestamp: a.CreatedAt,
		})
	}

	c.JSON(http.StatusOK, logs)
}

// --- TEAM & LOCATION MANAGEMENT ---

func GetTeams(c *gin.Context) {
	teams := []models.Team{}
	database.DB.Order("name asc").Find(&teams)
	c.JSON(http.StatusOK, teams)
}

func CreateTeam(c *gin.Context) {
	var team models.Team
	if err := c.ShouldBindJSON(&team); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request format"})
		return
	}
	if err := database.DB.Create(&team).Error; err != nil {
		// Specific error for unique constraint
		c.JSON(http.StatusConflict, gin.H{"error": "This team is already registered in the system"})
		return
	}
	c.JSON(http.StatusCreated, team)
}

func DeleteTeam(c *gin.Context) {
	id := c.Param("id")
	database.DB.Delete(&models.Team{}, id)
	c.JSON(http.StatusOK, gin.H{"message": "Team removed"})
}

func GetLocations(c *gin.Context) {
	locs := []models.Location{}
	database.DB.Order("name asc").Find(&locs)
	c.JSON(http.StatusOK, locs)
}

func CreateLocation(c *gin.Context) {
	var loc models.Location
	if err := c.ShouldBindJSON(&loc); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request format"})
		return
	}
	if err := database.DB.Create(&loc).Error; err != nil {
		c.JSON(http.StatusConflict, gin.H{"error": "This location is already registered in the system"})
		return
	}
	c.JSON(http.StatusCreated, loc)
}

func DeleteLocation(c *gin.Context) {
	id := c.Param("id")
	database.DB.Delete(&models.Location{}, id)
	c.JSON(http.StatusOK, gin.H{"message": "Location removed"})
}

func GetClients(c *gin.Context) {
	clients := []models.Client{}
	database.DB.Order("name asc").Find(&clients)
	c.JSON(http.StatusOK, clients)
}

func CreateClient(c *gin.Context) {
	var client models.Client
	if err := c.ShouldBindJSON(&client); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request format"})
		return
	}
	if err := database.DB.Create(&client).Error; err != nil {
		c.JSON(http.StatusConflict, gin.H{"error": "This client is already registered in the system"})
		return
	}
	c.JSON(http.StatusCreated, client)
}

func DeleteClient(c *gin.Context) {
	id := c.Param("id")
	database.DB.Delete(&models.Client{}, id)
	c.JSON(http.StatusOK, gin.H{"message": "Client removed"})
}

func GetProjects(c *gin.Context) {
	projects := []models.Project{}
	database.DB.Order("name asc").Find(&projects)
	c.JSON(http.StatusOK, projects)
}

func CreateProject(c *gin.Context) {
	var project models.Project
	if err := c.ShouldBindJSON(&project); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request format"})
		return
	}
	if err := database.DB.Create(&project).Error; err != nil {
		c.JSON(http.StatusConflict, gin.H{"error": "This project is already registered in the system"})
		return
	}
	c.JSON(http.StatusCreated, project)
}

func DeleteProject(c *gin.Context) {
	id := c.Param("id")
	database.DB.Delete(&models.Project{}, id)
	c.JSON(http.StatusOK, gin.H{"message": "Project removed"})
}
