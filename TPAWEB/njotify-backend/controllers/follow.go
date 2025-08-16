package controllers

import (
	"fmt"
	"net/http"
	"njotify-backend/database"
	"njotify-backend/models"
	"njotify-backend/utils"
	"time"

	"github.com/gin-gonic/gin"
)

func FollowArtist(c *gin.Context) {
	tokenString, err := c.Cookie("token")
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Not logged in"})
		return
	}

	userEmail, err := utils.VerifyJWT(tokenString)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
		return
	}

	var user models.User
	if err := database.DB.Where("email = ?", userEmail).First(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "User not found"})
		return
	}

	followeeID := c.Param("id")
	var followee models.User
	if err := database.DB.Where("id = ?", followeeID).First(&followee).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Artist not found"})
		return
	}

	var existingFollow models.Follow
	if err := database.DB.Where("follower_id = ? AND followee_id = ?", user.Id, followee.Id).First(&existingFollow).Error; err == nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Already following this artist"})
		return
	}

	follow := models.Follow{
		FollowerID: user.Id,
		FolloweeID: followee.Id,
		CreatedAt:  time.Now(),
	}

	if err := database.DB.Create(&follow).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to follow artist"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Successfully followed artist"})
}

func UnfollowArtist(c *gin.Context) {
	tokenString, err := c.Cookie("token")
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Not logged in"})
		return
	}

	userEmail, err := utils.VerifyJWT(tokenString)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
		return
	}

	var user models.User
	if err := database.DB.Where("email = ?", userEmail).First(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "User not found"})
		return
	}

	followeeID := c.Param("id")

	var followeeIDUint uint
	if _, err := fmt.Sscanf(followeeID, "%d", &followeeIDUint); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid followee ID"})
		return
	}

	fmt.Printf("Unfollowing: user ID = %d, followee ID = %d\n", user.Id, followeeIDUint)

	if err := database.DB.Where("follower_id = ? AND followee_id = ?", user.Id, followeeIDUint).Delete(&models.Follow{}).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to unfollow artist"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Successfully unfollowed artist"})
}

func CheckFollowStatus(c *gin.Context) {
	tokenString, err := c.Cookie("token")
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Not logged in"})
		return
	}

	userEmail, err := utils.VerifyJWT(tokenString)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
		return
	}

	var user models.User
	if err := database.DB.Where("email = ?", userEmail).First(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "User not found"})
		return
	}

	followeeID := c.Param("id")

	var follow models.Follow
	if err := database.DB.Where("follower_id = ? AND followee_id = ?", user.Id, followeeID).First(&follow).Error; err != nil {
		c.JSON(http.StatusOK, gin.H{"isFollowing": false})
		return
	}

	c.JSON(http.StatusOK, gin.H{"isFollowing": true})
}

func GetFollowers(c *gin.Context) {
	tokenString, err := c.Cookie("token")
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Not logged in"})
		return
	}

	userEmail, err := utils.VerifyJWT(tokenString)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
		return
	}

	var user models.User
	if err := database.DB.Where("email = ?", userEmail).First(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "User not found"})
		return
	}

	var followers []models.User
	if err := database.DB.Table("follows").
		Select("users.id, users.email, users.profile_picture, users.email AS name").
		Joins("join users on follows.follower_id = users.id").
		Where("follows.followee_id = ?", user.Id).
		Scan(&followers).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve followers"})
		return
	}

	c.JSON(http.StatusOK, followers)
}

func GetFollowing(c *gin.Context) {
	tokenString, err := c.Cookie("token")
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Not logged in"})
		return
	}

	userEmail, err := utils.VerifyJWT(tokenString)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
		return
	}

	var user models.User
	if err := database.DB.Where("email = ?", userEmail).First(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "User not found"})
		return
	}

	var following []models.User
	if err := database.DB.Table("follows").
		Select("users.id, users.email, users.profile_picture, users.email AS name").
		Joins("join users on follows.followee_id = users.id").
		Where("follows.follower_id = ?", user.Id).
		Scan(&following).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve following"})
		return
	}

	c.JSON(http.StatusOK, following)
}
