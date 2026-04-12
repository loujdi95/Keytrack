package handlers

import (
	"crypto/x509"
	"encoding/pem"
	"fmt"
	"os"
	"path/filepath"
	"keytrack/models"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

var DB *gorm.DB
var JwtSecret = []byte("super_secret_keytrack")

// GenerateJWT creates a token
func GenerateJWT(userID uint, role string) (string, error) {
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"user_id": userID,
		"role":    role,
		"exp":     time.Now().Add(time.Hour * 72).Unix(),
	})
	return token.SignedString(JwtSecret)
}

// Register handler
func Register(c *gin.Context) {
	var input struct {
		Username string `json:"username" binding:"required"`
		Password string `json:"password" binding:"required"`
		Role     string `json:"role"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	hash, _ := bcrypt.GenerateFromPassword([]byte(input.Password), bcrypt.DefaultCost)
	user := models.User{Username: input.Username, Password: string(hash)}
	if input.Role != "" {
		user.Role = input.Role
	}
	if err := DB.Create(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create user"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "User registered successfully"})
}

// Login handler
func Login(c *gin.Context) {
	var input struct {
		Username string `json:"username" binding:"required"`
		Password string `json:"password" binding:"required"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var user models.User
	if err := DB.Where("username = ?", input.Username).First(&user).Error; err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid credentials"})
		return
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(input.Password)); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid credentials"})
		return
	}

	token, err := GenerateJWT(user.ID, user.Role)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate token"})
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"token":    token,
		"role":     user.Role,
		"user_id":  user.ID,
		"username": user.Username,
	})
}

// GetKeys - List all keys
func GetKeys(c *gin.Context) {
	var keys []models.KeyMetadata
	DB.Preload("Associations").Order("created_at desc").Find(&keys)
	c.JSON(http.StatusOK, keys)
}

func GetActiveAndAlertKeys(c *gin.Context) {
	var totalCount int64
	DB.Model(&models.KeyMetadata{}).Count(&totalCount)

	var activeCount int64
	DB.Model(&models.KeyMetadata{}).Where("status = ?", "Active").Count(&activeCount)

	var expiredCount int64
	DB.Model(&models.KeyMetadata{}).Where("expiration_date < ?", time.Now()).Count(&expiredCount)

	var allKeys []models.KeyMetadata
	// For stats we need all keys to categorize correctly
	DB.Preload("Associations").Find(&allKeys)

	type AlertWithLevel struct {
		models.KeyMetadata
		AlertLevel string `json:"alert_level"`
	}

	alerts := []AlertWithLevel{}
	teamCount := make(map[string]int)
	categoryCount := make(map[string]int)
	expiringSoonCount := 0
	
	now := time.Now()
	for _, key := range allKeys {
		// Category distribution (Keys vs Certificates)
		categoryCount[key.Category]++

		if key.Status != "Active" {
			continue
		}

		if key.ResponsibleTeam != "" {
			teamCount[key.ResponsibleTeam]++
		} else {
			teamCount["Unassigned"]++
		}

		daysUntilExp := key.ExpirationDate.Sub(now).Hours() / 24
		
		// Alerts based on proximity to expiration
		if daysUntilExp <= 30 {
			level := "J-30"
			if daysUntilExp < 0 {
				level = "EXPIRED"
			} else if daysUntilExp <= 1 {
				level = "J-1"
			} else if daysUntilExp <= 7 {
				level = "J-7"
			}
			
			if daysUntilExp >= 0 {
				expiringSoonCount++
			}
			alerts = append(alerts, AlertWithLevel{key, level})
		}
	}

	// Recent activity (last 5 created)
	var recentAssets []models.KeyMetadata
	DB.Order("created_at desc").Limit(5).Find(&recentAssets)

	c.JSON(http.StatusOK, gin.H{
		"total_count":         totalCount,
		"active_count":        activeCount,
		"expired_count":       expiredCount,
		"expiring_soon_count": expiringSoonCount,
		"alerts":              alerts,
		"keys_by_team":        teamCount,
		"category_stats":      categoryCount,
		"recent_assets":       recentAssets,
	})
}

