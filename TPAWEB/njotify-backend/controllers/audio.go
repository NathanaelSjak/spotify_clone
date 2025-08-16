package controllers

import (
	"net/http"
	"njotify-backend/database"
	"njotify-backend/models"
	"strconv"

	"github.com/gin-gonic/gin"
)

func StreamAudio(c *gin.Context) {
	trackIDStr := c.Param("id")
	trackID, err := strconv.Atoi(trackIDStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid track ID"})
		return
	}

	var music models.Music
	if err := database.DB.First(&music, trackID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Track not found"})
		return
	}

	c.Header("Content-Type", "audio/mpeg")
	c.Header("Content-Disposition", "inline")

	chunkSize := 1024 * 64
	audioData := music.Audio
	for i := 0; i < len(audioData); i += chunkSize {
		end := i + chunkSize
		if end > len(audioData) {
			end = len(audioData)
		}
		_, err := c.Writer.Write(audioData[i:end])
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to stream audio"})
			return
		}
		c.Writer.Flush()
	}
}
