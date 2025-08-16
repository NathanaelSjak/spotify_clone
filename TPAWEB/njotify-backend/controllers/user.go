package controllers

import (
	"encoding/base64"
	"encoding/json"
	"fmt"
	"net/http"
	"njotify-backend/cache"
	"njotify-backend/database"
	"njotify-backend/models"
	"njotify-backend/utils"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/go-redis/redis"
)

// var ctx = context.Background()

// GetUser retrieves user data
// func GetUser(c *gin.Context) {
// 	tokenString, err := c.Cookie("token")
// 	if err != nil {
// 		c.JSON(http.StatusUnauthorized, gin.H{"error": "Not logged in"})
// 		return
// 	}

// 	email, err := utils.VerifyJWT(tokenString)
// 	if err != nil {
// 		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
// 		return
// 	}

// 	var user models.User
// 	if err := database.DB.Where("email = ?", email).First(&user).Error; err != nil {
// 		c.JSON(http.StatusInternalServerError, gin.H{"error": "User not found"})
// 		return
// 	}

// 	c.Set("user", user)

//		c.JSON(http.StatusOK, gin.H{
//			"user": gin.H{
//				"email": user.Email,
//				"role":  user.Role,
//			},
//		})
//	}
func GetUser(c *gin.Context) {
	tokenString, err := c.Cookie("token")
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Not logged in"})
		return
	}

	email, err := utils.VerifyJWT(tokenString)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
		return
	}

	userCacheKey := fmt.Sprintf("user_profile:%s", email)

	cachedUserData, err := cache.RedisClient.Get(userCacheKey).Result()
	if err == redis.Nil {
		var user models.User
		if err := database.DB.Where("email = ?", email).First(&user).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "User not found"})
			return
		}

		userJSON, err := json.Marshal(user)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to serialize user data"})
			return
		}

		err = cache.RedisClient.Set(userCacheKey, userJSON, 24*time.Hour).Err()
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to cache user profile"})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"user": gin.H{
				"email": user.Email,
				"role":  user.Role,
			},
		})
		return
	} else if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve user from cache"})
		return
	}

	var cachedUser models.User
	err = json.Unmarshal([]byte(cachedUserData), &cachedUser)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to deserialize cached user data"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"user": gin.H{
			"email": cachedUser.Email,
			"role":  cachedUser.Role,
		},
	})
}

func SubmitVerification(c *gin.Context) {
	tokenString, err := c.Cookie("token")
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Not logged in"})
		return
	}

	email, err := utils.VerifyJWT(tokenString)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
		return
	}

	var user models.User
	if err := database.DB.Where("email = ?", email).First(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "User not found"})
		return
	}

	if user.VerifiedArtist == 1 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "You are already a verified artist"})
		return
	}

	if user.VerificationSubmitted {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Verification request already submitted"})
		return
	}

	artistDesc := c.PostForm("artistDesc")
	file, err := c.FormFile("banner")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Banner image is required"})
		return
	}

	bannerFileName := fmt.Sprintf("banners/%d_%s", user.Id, file.Filename)
	if err := c.SaveUploadedFile(file, bannerFileName); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save banner image"})
		return
	}

	user.ArtistDesc = artistDesc
	user.BannerImage = []byte(bannerFileName)
	user.VerificationSubmitted = true

	if err := database.DB.Save(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update user details"})
		return
	}

	if err := cache.RedisClient.Del("verification_requests").Err(); err != nil {
		fmt.Println("Failed to invalidate cache:", err)
	}

	c.JSON(http.StatusOK, gin.H{"message": "Verification request submitted successfully"})
}

func GetVerificationRequests(c *gin.Context) {
	cachedData, err := cache.RedisClient.Get("verification_requests").Result()
	if err == redis.Nil {
		var users []models.User
		if err := database.DB.Where("verification_submitted = ?", true).Find(&users).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch verification requests"})
			return
		}

		usersJSON, err := json.Marshal(users)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to serialize verification requests"})
			return
		}

		if err := cache.RedisClient.Set("verification_requests", usersJSON, time.Hour).Err(); err != nil {
			fmt.Println("Failed to cache verification requests:", err)
		}

		c.JSON(http.StatusOK, gin.H{"users": users})
		return
	} else if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve verification requests from cache"})
		return
	}

	var cachedUsers []models.User
	if err := json.Unmarshal([]byte(cachedData), &cachedUsers); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to deserialize cached verification requests"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"users": cachedUsers})
}

