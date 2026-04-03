package models

import (
	"time"
	"gorm.io/gorm"
)

type User struct {
	gorm.Model
	Username string `gorm:"uniqueIndex;size:191;not null" json:"username"`
	Password string `gorm:"size:255;not null" json:"-"` // Never expose password
	Role     string `gorm:"size:50;default:user" json:"role"` // 'admin' or 'user'
}

type Key struct {
	gorm.Model
	Name               string    `json:"name"`
	Label              string    `json:"label"` // User-friendly identifier
	Client            string    `json:"client"`
	Entity            string    `json:"entity"`
	CreationDate      time.Time `json:"creation_date"`
	ExpiryDate        time.Time `json:"expiry_date"`
	RenewalProcedure  string    `json:"renewal_procedure" gorm:"type:text"`
	Team              string    `json:"team"`
	DeploymentLocation string    `json:"deployment_location"`
	Algorithm         string    `json:"algorithm"`
	Status            string    `json:"status" gorm:"default:active"` // active, archived, expired
	
	// Traceability
	PreviousKeyID *uint `json:"previous_key_id"`
	PreviousKey   *Key  `json:"previous_key" gorm:"foreignKey:PreviousKeyID"`
}

type Alert struct {
	gorm.Model
	KeyID      uint      `json:"key_id"`
	Key        Key       `json:"key"`
	Type       string    `json:"type"` // J-30, J-7, J-1
	Status     string    `json:"status" gorm:"default:pending"` // pending, sent
	NotifyAt   time.Time `json:"notify_at"`
}

type Team struct {
	gorm.Model
	Name string `gorm:"uniqueIndex;size:191;not null" json:"name"`
}

type Location struct {
	gorm.Model
	Name string `gorm:"uniqueIndex;size:191;not null" json:"name"`
}

type Client struct {
	gorm.Model
	Name string `gorm:"uniqueIndex;size:191;not null" json:"name"`
}

type Project struct {
	gorm.Model
	Name string `gorm:"uniqueIndex;size:191;not null" json:"name"`
}
