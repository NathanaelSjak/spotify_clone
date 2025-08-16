package models

type Album struct {
	Id         uint    `gorm:"primary_key"`
	AlbumName  string  `gorm:"type:varchar(255)"`
	AlbumType  string  `gorm:"type:varchar(255)"`
	AlbumImage []byte  `gorm:"type:bytea"`
	UserEmail  string  `gorm:"not null;type:varchar(255)"`
	User       User    `gorm:"foreignKey:UserEmail;references:Email"`
	Musics     []Music `gorm:"foreignKey:AlbumID"`
}
