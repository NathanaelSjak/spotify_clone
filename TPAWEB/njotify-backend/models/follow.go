package models

import (
	"time"

	"gorm.io/gorm"
)

type Follow struct {
	FollowerID uint      `gorm:"not null;index"`
	FolloweeID uint      `gorm:"not null;index"`
	CreatedAt  time.Time `gorm:"autoCreateTime"`
}

func (user *User) GetFollowers(db *gorm.DB) ([]User, error) {
	var followers []User
	err := db.Joins("JOIN follows ON follows.follower_id = users.id").Where("follows.followee_id = ?", user.Id).Find(&followers).Error
	return followers, err
}

func (user *User) GetFollowing(db *gorm.DB) ([]User, error) {
	var following []User
	err := db.Joins("JOIN follows ON follows.followee_id = users.id").Where("follows.follower_id = ?", user.Id).Find(&following).Error
	return following, err
}
