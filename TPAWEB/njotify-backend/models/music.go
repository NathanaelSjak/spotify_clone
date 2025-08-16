package models

type Music struct {
	Id        uint       `gorm:"primary_key"`
	Title     string     `gorm:"type:varchar(255)"`
	Duration  int        `gorm:"type:int"`
	Audio     []byte     `gorm:"type:bytea"`
	AlbumID   uint       `gorm:"index"`
	Viewer    int        `gorm:"type:int"`
	Album     Album      `gorm:"foreignkey:AlbumID"`
	Playlists []Playlist `gorm:"many2many:playlist_musics;"`
}
