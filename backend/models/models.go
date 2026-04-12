package models

import (
	"crypto/aes"
	"crypto/cipher"
	"crypto/rand"
	"encoding/base64"
	"io"
	"os"
	"strings"
	"time"

	"gorm.io/gorm"
)

var secretKey = []byte(os.Getenv("AES_SECRET_KEY"))

func init() {
	if len(secretKey) == 0 {
		secretKey = []byte("super_secret_encryption_key_123!") // 32 bytes for AES-256
	}
}

func encrypt(text string) string {
	if text == "" { return "" }
	block, err := aes.NewCipher(secretKey)
	if err != nil { return text }
	ciphertext := make([]byte, aes.BlockSize+len(text))
	iv := ciphertext[:aes.BlockSize]
	if _, err := io.ReadFull(rand.Reader, iv); err != nil { return text }
	stream := cipher.NewCFBEncrypter(block, iv)
	stream.XORKeyStream(ciphertext[aes.BlockSize:], []byte(text))
	return base64.StdEncoding.EncodeToString(ciphertext)
}

func decrypt(cryptoText string) string {
	if cryptoText == "" { return "" }
	ciphertext, _ := base64.StdEncoding.DecodeString(cryptoText)
	block, err := aes.NewCipher(secretKey)
	if err != nil || len(ciphertext) < aes.BlockSize { return cryptoText }
	iv := ciphertext[:aes.BlockSize]
	ciphertext = ciphertext[aes.BlockSize:]
	stream := cipher.NewCFBDecrypter(block, iv)
	stream.XORKeyStream(ciphertext, ciphertext)
	return string(ciphertext)
}

type Team struct {
	ID          uint      `gorm:"primaryKey" json:"id"`
	Name        string    `gorm:"type:varchar(255);uniqueIndex;not null" json:"name"`
	Description string    `json:"description"`
	CreatedAt   time.Time `json:"created_at"`
}

type User struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	Username  string    `gorm:"type:varchar(255);uniqueIndex;not null" json:"username"`
	Password  string    `gorm:"not null" json:"-"`
	Role      string    `gorm:"default:'user'" json:"role"`
	TeamID    *uint     `json:"team_id"`
	Team      *Team     `gorm:"foreignKey:TeamID" json:"team"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type KeyMetadata struct {
	ID                 uint       `gorm:"primaryKey" json:"id"`
	Category           string     `gorm:"default:'Key'" json:"category"` // Key or Certificate
	Subtype            string     `json:"subtype"` // Private, Public...
	Name               string     `gorm:"not null" json:"name"`
	Application        string     `json:"application"`
	GenerationMethod   string     `json:"generation_method"`
	Algorithm          string     `json:"algorithm"`
	CreationDate       time.Time  `json:"creation_date"`
	ExpirationDate     time.Time  `json:"expiration_date"`
	RenewalProcedure   string     `json:"renewal_procedure"`
	ResponsibleTeam    string     `json:"responsible_team"`
	DeploymentLocation string    `json:"deployment_location"`
	Status             string     `gorm:"default:'Active'" json:"status"` // Active, Archived
	AdditionalNotes    string     `gorm:"type:longtext" json:"additional_notes"`
	DocumentPaths      string     `gorm:"type:longtext" json:"document_paths"`
	PreviousKeyID      *uint      `json:"previous_key_id"`
	Associations     []AssetAssociation `gorm:"foreignKey:AssetID" json:"associations"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type AssetAssociation struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	AssetID   uint      `gorm:"index" json:"asset_id"`
	Entity    string    `json:"entity"`
	Role      string    `json:"role"` // Impacted, Responsible, Provider, etc.
	CreatedAt time.Time `json:"created_at"`
}

type AppCustomer struct {
	ID              uint   `gorm:"primaryKey" json:"id"`
	ApplicationName string `gorm:"index" json:"application_name"`
	EntityName      string `json:"entity_name"`
}

func (k *KeyMetadata) encryptFields() {
	if !strings.HasPrefix(k.AdditionalNotes, "ENC:") && k.AdditionalNotes != "" {
		k.AdditionalNotes = "ENC:" + encrypt(k.AdditionalNotes)
	}
	if !strings.HasPrefix(k.RenewalProcedure, "ENC:") && k.RenewalProcedure != "" {
		k.RenewalProcedure = "ENC:" + encrypt(k.RenewalProcedure)
	}
	if !strings.HasPrefix(k.GenerationMethod, "ENC:") && k.GenerationMethod != "" {
		k.GenerationMethod = "ENC:" + encrypt(k.GenerationMethod)
	}
}

func (k *KeyMetadata) decryptFields() {
	if strings.HasPrefix(k.AdditionalNotes, "ENC:") {
		k.AdditionalNotes = decrypt(strings.TrimPrefix(k.AdditionalNotes, "ENC:"))
	}
	if strings.HasPrefix(k.RenewalProcedure, "ENC:") {
		k.RenewalProcedure = decrypt(strings.TrimPrefix(k.RenewalProcedure, "ENC:"))
	}
	if strings.HasPrefix(k.GenerationMethod, "ENC:") {
		k.GenerationMethod = decrypt(strings.TrimPrefix(k.GenerationMethod, "ENC:"))
	}
}

func (k *KeyMetadata) BeforeSave(tx *gorm.DB) (err error) {
	k.encryptFields()
	return nil
}

func (k *KeyMetadata) AfterFind(tx *gorm.DB) (err error) {
	k.decryptFields()
	return nil
}

func (k *KeyMetadata) AfterSave(tx *gorm.DB) (err error) {
	k.decryptFields() // ensure struct remains decrypted in memory after saving
	return nil
}

type KeyOption struct {
	ID         uint   `gorm:"primaryKey" json:"id"`
	Type       string `gorm:"type:varchar(50);uniqueIndex:idx_type_value;not null" json:"type"` // "client", "app", "loc"
	Value      string `gorm:"type:varchar(255);uniqueIndex:idx_type_value;not null" json:"value"`
	EntityType string `json:"entity_type"` // For "client" type: Client, Tier, etc.
}

