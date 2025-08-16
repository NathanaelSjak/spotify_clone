package controllers

import (
	"encoding/base64"
	"encoding/json"
	"fmt"
	"io/ioutil"
	"net/http"
	"njotify-backend/cache"
	"njotify-backend/database"
	"njotify-backend/models"
	"njotify-backend/utils"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/go-redis/redis"
)

// func CreatePlaylist(c *gin.Context) {
// 	token, err := c.Cookie("token")
// 	if err != nil {
// 		c.JSON(http.StatusUnauthorized, gin.H{"error": "Not logged in"})
// 		return
// 	}

// 	userEmail, err := utils.VerifyJWT(token)
// 	if err != nil {
// 		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
// 		return
// 	}

// 	var user models.User
// 	if err := database.DB.Where("email = ?", userEmail).First(&user).Error; err != nil {
// 		c.JSON(http.StatusInternalServerError, gin.H{"error": "User not found"})
// 		return
// 	}

// 	var input struct {
// 		Title       string `form:"title" binding:"required"`
// 		Description string `form:"description" binding:"required"`
// 	}

// 	if err := c.ShouldBind(&input); err != nil {
// 		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
// 		return
// 	}

// 	file, err := c.FormFile("playlist_image")
// 	if err != nil {
// 		c.JSON(http.StatusBadRequest, gin.H{"error": "Playlist image is required"})
// 		return
// 	}

// 	fileContent, err := file.Open()
// 	if err != nil {
// 		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to open playlist image"})
// 		return
// 	}
// 	defer fileContent.Close()

// 	imageBytes, err := ioutil.ReadAll(fileContent)
// 	if err != nil {
// 		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to read playlist image"})
// 		return
// 	}

// 	playlist := models.Playlist{
// 		Title:         input.Title,
// 		Description:   input.Description,
// 		UserEmail:     userEmail,
// 		PlaylistImage: imageBytes,
// 	}

// 	if err := database.DB.Create(&playlist).Error; err != nil {
// 		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create playlist"})
// 		return
// 	}

// 	c.JSON(http.StatusOK, gin.H{"message": "Playlist created successfully"})
// }

// func GetUserPlaylists(c *gin.Context) {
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

// 	var userPlaylists []models.Playlist
// 	if err := database.DB.Where("user_email = ?", email).Find(&userPlaylists).Error; err != nil {
// 		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch user playlists"})
// 		return
// 	}

// 	response := make([]gin.H, len(userPlaylists))
// 	for i, playlist := range userPlaylists {
// 		response[i] = gin.H{
// 			"id":             playlist.Id,
// 			"title":          playlist.Title,
// 			"description":    playlist.Description,
// 			"playlist_image": base64.StdEncoding.EncodeToString(playlist.PlaylistImage),
// 			"creator":        playlist.UserEmail,
// 		}
// 	}

// 	c.JSON(http.StatusOK, response)
// }

// func GetPlaylistImage(c *gin.Context) {
// 	playlistID := c.Param("id")

// 	if playlistID == "" {
// 		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid playlist ID"})
// 		return
// 	}

// 	var playlist models.Playlist
// 	if err := database.DB.Where("id = ?", playlistID).First(&playlist).Error; err != nil {
// 		c.JSON(http.StatusNotFound, gin.H{"error": "Playlist not found"})
// 		return
// 	}

// 	c.Writer.Header().Set("Content-Type", "image/jpeg")
// 	c.Writer.WriteHeader(http.StatusOK)
// 	c.Writer.Write(playlist.PlaylistImage)
// }

// func GetPlaylists(c *gin.Context) {
// 	var playlists []models.Playlist
// 	if err := database.DB.Find(&playlists).Error; err != nil {
// 		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch playlists"})
// 		return
// 	}

// 	response := make([]gin.H, len(playlists))
// 	for i, playlist := range playlists {
// 		response[i] = gin.H{
// 			"id":             playlist.Id,
// 			"title":          playlist.Title,
// 			"description":    playlist.Description,
// 			"playlist_image": base64.StdEncoding.EncodeToString(playlist.PlaylistImage),
// 			"creator":        playlist.UserEmail,
// 		}
// 	}

// 	c.JSON(http.StatusOK, response)
// }

// func GetPlaylist(c *gin.Context) {
// 	id := c.Param("id")
// 	var playlist models.Playlist
// 	if err := database.DB.Preload("Musics.Album").First(&playlist, id).Error; err != nil {
// 		c.JSON(http.StatusNotFound, gin.H{"error": "Playlist not found"})
// 		return
// 	}

// 	tracks := make([]gin.H, len(playlist.Musics))
// 	for i, music := range playlist.Musics {
// 		tracks[i] = gin.H{
// 			"id":       music.Id,
// 			"title":    music.Title,
// 			"artist":   music.Album.UserEmail,
// 			"album":    music.Album.AlbumName,
// 			"duration": music.Duration,
// 			"img":      base64.StdEncoding.EncodeToString(music.Album.AlbumImage),
// 		}
// 	}