func AcceptVerification(c *gin.Context) {
	var input struct {
		UserID uint `json:"userId"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid input"})
		return
	}

	var user models.User
	if err := database.DB.Where("id = ?", input.UserID).First(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "User not found"})
		return
	}

	user.VerifiedArtist = 1
	user.VerificationSubmitted = false
	user.Role = "Artist"

	if err := database.DB.Save(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update user status"})
		return
	}

	if err := cache.RedisClient.Del("verification_requests").Err(); err != nil {
		fmt.Println("Failed to invalidate cache:", err)
	}

	c.JSON(http.StatusOK, gin.H{"message": "User verified successfully"})
}

func RejectVerification(c *gin.Context) {
	var input struct {
		UserID uint `json:"userId"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid input"})
		return
	}

	var user models.User
	if err := database.DB.Where("id = ?", input.UserID).First(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "User not found"})
		return
	}

	user.VerificationSubmitted = false

	if err := database.DB.Save(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update user status"})
		return
	}

	if err := cache.RedisClient.Del("verification_requests").Err(); err != nil {
		fmt.Println("Failed to invalidate cache:", err)
	}

	c.JSON(http.StatusOK, gin.H{"message": "User verification request rejected"})
}

func GetProfileDetails(c *gin.Context) {
	// email := "nathanael.sjaklif@gmail.com"

	tokenString, err := c.Cookie("token")
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Not logged in"})
		return
	}

	email, err := utils.VerifyJWT(tokenString)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
		return
	}
	var userProfile models.User
	if err := database.DB.Where("email = ?", email).First(&userProfile).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch user details"})
		return
	}

	profilePicture := ""
	if userProfile.ProfilePicture != nil {
		profilePicture = base64.StdEncoding.EncodeToString(userProfile.ProfilePicture)
	} else {
		profilePicture = "testpfp.jpg"
	}

	var userPlaylists []models.Playlist
	if err := database.DB.Where("user_email = ?", email).Find(&userPlaylists).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch user playlists"})
		return
	}

	playlists := make([]gin.H, len(userPlaylists))
	for i, playlist := range userPlaylists {
		playlists[i] = gin.H{
			"id":          playlist.Id,
			"name":        playlist.Title,
			"img":         base64.StdEncoding.EncodeToString(playlist.PlaylistImage),
			"description": playlist.Description,
		}
	}

	var user models.User
	if err := database.DB.Where("email = ?", email).First(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "User not found"})
		return
	}

	followersCount, err := user.GetFollowers(database.DB)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get followers count"})
		return
	}

	followingCount, err := user.GetFollowing(database.DB)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get following count"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"profileImage":    profilePicture,
		"name":            userProfile.Email,
		"followingCount":  followingCount,
		"followersCount":  followersCount,
		"publicPlaylists": playlists,
	})
}

func UpdateProfilePicture(c *gin.Context) {
	tokenString, err := c.Cookie("token")
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Not logged in"})
		return
	}

	email, err := utils.VerifyJWT(tokenString)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
		return
	}

	var userProfile models.User
	if err := database.DB.Where("email = ?", email).First(&userProfile).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch user details"})
		return
	}

	file, err := c.FormFile("profile_picture")
	if err == nil {
		imageFile, err := file.Open()
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to open image file"})
			return
		}
		defer imageFile.Close()

		imageBytes := make([]byte, file.Size)
		_, err = imageFile.Read(imageBytes)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to read image file"})
			return
		}
		userProfile.ProfilePicture = imageBytes
	}

	if err := database.DB.Save(&userProfile).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update user profile picture"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Profile picture updated successfully"})
}

