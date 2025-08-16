package controllers

import (
	"encoding/base64"
	"encoding/json"
	"fmt"
	"net/http"
	"njotify-backend/cache"
	"njotify-backend/database"
	"njotify-backend/models"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/go-redis/redis"
)

// func GetTrack(c *gin.Context) {
// 	trackID := c.Param("id")

// 	var track models.Music
// 	if err := database.DB.Preload("Album").Where("id = ?", trackID).First(&track).Error; err != nil {
// 		c.JSON(http.StatusNotFound, gin.H{"error": "Track not found"})
// 		return
// 	}

// 	var album models.Album
// 	if err := database.DB.Where("id = ?", track.AlbumID).First(&album).Error; err != nil {
// 		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch album"})
// 		return
// 	}

// 	// Fetching artist details
// 	var artist models.User
// 	if err := database.DB.Where("email = ?", album.UserEmail).First(&artist).Error; err != nil {
// 		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch artist"})
// 		return
// 	}

// 	trackDetails := gin.H{
// 		"id":        track.Id,
// 		"name":      track.Title,
// 		"artist":    artist.Email,
// 		"artist_id": artist.Id, // Including artist ID
// 		"album":     album.AlbumName,
// 		"duration":  track.Duration,
// 		"img":       base64.StdEncoding.EncodeToString(album.AlbumImage),
// 		"listens":   track.Viewer,
// 	}

// 	c.JSON(http.StatusOK, gin.H{
// 		"track":          trackDetails,
// 		"popular_tracks": []gin.H{}, // Example: Add logic to fetch popular tracks
// 		"album_tracks":   []gin.H{}, // Example: Add logic to fetch album tracks
// 	})
// }

// func GetTrackDetails(c *gin.Context) {
// 	trackID := c.Param("id")
// 	var track models.Music

// 	// Fetch the track and its album image
// 	if err := database.DB.Preload("Album").Where("id = ?", trackID).First(&track).Error; err != nil {
// 		c.JSON(http.StatusNotFound, gin.H{"error": "Track not found"})
// 		return
// 	}

// 	// Get popular tracks by the same artist
// 	var popularTracks []models.Music
// 	if err := database.DB.Preload("Album").
// 		Joins("JOIN albums ON musics.album_id = albums.id").
// 		Where("albums.user_email = ?", track.Album.UserEmail).
// 		Order("RANDOM()").
// 		Limit(5).
// 		Find(&popularTracks).Error; err != nil {
// 		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch popular tracks"})
// 		return
// 	}

// 	// Get tracks from the same album
// 	var albumTracks []models.Music
// 	if err := database.DB.Preload("Album").Where("album_id = ?", track.AlbumID).Find(&albumTracks).Error; err != nil {
// 		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch album tracks"})
// 		return
// 	}

// 	// Format the response with album image
// 	trackDetails := gin.H{
// 		"id":        track.Id,
// 		"name":      track.Title,
// 		"artist":    track.Album.User.Email, // Assuming the User has an Email field
// 		"artist_id": track.Album.User.Id,
// 		"album":     track.Album.AlbumName,
// 		"duration":  track.Duration,
// 		"img":       base64.StdEncoding.EncodeToString(track.Album.AlbumImage),
// 		"listens":   track.Viewer, // Assuming Viewer is used for listens
// 	}

// 	popularTracksData := make([]gin.H, len(popularTracks))
// 	for i, t := range popularTracks {
// 		popularTracksData[i] = gin.H{
// 			"id":       t.Id,
// 			"title":    t.Title,
// 			"duration": t.Duration,
// 			"img":      base64.StdEncoding.EncodeToString(t.Album.AlbumImage),
// 			"listens":  t.Viewer,
// 		}
// 	}

// 	albumTracksData := make([]gin.H, len(albumTracks))
// 	for i, t := range albumTracks {
// 		albumTracksData[i] = gin.H{
// 			"id":       t.Id,
// 			"title":    t.Title,
// 			"duration": t.Duration,
// 			"img":      base64.StdEncoding.EncodeToString(t.Album.AlbumImage),
// 		}
// 	}

// 	c.JSON(http.StatusOK, gin.H{
// 		"track":         trackDetails,
// 		"popularTracks": popularTracksData,
// 		"albumTracks":   albumTracksData,
// 	})
// }

// var ctx = context.Background()