func GetKeyOptions(c *gin.Context) {
	type EntityObj struct {
		Value string `json:"value"`
		Type  string `json:"type"`
	}
	
	entityMap := make(map[string]string)
	var apps []string
	var locs []string


	// 2. Get apps/locs from catalog
	var options []models.KeyOption
	DB.Find(&options)
	for _, o := range options {
		if o.Type == "client" {
			entityMap[o.Value] = o.EntityType
		} else if o.Type == "app" {
			apps = append(apps, o.Value)
		} else if o.Type == "loc" {
			locs = append(locs, o.Value)
		}
	}

	// 3. Get Applications and Locs from existing Metadata too
	var metaApps []string
	var metaLocs []string
	DB.Model(&models.KeyMetadata{}).Where("application != ''").Distinct().Pluck("application", &metaApps)
	DB.Model(&models.KeyMetadata{}).Where("deployment_location != ''").Distinct().Pluck("deployment_location", &metaLocs)
	
	apps = append(apps, metaApps...)
	locs = append(locs, metaLocs...)

	// Convert map to slice
	entities := []EntityObj{}
	for val, t := range entityMap {
		entities = append(entities, EntityObj{Value: val, Type: t})
	}

	c.JSON(http.StatusOK, gin.H{
		"entities":     entities,
		"applications": uniqueStrings(apps),
		"locations":    uniqueStrings(locs),
	})
}

func uniqueStrings(input []string) []string {
	keys := make(map[string]bool)
	list := []string{}
	for _, entry := range input {
		if entry == "" {
			continue
		}
		if _, value := keys[entry]; !value {
			keys[entry] = true
			list = append(list, entry)
		}
	}
	return list
}


func GetKeyByID(c *gin.Context) {
	id := c.Param("id")
	var key models.KeyMetadata
	if err := DB.Preload("Associations").First(&key, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Key not found"})
		return
	}
	c.JSON(http.StatusOK, key)
}

func CreateKey(c *gin.Context) {
	var input models.KeyMetadata
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	
	// Check for duplicates
	var existing models.KeyMetadata
	if err := DB.Where("name = ? AND status = ?", input.Name, "Active").First(&existing).Error; err == nil {
		c.JSON(http.StatusConflict, gin.H{"error": "An active asset with this name already exists"})
		return
	}

	if input.Status == "" {
		input.Status = "Active"
	}
	if err := DB.Create(&input).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create key"})
		return
	}
	c.JSON(http.StatusOK, input)
}

func UpdateKey(c *gin.Context) {
	id := c.Param("id")
	var key models.KeyMetadata
	if err := DB.Preload("Associations").First(&key, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Key not found"})
		return
	}

	var input models.KeyMetadata
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	DB.Model(&key).Association("Associations").Replace(input.Associations)
	DB.Model(&key).Updates(input)
	c.JSON(http.StatusOK, key)
}

// Renew a key (Archive current, create new filled with old data)
func RenewKey(c *gin.Context) {
	id := c.Param("id")
	var key models.KeyMetadata
	if err := DB.First(&key, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Key not found"})
		return
	}

	// input data for new key (like new expiration date)
	var newKeyData models.KeyMetadata
	if err := c.ShouldBindJSON(&newKeyData); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Archive old key
	key.Status = "Archived"
	DB.Save(&key)

	// Create new key
	newKey := models.KeyMetadata{
		Name:               newKeyData.Name,
		Application:        key.Application,
		GenerationMethod:   key.GenerationMethod,
		Algorithm:          key.Algorithm,
		CreationDate:       time.Now(),
		ExpirationDate:     newKeyData.ExpirationDate, // New expiration date
		RenewalProcedure:   key.RenewalProcedure,
		ResponsibleTeam:    key.ResponsibleTeam,
		DeploymentLocation: key.DeploymentLocation,
		Status:             "Active",
		PreviousKeyID:      &key.ID,
	}
	if newKey.Name == "" {
		newKey.Name = key.Name + " (Renewed)"
	}

	if err := DB.Create(&newKey).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create new key"})
		return
	}

	c.JSON(http.StatusOK, newKey)
}