// 	c.JSON(http.StatusOK, gin.H{
// 		"id":             playlist.Id,
// 		"title":          playlist.Title,
// 		"creator":        playlist.UserEmail,
// 		"song_count":     len(playlist.Musics),
// 		"playlist_image": base64.StdEncoding.EncodeToString(playlist.PlaylistImage),
// 		"tracks":         tracks,
// 	})
// }

// func AddTrackToPlaylist(c *gin.Context) {
// 	playlistIDStr := c.Param("id")
// 	playlistID, err := strconv.Atoi(playlistIDStr)
// 	if err != nil {
// 		fmt.Println("Invalid playlist ID:", playlistIDStr)
// 		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid playlist ID"})
// 		return
// 	}

// 	var input struct {
// 		MusicID int `json:"songId" binding:"required"`
// 	}

// 	if err := c.ShouldBindJSON(&input); err != nil {
// 		fmt.Println("Failed to bind JSON input:", err)
// 		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
// 		return
// 	}

// 	fmt.Println("Adding song to playlist:", playlistID, input.MusicID)

// 	playlistSong := models.PlaylistSong{
// 		PlaylistID: playlistID,
// 		MusicID:    input.MusicID,
// 	}

// 	if err := database.DB.Table("playlist_musics").Create(&playlistSong).Error; err != nil {
// 		fmt.Println("Failed to add song to playlist:", err)
// 		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to add song to playlist"})
// 		return
// 	}

// 	fmt.Println("Song added to playlist successfully")

// 	c.JSON(http.StatusOK, gin.H{"message": "Song added to playlist successfully"})
// }

// func DeleteSongFromPlaylist(c *gin.Context) {
// 	playlistID := c.Param("playlist_id")
// 	songID := c.Param("song_id")

// 	var playlistSong models.PlaylistSong
// 	if err := database.DB.Where("playlist_id = ? AND music_id = ?", playlistID, songID).First(&playlistSong).Error; err != nil {
// 		c.JSON(http.StatusNotFound, gin.H{"error": "Song not found in the playlist"})
// 		return
// 	}

// 	if err := database.DB.Delete(&playlistSong).Error; err != nil {
// 		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete song from playlist"})
// 		return
// 	}

// 	c.JSON(http.StatusOK, gin.H{"message": "Song deleted from playlist"})
// }

// func DeletePlaylist(c *gin.Context) {
// 	playlistID := c.Param("id")

// 	var playlist models.Playlist
// 	if err := database.DB.Where("id = ?", playlistID).First(&playlist).Error; err != nil {
// 		c.JSON(http.StatusNotFound, gin.H{"error": "Playlist not found"})
// 		return
// 	}

// 	if err := database.DB.Delete(&playlist).Error; err != nil {
// 		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete playlist"})
// 		return
// 	}

// 	c.JSON(http.StatusOK, gin.H{"message": "Playlist deleted successfully"})
// }

// var ctx = context.Background()

func CreatePlaylist(c *gin.Context) {
	token, err := c.Cookie("token")
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Not logged in"})
		return
	}

	userEmail, err := utils.VerifyJWT(token)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
		return
	}

	var user models.User
	if err := database.DB.Where("email = ?", userEmail).First(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "User not found"})
		return
	}

	var input struct {
		Title       string `form:"title" binding:"required"`
		Description string `form:"description" binding:"required"`
	}

	if err := c.ShouldBind(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	file, err := c.FormFile("playlist_image")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Playlist image is required"})
		return
	}

	fileContent, err := file.Open()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to open playlist image"})
		return
	}
	defer fileContent.Close()

	imageBytes, err := ioutil.ReadAll(fileContent)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to read playlist image"})
		return
	}

	playlist := models.Playlist{
		Title:         input.Title,
		Description:   input.Description,
		UserEmail:     userEmail,
		PlaylistImage: imageBytes,
	}

	if err := database.DB.Create(&playlist).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create playlist"})
		return
	}

	playlistCacheKey := fmt.Sprintf("playlist:%d", playlist.Id)
	cache.RedisClient.Del(playlistCacheKey)

	c.JSON(http.StatusOK, gin.H{"message": "Playlist created successfully"})
}

