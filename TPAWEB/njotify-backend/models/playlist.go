package models

type Playlist struct {
	Id            uint    `gorm:"primary_key"`
	Title         string  `gorm:"type:varchar(255)"`
	Description   string  `gorm:"type:varchar(255)"`
	UserEmail     string  `gorm:"not null;type:varchar(255)"`
	User          User    `gorm:"foreignKey:UserEmail;references:Email"`
	Musics        []Music `gorm:"many2many:playlist_musics;"`
	PlaylistImage []byte  `gorm:"type:bytea"`
}