// UploadPublicKey parses an OpenSSL format public key or certificate to extract metadata
func UploadPublicKey(c *gin.Context) {
	file, err := c.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "No file uploaded"})
		return
	}

	f, _ := file.Open()
	defer f.Close()

	buf := make([]byte, file.Size)
	f.Read(buf)

	algorithm := "Unknown"
	expirationDate := time.Now().AddDate(1, 0, 0) // Default 1 year
	name := ""
	block, _ := pem.Decode(buf)
	
	if block != nil {
		if strings.Contains(block.Type, "PUBLIC KEY") {
			pub, err := x509.ParsePKIXPublicKey(block.Bytes)
			if err == nil {
				algorithm = fmt.Sprintf("%T", pub)
				algorithm = strings.Replace(algorithm, "*rsa.PublicKey", "RSA", 1)
				algorithm = strings.Replace(algorithm, "*ecdsa.PublicKey", "ECDSA", 1)
				algorithm = strings.Replace(algorithm, "ed25519.PublicKey", "Ed25519", 1)
			} else {
				algorithm = "Public Key (PEM)"
			}
		} else if strings.Contains(block.Type, "CERTIFICATE") {
			cert, err := x509.ParseCertificate(block.Bytes)
			if err == nil {
				algorithm = cert.PublicKeyAlgorithm.String()
				if cert.SignatureAlgorithm.String() != "" {
					algorithm += " (" + cert.SignatureAlgorithm.String() + ")"
				}
				expirationDate = cert.NotAfter
				name = cert.Subject.CommonName
			} else {
				algorithm = "Certificate (X509)"
			}
		}
	} else {
		// Try parsing as SSH public key
		algorithm = "RSA-2048 (Probable SSH)"
	}

	c.JSON(http.StatusOK, gin.H{
		"algorithm":       algorithm,
		"expiration_date": expirationDate.Format(time.RFC3339),
		"name":            name,
	})
}

// UploadKeyDocument attaches a document to a key
func UploadKeyDocument(c *gin.Context) {
	id := c.Param("id")
	var key models.KeyMetadata
	if err := DB.First(&key, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Key not found"})
		return
	}

	file, err := c.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "No file uploaded"})
		return
	}

	os.MkdirAll("./uploads", os.ModePerm)
	fileName := fmt.Sprintf("./uploads/%d_%s", time.Now().Unix(), file.Filename)
	
	if err := c.SaveUploadedFile(file, fileName); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not save file"})
		return
	}

	publicPath := "/api/uploads/" + filepath.Base(fileName)
	if key.DocumentPaths == "" {
		key.DocumentPaths = publicPath
	} else {
		key.DocumentPaths = key.DocumentPaths + "," + publicPath
	}
	
	DB.Save(&key)
	c.JSON(http.StatusOK, key)
}

func AuthMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		tokenString := c.GetHeader("Authorization")
		if tokenString == "" {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
			c.Abort()
			return
		}
		
		token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
			return JwtSecret, nil
		})
		
		if err != nil || !token.Valid {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
			c.Abort()
			return
		}

		if claims, ok := token.Claims.(jwt.MapClaims); ok && token.Valid {
			c.Set("role", claims["role"])
			c.Set("user_id", claims["user_id"])
		}
		c.Next()
	}
}

func RoleMiddleware(roles ...string) gin.HandlerFunc {
	return func(c *gin.Context) {
		userRole, exists := c.Get("role")
		if !exists {
			c.JSON(http.StatusForbidden, gin.H{"error": "Forbidden"})
			c.Abort()
			return
		}
		
		valid := false
		for _, r := range roles {
			if r == userRole {
				valid = true
				break
			}
		}
		if !valid {
			c.JSON(http.StatusForbidden, gin.H{"error": "Forbidden - Insufficient privileges"})
			c.Abort()
			return
		}
		c.Next()
	}
}

// Team Handlers
func GetTeams(c *gin.Context) {
	var teams []models.Team
	DB.Find(&teams)
	c.JSON(http.StatusOK, teams)
}

func GetTeamByID(c *gin.Context) {
	id := c.Param("id")
	var team models.Team
	if err := DB.First(&team, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Team not found"})
		return
	}

	var members []models.User
	DB.Where("team_id = ?", team.ID).Find(&members)
	for i := range members {
		members[i].Password = ""
	}

	var keys []models.KeyMetadata
	DB.Where("responsible_team = ?", team.Name).Find(&keys)

	c.JSON(http.StatusOK, gin.H{
		"team":    team,
		"members": members,
		"keys":    keys,
	})
}


