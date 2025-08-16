package models

type PlaylistSong struct {
	PlaylistID int `gorm:"primaryKey"`
	MusicID    int `gorm:"primaryKey" gorm:"column:music_id"`
}

func (PlaylistSong) TableName() string {
	return "playlist_musics"
}