func GetPlaylist(c *gin.Context) {
	id := c.Param("id")
	playlistCacheKey := fmt.Sprintf("playlist:%s", id)

	cachedPlaylistData, err := cache.RedisClient.Get(playlistCacheKey).Result()
	if err == redis.Nil {
		var playlist models.Playlist
		if err := database.DB.Preload("Musics.Album").First(&playlist, id).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Playlist not found"})
			return
		}

		tracks := make([]gin.H, len(playlist.Musics))
		for i, music := range playlist.Musics {
			tracks[i] = gin.H{
				"id":       music.Id,
				"title":    music.Title,
				"artist":   music.Album.UserEmail,
				"album":    music.Album.AlbumName,
				"duration": music.Duration,
				"img":      base64.StdEncoding.EncodeToString(music.Album.AlbumImage),
			}
		}

		playlistResponse := gin.H{
			"id":             playlist.Id,
			"title":          playlist.Title,
			"creator":        playlist.UserEmail,
			"song_count":     len(playlist.Musics),
			"playlist_image": base64.StdEncoding.EncodeToString(playlist.PlaylistImage),
			"tracks":         tracks,
		}

		playlistJSON, err := json.Marshal(playlistResponse)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to serialize playlist data"})
			return
		}

		err = cache.RedisClient.Set(playlistCacheKey, playlistJSON, 24*time.Hour).Err()
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to cache playlist"})
			return
		}

		c.JSON(http.StatusOK, playlistResponse)
		return
	} else if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve playlist from cache"})
		return
	}

	var cachedPlaylist gin.H
	err = json.Unmarshal([]byte(cachedPlaylistData), &cachedPlaylist)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to deserialize cached playlist data"})
		return
	}

	c.JSON(http.StatusOK, cachedPlaylist)
}

func AddTrackToPlaylist(c *gin.Context) {
	playlistIDStr := c.Param("id")
	playlistID, err := strconv.Atoi(playlistIDStr)
	if err != nil {
		fmt.Println("Invalid playlist ID:", playlistIDStr)
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid playlist ID"})
		return
	}

	var input struct {
		MusicID int `json:"songId" binding:"required"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		fmt.Println("Failed to bind JSON input:", err)
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	fmt.Println("Adding song to playlist:", playlistID, input.MusicID)

	playlistSong := models.PlaylistSong{
		PlaylistID: playlistID,
		MusicID:    input.MusicID,
	}

	if err := database.DB.Table("playlist_musics").Create(&playlistSong).Error; err != nil {
		fmt.Println("Failed to add song to playlist:", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to add song to playlist"})
		return
	}

	playlistCacheKey := fmt.Sprintf("playlist:%d", playlistID)
	cache.RedisClient.Del(playlistCacheKey)

	fmt.Println("Song added to playlist successfully")

	c.JSON(http.StatusOK, gin.H{"message": "Song added to playlist successfully"})
}

func DeleteSongFromPlaylist(c *gin.Context) {
	playlistID := c.Param("playlist_id")
	songID := c.Param("song_id")

	var playlistSong models.PlaylistSong
	if err := database.DB.Where("playlist_id = ? AND music_id = ?", playlistID, songID).First(&playlistSong).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Song not found in the playlist"})
		return
	}

	if err := database.DB.Delete(&playlistSong).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete song from playlist"})
		return
	}

	playlistCacheKey := fmt.Sprintf("playlist:%s", playlistID)
	cache.RedisClient.Del(playlistCacheKey)

	c.JSON(http.StatusOK, gin.H{"message": "Song deleted from playlist"})
}

func DeletePlaylist(c *gin.Context) {
	playlistID := c.Param("id")

	var playlist models.Playlist
	if err := database.DB.Where("id = ?", playlistID).First(&playlist).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Playlist not found"})
		return
	}

	if err := database.DB.Delete(&playlist).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete playlist"})
		return
	}

	playlistCacheKey := fmt.Sprintf("playlist:%s", playlistID)
	cache.RedisClient.Del(playlistCacheKey)

	c.JSON(http.StatusOK, gin.H{"message": "Playlist deleted successfully"})
}

func GetUserPlaylists(c *gin.Context) {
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

	var userPlaylists []models.Playlist
	if err := database.DB.Where("user_email = ?", email).Find(&userPlaylists).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch user playlists"})
		return
	}

	response := make([]gin.H, len(userPlaylists))
	for i, playlist := range userPlaylists {
		response[i] = gin.H{
			"id":             playlist.Id,
			"title":          playlist.Title,
			"description":    playlist.Description,
			"playlist_image": base64.StdEncoding.EncodeToString(playlist.PlaylistImage),
			"creator":        playlist.UserEmail,
		}
	}

	c.JSON(http.StatusOK, response)
}

func GetPlaylistImage(c *gin.Context) {
	playlistID := c.Param("id")

	if playlistID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid playlist ID"})
		return
	}

	var playlist models.Playlist
	if err := database.DB.Where("id = ?", playlistID).First(&playlist).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Playlist not found"})
		return
	}

	c.Writer.Header().Set("Content-Type", "image/jpeg")
	c.Writer.WriteHeader(http.StatusOK)
	c.Writer.Write(playlist.PlaylistImage)
}

func GetPlaylists(c *gin.Context) {
	var playlists []models.Playlist
	if err := database.DB.Find(&playlists).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch playlists"})
		return
	}

	response := make([]gin.H, len(playlists))
	for i, playlist := range playlists {
		response[i] = gin.H{
			"id":             playlist.Id,
			"title":          playlist.Title,
			"description":    playlist.Description,
			"playlist_image": base64.StdEncoding.EncodeToString(playlist.PlaylistImage),
			"creator":        playlist.UserEmail,
		}
	}

	c.JSON(http.StatusOK, response)
}