func CreateTeam(c *gin.Context) {
	var team models.Team
	if err := c.ShouldBindJSON(&team); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := DB.Create(&team).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create team"})
		return
	}
	c.JSON(http.StatusOK, team)
}

func UpdateTeam(c *gin.Context) {
	id := c.Param("id")
	var team models.Team
	if err := DB.First(&team, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Team not found"})
		return
	}
	var input struct {
		Name        string `json:"name"`
		Description string `json:"description"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if input.Name != "" {
		team.Name = input.Name
	}
	team.Description = input.Description
	DB.Save(&team)
	c.JSON(http.StatusOK, team)
}

func DeleteTeam(c *gin.Context) {
	id := c.Param("id")
	var team models.Team
	if err := DB.First(&team, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Team not found"})
		return
	}
	// On nullify tous les users de cette team (ou onDelete SET NULL via GORM)
	DB.Model(&models.User{}).Where("team_id = ?", id).Update("team_id", nil)
	DB.Delete(&team)
	c.JSON(http.StatusOK, gin.H{"message": "Team deleted"})
}

// User Handlers
func GetUsers(c *gin.Context) {
	role, _ := c.Get("role")
	var users []models.User
	
	if role == "admin" {
		DB.Preload("Team").Find(&users)
	} else if role == "manager" {
		// Manager sees only users in their team
		userIdFloat, _ := c.Get("user_id")
		var me models.User
		if err := DB.First(&me, uint(userIdFloat.(float64))).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "User context lost"})
			return
		}
		if me.TeamID == nil {
			DB.Preload("Team").Where("id = ?", me.ID).Find(&users)
		} else {
			DB.Preload("Team").Where("team_id = ?", *me.TeamID).Find(&users)
		}
	} else {
		c.JSON(http.StatusForbidden, gin.H{"error": "Only admins and managers can view users"})
		return
	}
	
	for i := range users {
		users[i].Password = ""
	}
	c.JSON(http.StatusOK, users)
}

func CreateUser(c *gin.Context) {
	role, _ := c.Get("role")
	if role != "admin" && role != "manager" {
		c.JSON(http.StatusForbidden, gin.H{"error": "Forbidden"})
		return
	}

	var input struct {
		Username string `json:"username" binding:"required"`
		Password string `json:"password" binding:"required"`
		Role     string `json:"role"`
		TeamID   *uint  `json:"team_id"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if role == "manager" {
		userIdFloat, _ := c.Get("user_id")
		var me models.User
		DB.First(&me, uint(userIdFloat.(float64)))
		
		input.Role = "user"
		input.TeamID = me.TeamID
		if me.TeamID == nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Manager has no team assigned"})
			return
		}
	}

	hash, _ := bcrypt.GenerateFromPassword([]byte(input.Password), bcrypt.DefaultCost)
	newUser := models.User{
		Username: input.Username, 
		Password: string(hash),
		Role: input.Role,
		TeamID: input.TeamID,
	}
	if newUser.Role == "" {
		newUser.Role = "user"
	}

	if err := DB.Create(&newUser).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create user"})
		return
	}
	newUser.Password = ""
	c.JSON(http.StatusOK, newUser)
}

