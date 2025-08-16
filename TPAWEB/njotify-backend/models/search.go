package models

import (
	"time"
)

type RecentSearch struct {
	ID        uint      `gorm:"primaryKey"`
	UserID    uint      `gorm:"not null;index"`
	ItemType  string    `gorm:"type:varchar(50);not null"`
	ItemID    uint      `gorm:"not null"`
	CreatedAt time.Time `gorm:"autoCreateTime"`
}
