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

// type TrackInput struct {
// 	Title string `json:"title" binding:"required"`
// 	Audio string `json:"audio" binding:"required"` // Base64 encoded string
// }

// func CreateAlbum(c *gin.Context) {
// 	var input struct {
// 		AlbumName  string       `json:"album_name" binding:"required"`
// 		AlbumType  string       `json:"album_type" binding:"required"`
// 		AlbumImage string       `json:"album_image" binding:"required"` // Base64 encoded string
// 		Tracks     []TrackInput `json:"tracks" binding:"required,dive"`
// 	}

// 	if err := c.ShouldBindJSON(&input); err != nil {
// 		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
// 		return
// 	}

// 	tokenStr, err := c.Cookie("token")
// 	if err != nil {
// 		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
// 		return
// 	}

// 	email, err := utils.VerifyJWT(tokenStr)
// 	if err != nil {
// 		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
// 		return
// 	}

// 	var user models.User
// 	if err := database.DB.Where("email = ?", email).First(&user).Error; err != nil {
// 		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not found"})
// 		return
// 	}

// 	albumImageBytes, err := base64.StdEncoding.DecodeString(input.AlbumImage)
// 	if err != nil {
// 		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to decode album image"})
// 		return
// 	}

// 	album := models.Album{
// 		AlbumName:  input.AlbumName,
// 		AlbumType:  input.AlbumType,
// 		AlbumImage: albumImageBytes,
// 		UserEmail:  email,
// 	}

// 	if err := database.DB.Create(&album).Error; err != nil {
// 		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create album"})
// 		return
// 	}

// 	for _, trackInput := range input.Tracks {
// 		audioBytes, err := base64.StdEncoding.DecodeString(trackInput.Audio)
// 		if err != nil {
// 			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to decode track audio"})
// 			return
// 		}

// 		duration, err := utils.GetMP3Duration(audioBytes)
// 		if err != nil {
// 			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to calculate track duration"})
// 			return
// 		}

// 		track := models.Music{
// 			Title:    trackInput.Title,
// 			Audio:    audioBytes,
// 			AlbumID:  album.Id,
// 			Duration: duration,
// 		}

// 		if err := database.DB.Create(&track).Error; err != nil {
// 			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create track"})
// 			return
// 		}
// 	}

// 	c.JSON(http.StatusOK, gin.H{"message": "Album and tracks created successfully"})
// }

// type AlbumResponse struct {
// 	Id         uint   `json:"id"`
// 	AlbumName  string `json:"album_name"`
// 	AlbumType  string `json:"album_type"`
// 	AlbumImage string `json:"album_image"` // Base64 encoded string
// }

// func GetAllAlbums(c *gin.Context) {
// 	var albums []models.Album
// 	if err := database.DB.Find(&albums).Error; err != nil {
// 		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve albums"})
// 		return
// 	}

// 	var albumResponses []AlbumResponse
// 	for _, album := range albums {
// 		albumResponses = append(albumResponses, AlbumResponse{
// 			Id:         album.Id,
// 			AlbumName:  album.AlbumName,
// 			AlbumType:  album.AlbumType,
// 			AlbumImage: base64.StdEncoding.EncodeToString(album.AlbumImage),
// 		})
// 	}

// 	c.JSON(http.StatusOK, albumResponses)
// }

// func GetAlbum(c *gin.Context) {
// 	id := c.Param("id")
// 	var album models.Album

// 	// Preload Musics and User relationships to get associated tracks and artist details
// 	if err := database.DB.Preload("Musics").Preload("User").First(&album, id).Error; err != nil {
// 		c.JSON(http.StatusNotFound, gin.H{"error": "Album not found"})
// 		return
// 	}

// 	var otherAlbums []models.Album

// 	// Fetch other albums by the same artist excluding the current album
// 	if err := database.DB.Where("user_email = ? AND id != ?", album.UserEmail, id).Find(&otherAlbums).Error; err != nil {
// 		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch other albums"})
// 		return
// 	}

// 	// Prepare tracks response
// 	tracks := make([]gin.H, len(album.Musics))
// 	for i, music := range album.Musics {
// 		tracks[i] = gin.H{
// 			"id":       music.Id,
// 			"title":    music.Title,
// 			"duration": music.Duration,
// 			"listens":  music.Viewer, // Include listens count if available
// 		}
// 	}

// 	// Prepare other albums response
// 	otherAlbumsJSON := make([]gin.H, len(otherAlbums))
// 	for i, otherAlbum := range otherAlbums {
// 		otherAlbumsJSON[i] = gin.H{
// 			"id":          otherAlbum.Id,
// 			"album_name":  otherAlbum.AlbumName,
// 			"album_image": base64.StdEncoding.EncodeToString(otherAlbum.AlbumImage),
// 		}
// 	}

// 	// Respond with album and artist details
// 	c.JSON(http.StatusOK, gin.H{
// 		"id":             album.Id,
// 		"album_name":     album.AlbumName,
// 		"album_type":     album.AlbumType,
// 		"album_image":    base64.StdEncoding.EncodeToString(album.AlbumImage),
// 		"artist":         album.User.Email, // Artist name or email
// 		"artist_id":      album.User.Id,    // Add artist_id from User
// 		"song_count":     len(album.Musics),
// 		"duration_count": calculateDuration(album.Musics), // Use a helper function to calculate duration
// 		"tracks":         tracks,
// 		"other_albums":   otherAlbumsJSON,
// 	})
// }

