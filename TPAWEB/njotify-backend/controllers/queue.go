// controllers/queue.go

package controllers

import (
	"encoding/json"
	"fmt"
	"net/http"
	"njotify-backend/cache"
	"njotify-backend/database"
	"njotify-backend/models"

	"github.com/gin-gonic/gin"
	"github.com/go-redis/redis/v8"
)

func AddSongToQueue(c *gin.Context) {
	userID, err := getUserID(c)
	if err != nil {
		return
	}

	trackID := c.Param("trackId")

	var track models.Music
	if err := database.DB.Where("id = ?", trackID).First(&track).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Track not found"})
		return
	}

	key := "queue:" + userID
	trackData := trackToJson(track)
	cache.RedisClient.RPush(key, trackData)

	c.JSON(http.StatusOK, gin.H{"message": "Track added to queue"})
}

func RemoveSongFromQueue(c *gin.Context) {
	userID, err := getUserID(c)
	if err != nil {
		return
	}

	trackID := c.Param("trackId")

	var track models.Music
	if err := database.DB.Where("id = ?", trackID).First(&track).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Track not found"})
		return
	}

	trackData := trackToJson(track)

	key := "queue:" + userID
	cache.RedisClient.LRem(key, 1, trackData)

	c.JSON(http.StatusOK, gin.H{"message": "Track removed from queue"})
}

func ClearQueue(c *gin.Context) {
	userID, err := getUserID(c)
	if err != nil {
		return
	}

	key := "queue:" + userID
	cache.RedisClient.Del(key)

	c.JSON(http.StatusOK, gin.H{"message": "Queue cleared"})
}

func GetQueue(c *gin.Context) {
	userID, err := getUserID(c)
	if err != nil {
		return
	}

	key := "queue:" + userID
	queue, err := cache.RedisClient.LRange(key, 0, -1).Result()
	if err == redis.Nil || len(queue) == 0 {
		c.JSON(http.StatusOK, gin.H{"queue": []string{}})
		return
	} else if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch queue"})
		return
	}

	var tracks []models.Music
	for _, trackJson := range queue {
		var track models.Music
		err := json.Unmarshal([]byte(trackJson), &track)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to parse queue data"})
			return
		}
		tracks = append(tracks, track)
	}

	c.JSON(http.StatusOK, gin.H{"queue": tracks})
}

func trackToJson(track models.Music) string {
	trackData := fmt.Sprintf(`{"id":%d,"title":"%s","img":"%s"}`, track.Id, track.Title, track.Album.AlbumImage)
	return trackData
}