func GetUserDetails(c *gin.Context) {
	tokenString, err := c.Cookie("token")
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Not logged in"})
		return
	}

	email, err := utils.VerifyJWT(tokenString)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
		return
	}

	var user models.User
	if err := database.DB.Where("email = ?", email).First(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "User not found"})
		return
	}

	var albums []models.Album
	if err := database.DB.Where("user_email = ?", email).Find(&albums).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch albums"})
		return
	}

	profilePicture := ""
	if user.ProfilePicture != nil {
		profilePicture = base64.StdEncoding.EncodeToString(user.ProfilePicture)
	}
	bannerImage := ""
	if user.BannerImage != nil {
		bannerImage = base64.StdEncoding.EncodeToString(user.BannerImage)
	}

	albumResponse := make([]gin.H, len(albums))
	for i, album := range albums {
		albumResponse[i] = gin.H{
			"id":   album.Id,
			"name": album.AlbumName,
			"type": album.AlbumType,
			"year": "2024",
			"img":  base64.StdEncoding.EncodeToString(album.AlbumImage),
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"profileImage": profilePicture,
		"bannerImage":  bannerImage,
		"name":         user.Email,
		"albums":       albumResponse,
	})
}

// func UpdateUserProfile(c *gin.Context) {
// 	tokenString, err := c.Cookie("token")
// 	if err != nil {
// 		c.JSON(http.StatusUnauthorized, gin.H{"error": "Not logged in"})
// 		return
// 	}

// 	// Verify JWT and extract email from the token
// 	email, err := utils.VerifyJWT(tokenString)
// 	if err != nil {
// 		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
// 		return
// 	}

// 	var input struct {
// 		Email   string `json:"email" binding:"required,email"`
// 		Gender  string `json:"gender" binding:"required"`
// 		Dob     string `json:"dob" binding:"required"`
// 		Country string `json:"country" binding:"required"`
// 	}

// 	if err := c.ShouldBindJSON(&input); err != nil {
// 		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
// 		return
// 	}

// 	// Find the user by email extracted from token
// 	var user models.User
// 	if err := database.DB.Where("email = ?", email).First(&user).Error; err != nil {
// 		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
// 		return
// 	}

// 	// Update user details
// 	user.Email = input.Email
// 	user.Gender = input.Gender
// 	user.Dob = input.Dob
// 	user.Country = input.Country

// 	// Save updated user profile to the database
// 	if err := database.DB.Save(&user).Error; err != nil {
// 		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update user"})
// 		return
// 	}

// 	c.JSON(http.StatusOK, gin.H{"message": "Profile updated successfully!"})
// }

func UpdateUserProfile(c *gin.Context) {
	tokenString, err := c.Cookie("token")
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Not logged in"})
		return
	}

	email, err := utils.VerifyJWT(tokenString)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
		return
	}

	var input struct {
		Email   string `json:"email" binding:"required,email"`
		Gender  string `json:"gender" binding:"required"`
		Dob     string `json:"dob" binding:"required"`
		Country string `json:"country" binding:"required"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var user models.User
	if err := database.DB.Where("email = ?", email).First(&user).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}

	user.Email = input.Email
	user.Gender = input.Gender
	user.Dob = input.Dob
	user.Country = input.Country

	if err := database.DB.Save(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update user"})
		return
	}

	userCacheKey := fmt.Sprintf("user_profile:%s", email)
	err = cache.RedisClient.Del(userCacheKey).Err()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to invalidate cache"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Profile updated successfully!"})
}
func GetUserProfile(c *gin.Context) {
	tokenString, err := c.Cookie("token")
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Not logged in"})
		return
	}

	email, err := utils.VerifyJWT(tokenString)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
		return
	}

	var user models.User
	if err := database.DB.Where("email = ?", email).First(&user).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"id":      user.Id,
		"email":   user.Email,
		"gender":  user.Gender,
		"dob":     user.Dob,
		"country": user.Country,
	})
}

func GetProfilePicture(c *gin.Context) {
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

	profilePictureBase64 := base64.StdEncoding.EncodeToString(user.ProfilePicture)

	c.JSON(http.StatusOK, gin.H{
		"profileImage": profilePictureBase64,
	})
}

func getUserID(c *gin.Context) (string, error) {
	tokenString, err := c.Cookie("token")
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Not logged in"})
		return "", err
	}

	userID, err := utils.VerifyJWT(tokenString)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
		return "", err
	}

	return userID, nil
}