// // Helper function to calculate total duration from tracks
// func calculateDuration(musics []models.Music) string {
// 	totalDuration := 0
// 	for _, music := range musics {
// 		totalDuration += music.Duration // Assuming Duration is an integer representing seconds
// 	}
// 	hours := totalDuration / 3600
// 	minutes := (totalDuration % 3600) / 60
// 	seconds := totalDuration % 60
// 	return fmt.Sprintf("%02d:%02d:%02d", hours, minutes, seconds)
// }

// Global context for Redis operations
// var ctx = context.Background()

type TrackInput struct {
	Title string `json:"title" binding:"required"`
	Audio string `json:"audio" binding:"required"` // Base64 encoded string
}

func CreateAlbum(c *gin.Context) {
	var input struct {
		AlbumName  string       `json:"album_name" binding:"required"`
		AlbumType  string       `json:"album_type" binding:"required"`
		AlbumImage string       `json:"album_image" binding:"required"`
		Tracks     []TrackInput `json:"tracks" binding:"required,dive"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	tokenStr, err := c.Cookie("token")
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	email, err := utils.VerifyJWT(tokenStr)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	var user models.User
	if err := database.DB.Where("email = ?", email).First(&user).Error; err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not found"})
		return
	}

	albumImageBytes, err := base64.StdEncoding.DecodeString(input.AlbumImage)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to decode album image"})
		return
	}

	album := models.Album{
		AlbumName:  input.AlbumName,
		AlbumType:  input.AlbumType,
		AlbumImage: albumImageBytes,
		UserEmail:  email,
	}

	if err := database.DB.Create(&album).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create album"})
		return
	}

	for _, trackInput := range input.Tracks {
		audioBytes, err := base64.StdEncoding.DecodeString(trackInput.Audio)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to decode track audio"})
			return
		}

		duration, err := utils.GetMP3Duration(audioBytes)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to calculate track duration"})
			return
		}

		track := models.Music{
			Title:    trackInput.Title,
			Audio:    audioBytes,
			AlbumID:  album.Id,
			Duration: duration,
		}

		if err := database.DB.Create(&track).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create track"})
			return
		}
	}

	albumCacheKey := fmt.Sprintf("album:%d", album.Id)
	cache.RedisClient.Del(albumCacheKey)

	c.JSON(http.StatusOK, gin.H{"message": "Album and tracks created successfully"})
}

type AlbumResponse struct {
	Id         uint   `json:"id"`
	AlbumName  string `json:"album_name"`
	AlbumType  string `json:"album_type"`
	AlbumImage string `json:"album_image"`
}

func GetAllAlbums(c *gin.Context) {
	var albums []models.Album
	if err := database.DB.Find(&albums).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve albums"})
		return
	}

	var albumResponses []AlbumResponse
	for _, album := range albums {
		albumResponses = append(albumResponses, AlbumResponse{
			Id:         album.Id,
			AlbumName:  album.AlbumName,
			AlbumType:  album.AlbumType,
			AlbumImage: base64.StdEncoding.EncodeToString(album.AlbumImage),
		})
	}

	c.JSON(http.StatusOK, albumResponses)
}

func GetAlbum(c *gin.Context) {
	id := c.Param("id")
	albumCacheKey := fmt.Sprintf("album:%s", id)

	cachedAlbumData, err := cache.RedisClient.Get(albumCacheKey).Result()
	if err == redis.Nil {
		var album models.Album
		if err := database.DB.Preload("Musics").Preload("User").First(&album, id).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Album not found"})
			return
		}

		var otherAlbums []models.Album

		if err := database.DB.Where("user_email = ? AND id != ?", album.UserEmail, id).Find(&otherAlbums).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch other albums"})
			return
		}

		tracks := make([]gin.H, len(album.Musics))
		for i, music := range album.Musics {
			tracks[i] = gin.H{
				"id":       music.Id,
				"title":    music.Title,
				"duration": music.Duration,
				"listens":  music.Viewer,
			}
		}

		otherAlbumsJSON := make([]gin.H, len(otherAlbums))
		for i, otherAlbum := range otherAlbums {
			otherAlbumsJSON[i] = gin.H{
				"id":          otherAlbum.Id,
				"album_name":  otherAlbum.AlbumName,
				"album_image": base64.StdEncoding.EncodeToString(otherAlbum.AlbumImage),
			}
		}

		albumResponse := gin.H{
			"id":             album.Id,
			"album_name":     album.AlbumName,
			"album_type":     album.AlbumType,
			"album_image":    base64.StdEncoding.EncodeToString(album.AlbumImage),
			"artist":         album.User.Email,
			"artist_id":      album.User.Id,
			"song_count":     len(album.Musics),
			"duration_count": calculateDuration(album.Musics),
			"tracks":         tracks,
			"other_albums":   otherAlbumsJSON,
		}

		albumJSON, err := json.Marshal(albumResponse)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to serialize album data"})
			return
		}

		err = cache.RedisClient.Set(albumCacheKey, albumJSON, 24*time.Hour).Err()
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to cache album"})
			return
		}

		c.JSON(http.StatusOK, albumResponse)
		return
	} else if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve album from cache"})
		return
	}

	var cachedAlbum gin.H
	err = json.Unmarshal([]byte(cachedAlbumData), &cachedAlbum)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to deserialize cached album data"})
		return
	}

	c.JSON(http.StatusOK, cachedAlbum)
}

func calculateDuration(musics []models.Music) string {
	totalDuration := 0
	for _, music := range musics {
		totalDuration += music.Duration
	}
	hours := totalDuration / 3600
	minutes := (totalDuration % 3600) / 60
	seconds := totalDuration % 60
	return fmt.Sprintf("%02d:%02d:%02d", hours, minutes, seconds)
}