// UpdateUser - Update someone's role and team
func UpdateUser(c *gin.Context) {
	id := c.Param("id")
	var user models.User
	if err := DB.First(&user, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}

	actorRole, _ := c.Get("role")
	if actorRole == "manager" {
		userIdFloat, _ := c.Get("user_id")
		var me models.User
		DB.First(&me, uint(userIdFloat.(float64)))
		if me.TeamID == nil || user.TeamID == nil || *me.TeamID != *user.TeamID {
			c.JSON(http.StatusForbidden, gin.H{"error": "Cannot manage users outside your team"})
			return
		}
	}

	var input struct {
		Role      string `json:"role"`
		TeamID    *uint  `json:"team_id"`
		ClearTeam bool   `json:"clear_team"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if input.Role != "" {
		if actorRole == "manager" && input.Role == "admin" {
			// Managers cannot create admins
		} else {
			user.Role = input.Role
		}
	}
	
	if actorRole == "admin" {
		if input.ClearTeam {
			user.TeamID = nil
		} else if input.TeamID != nil {
			user.TeamID = input.TeamID
		}
	}

	DB.Save(&user)
	user.Password = ""
	c.JSON(http.StatusOK, user)
}

func DeleteUser(c *gin.Context) {
	role, _ := c.Get("role")
	id := c.Param("id")
	var user models.User
	if err := DB.First(&user, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}

	userIdFloat, _ := c.Get("user_id")
	if uint(userIdFloat.(float64)) == user.ID {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Cannot delete yourself"})
		return
	}

	if role == "manager" {
		var me models.User
		DB.First(&me, uint(userIdFloat.(float64)))
		
		if me.TeamID == nil || user.TeamID == nil || *me.TeamID != *user.TeamID {
			c.JSON(http.StatusForbidden, gin.H{"error": "Cannot delete users outside your team"})
			return
		}
	}

	DB.Delete(&user)
	c.JSON(http.StatusOK, gin.H{"message": "User deleted"})
}

func ChangePassword(c *gin.Context) {
	userIdFloat, _ := c.Get("user_id")
	var user models.User
	if err := DB.First(&user, uint(userIdFloat.(float64))).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}

	var input struct {
		Current string `json:"current"`
		New     string `json:"new"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(input.Current)); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid current password"})
		return
	}

	hash, _ := bcrypt.GenerateFromPassword([]byte(input.New), bcrypt.DefaultCost)
	user.Password = string(hash)
	DB.Save(&user)

	c.JSON(http.StatusOK, gin.H{"message": "Password updated"})
}

func GetKeyOptionManagement(c *gin.Context) {
	var ops []models.KeyOption
	DB.Find(&ops)
	c.JSON(http.StatusOK, ops)
}

func CreateKeyOption(c *gin.Context) {
	var input models.KeyOption
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Check duplicates
	var existing models.KeyOption
	if err := DB.Where("type = ? AND value = ?", input.Type, input.Value).First(&existing).Error; err == nil {
		c.JSON(http.StatusConflict, gin.H{"error": "This reference already exists in the catalog"})
		return
	}

	DB.Create(&input)
	c.JSON(http.StatusOK, input)
}

func UpdateKeyOption(c *gin.Context) {
	id := c.Param("id")
	var option models.KeyOption
	if err := DB.First(&option, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Option not found"})
		return
	}
	
	var input models.KeyOption
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	
	// Check if update creates a duplicate
	var existing models.KeyOption
	if err := DB.Where("type = ? AND value = ? AND id != ?", option.Type, input.Value, id).First(&existing).Error; err == nil {
		c.JSON(http.StatusConflict, gin.H{"error": "This reference value already exists in the catalog"})
		return
	}
	
	DB.Model(&option).Updates(input)
	c.JSON(http.StatusOK, option)
}

func DeleteKeyOption(c *gin.Context) {
	id := c.Param("id")
	DB.Delete(&models.KeyOption{}, id)
	c.JSON(http.StatusOK, gin.H{"message": "Option deleted"})
}

func GetReferenceUsage(c *gin.Context) {
	refType := c.Query("type") // client (entity), app, loc
	value := c.Query("value")
	
	var keys []models.KeyMetadata
	query := DB.Model(&models.KeyMetadata{})
	
	if refType == "client" {
		query = query.Where("entity = ?", value)
	} else if refType == "app" {
		query = query.Where("application = ?", value)
	} else if refType == "loc" {
		query = query.Where("deployment_location = ?", value)
	} else {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid type"})
		return
	}
	
	query.Order("created_at desc").Find(&keys)
	c.JSON(http.StatusOK, keys)
}

func GetAppCustomers(c *gin.Context) {
	appName := c.Query("app")
	var customers []models.AppCustomer
	if appName != "" {
		DB.Where("application_name = ?", appName).Find(&customers)
	} else {
		DB.Find(&customers)
	}
	c.JSON(http.StatusOK, customers)
}

func SetAppCustomers(c *gin.Context) {
	var input struct {
		ApplicationName string   `json:"application_name" binding:"required"`
		Entities        []string `json:"entities"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	DB.Where("application_name = ?", input.ApplicationName).Delete(&models.AppCustomer{})
	for _, e := range input.Entities {
		if e == "" { continue }
		DB.Create(&models.AppCustomer{ApplicationName: input.ApplicationName, EntityName: e})
	}
	c.JSON(http.StatusOK, gin.H{"message": "Success"})
}

