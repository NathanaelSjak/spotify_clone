package models

import (
	"time"

	"gorm.io/gorm"
)

type Song struct {
	gorm.Model
	Title       string `gorm:"size:255;not null"`
	Artist      string `gorm:"size:255;not null"`
	Album       string `gorm:"size:255"`
	Duration    int
	Genre       string `gorm:"size:100"`
	ReleaseDate time.Time
	AudioFile   string `gorm:"size:255"`
	Playlists   []PlaylistSong
}
