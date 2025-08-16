package models

type User struct {
	Id                    uint       `gorm:"primary_key"`
	Email                 string     `gorm:"type:varchar(255);unique;not null"`
	PasswordHash          string     `gorm:"type:varchar(255)"`
	Gender                string     `gorm:"type:varchar(255)"`
	Status                string     `gorm:"type:varchar(255)"`
	Role                  string     `gorm:"type:varchar(255)"`
	Dob                   string     `gorm:"type:varchar(255)"`
	Country               string     `gorm:"type:varchar(255)"`
	VerifiedArtist        int        `gorm:"type:int"`
	BannerImage           []byte     `gorm:"type:bytea"`
	ArtistDesc            string     `gorm:"type:varchar(255)"`
	Playlists             []Playlist `gorm:"foreignKey:UserEmail;references:Email"`
	Albums                []Album    `gorm:"foreignKey:UserEmail;references:Email"`
	VerificationSubmitted bool       `gorm:"type:bool;default:false"`
	ProfilePicture        []byte     `gorm:"type:bytea"`
}