func GetTrack(c *gin.Context) {
	trackID := c.Param("id")
	trackCacheKey := fmt.Sprintf("track:%s", trackID)

	cachedTrackData, err := cache.RedisClient.Get(trackCacheKey).Result()
	if err == redis.Nil {
		var track models.Music
		if err := database.DB.Preload("Album").Where("id = ?", trackID).First(&track).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Track not found"})
			return
		}

		var album models.Album
		if err := database.DB.Where("id = ?", track.AlbumID).First(&album).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch album"})
			return
		}

		var artist models.User
		if err := database.DB.Where("email = ?", album.UserEmail).First(&artist).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch artist"})
			return
		}

		trackDetails := gin.H{
			"id":        track.Id,
			"name":      track.Title,
			"artist":    artist.Email,
			"artist_id": artist.Id,
			"album":     album.AlbumName,
			"duration":  track.Duration,
			"img":       base64.StdEncoding.EncodeToString(album.AlbumImage),
			"listens":   track.Viewer,
		}

		trackJSON, err := json.Marshal(trackDetails)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to serialize track data"})
			return
		}

		err = cache.RedisClient.Set(trackCacheKey, trackJSON, 24*time.Hour).Err()
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to cache track data"})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"track":          trackDetails,
			"popular_tracks": []gin.H{},
			"album_tracks":   []gin.H{},
		})
		return
	} else if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve track from cache"})
		return
	}

	var cachedTrack gin.H
	err = json.Unmarshal([]byte(cachedTrackData), &cachedTrack)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to deserialize cached track data"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"track":          cachedTrack,
		"popular_tracks": []gin.H{},
		"album_tracks":   []gin.H{},
	})
}

func GetTrackDetails(c *gin.Context) {
	trackID := c.Param("id")
	trackCacheKey := fmt.Sprintf("track_details:%s", trackID)

	cachedTrackData, err := cache.RedisClient.Get(trackCacheKey).Result()
	if err == redis.Nil {
		var track models.Music

		if err := database.DB.Preload("Album").Where("id = ?", trackID).First(&track).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Track not found"})
			return
		}

		var popularTracks []models.Music
		if err := database.DB.Preload("Album").
			Joins("JOIN albums ON musics.album_id = albums.id").
			Where("albums.user_email = ?", track.Album.UserEmail).
			Order("RANDOM()").
			Limit(5).
			Find(&popularTracks).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch popular tracks"})
			return
		}

		var albumTracks []models.Music
		if err := database.DB.Preload("Album").Where("album_id = ?", track.AlbumID).Find(&albumTracks).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch album tracks"})
			return
		}

		trackDetails := gin.H{
			"id":        track.Id,
			"name":      track.Title,
			"artist":    track.Album.User.Email,
			"artist_id": track.Album.User.Id,
			"album":     track.Album.AlbumName,
			"duration":  track.Duration,
			"img":       base64.StdEncoding.EncodeToString(track.Album.AlbumImage),
			"listens":   track.Viewer,
		}

		popularTracksData := make([]gin.H, len(popularTracks))
		for i, t := range popularTracks {
			popularTracksData[i] = gin.H{
				"id":       t.Id,
				"title":    t.Title,
				"duration": t.Duration,
				"img":      base64.StdEncoding.EncodeToString(t.Album.AlbumImage),
				"listens":  t.Viewer,
			}
		}

		albumTracksData := make([]gin.H, len(albumTracks))
		for i, t := range albumTracks {
			albumTracksData[i] = gin.H{
				"id":       t.Id,
				"title":    t.Title,
				"duration": t.Duration,
				"img":      base64.StdEncoding.EncodeToString(t.Album.AlbumImage),
			}
		}

		trackResponse := gin.H{
			"track":         trackDetails,
			"popularTracks": popularTracksData,
			"albumTracks":   albumTracksData,
		}

		trackJSON, err := json.Marshal(trackResponse)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to serialize track data"})
			return
		}

		err = cache.RedisClient.Set(trackCacheKey, trackJSON, 24*time.Hour).Err()
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to cache track data"})
			return
		}

		c.JSON(http.StatusOK, trackResponse)
		return
	} else if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve track details from cache"})
		return
	}

	var cachedTrackDetails gin.H
	err = json.Unmarshal([]byte(cachedTrackData), &cachedTrackDetails)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to deserialize cached track details"})
		return
	}

	c.JSON(http.StatusOK, cachedTrackDetails)
}
