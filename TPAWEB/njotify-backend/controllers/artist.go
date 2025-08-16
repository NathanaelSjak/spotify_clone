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

// func GetArtistDetails(c *gin.Context) {
// 	artistID := c.Param("id")

// 	var user models.User
// 	if err := database.DB.Where("id = ?", artistID).First(&user).Error; err != nil {
// 		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch artist details"})
// 		return
// 	}

// 	c.JSON(http.StatusOK, gin.H{
// 		"profileImage":     base64.StdEncoding.EncodeToString(user.ProfilePicture),
// 		"backgroundImage":  base64.StdEncoding.EncodeToString(user.BannerImage),
// 		"name":             user.Email,  // or user.Name if it exists
// 		"monthlyListeners": "2,234,409", // Placeholder value
// 	})
// }

// func GetPopularTracks(c *gin.Context) {
// 	artistID := c.Param("id")

// 	// Join musics, albums, and users to fetch tracks by the artist
// 	var tracks []models.Music
// 	if err := database.DB.Joins("JOIN albums ON albums.id = musics.album_id").
// 		Joins("JOIN users ON users.email = albums.user_email").
// 		Where("users.id = ?", artistID).Find(&tracks).Error; err != nil {
// 		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch tracks"})
// 		return
// 	}

// 	popularTracks := make([]gin.H, len(tracks))
// 	for i, track := range tracks {
// 		var album models.Album
// 		if err := database.DB.Where("id = ?", track.AlbumID).First(&album).Error; err != nil {
// 			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch album"})
// 			return
// 		}

// 		popularTracks[i] = gin.H{
// 			"id":       track.Id,
// 			"name":     track.Title,
// 			"img":      base64.StdEncoding.EncodeToString(album.AlbumImage),
// 			"listens":  track.Viewer, // Assuming `listens` is equivalent to `Viewer`
// 			"duration": track.Duration,
// 		}
// 	}

// 	c.JSON(http.StatusOK, gin.H{
// 		"popularTracks": popularTracks,
// 	})
// }

// func GetArtistDiscography(c *gin.Context) {
// 	artistID := c.Param("id")

// 	// Join albums and users to fetch discography by the artist
// 	var albums []models.Album
// 	if err := database.DB.Joins("JOIN users ON users.email = albums.user_email").
// 		Where("users.id = ?", artistID).Find(&albums).Error; err != nil {
// 		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch discography"})
// 		return
// 	}

// 	discography := make([]gin.H, len(albums))
// 	for i, album := range albums {
// 		discography[i] = gin.H{
// 			"id":   album.Id,
// 			"name": album.AlbumName,
// 			"img":  base64.StdEncoding.EncodeToString(album.AlbumImage),
// 		}
// 	}

// 	c.JSON(http.StatusOK, gin.H{
// 		"discography": discography,
// 	})
// }

// // Function to get featured playlists
// func GetFeaturedPlaylists(c *gin.Context) {
// 	artistID := c.Param("id")

// 	var playlists []models.Playlist
// 	if err := database.DB.Joins("JOIN playlist_musics ON playlists.id = playlist_musics.playlist_id").
// 		Joins("JOIN musics ON playlist_musics.music_id = musics.id").
// 		Joins("JOIN albums ON musics.album_id = albums.id").
// 		Joins("JOIN users ON albums.user_email = users.email").
// 		Where("users.id = ?", artistID).Group("playlists.id").Find(&playlists).Error; err != nil {
// 		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch featured playlists"})
// 		return
// 	}

// 	featuredPlaylists := make([]gin.H, len(playlists))
// 	for i, playlist := range playlists {
// 		featuredPlaylists[i] = gin.H{
// 			"id":   playlist.Id,
// 			"name": playlist.Title,
// 			"img":  base64.StdEncoding.EncodeToString(playlist.PlaylistImage),
// 		}
// 	}

// 	c.JSON(http.StatusOK, gin.H{
// 		"featuredPlaylists": featuredPlaylists,
// 	})
// }

// var ctx = context.Background()

func GetArtistDetails(c *gin.Context) {
	artistID := c.Param("id")
	artistCacheKey := fmt.Sprintf("artist_details:%s", artistID)

	cachedArtistData, err := cache.RedisClient.Get(artistCacheKey).Result()
	if err == redis.Nil {
		var user models.User
		if err := database.DB.Where("id = ?", artistID).First(&user).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch artist details"})
			return
		}

		artistDetails := gin.H{
			"profileImage":     base64.StdEncoding.EncodeToString(user.ProfilePicture),
			"backgroundImage":  base64.StdEncoding.EncodeToString(user.BannerImage),
			"name":             user.Email,
			"monthlyListeners": "2,234,409",
		}

		artistJSON, err := json.Marshal(artistDetails)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to serialize artist data"})
			return
		}

		err = cache.RedisClient.Set(artistCacheKey, artistJSON, 24*time.Hour).Err()
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to cache artist data"})
			return
		}

		c.JSON(http.StatusOK, artistDetails)
		return
	} else if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve artist details from cache"})
		return
	}

	var cachedArtistDetails gin.H
	err = json.Unmarshal([]byte(cachedArtistData), &cachedArtistDetails)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to deserialize cached artist details"})
		return
	}

	c.JSON(http.StatusOK, cachedArtistDetails)
}

func GetPopularTracks(c *gin.Context) {
	artistID := c.Param("id")
	popularTracksCacheKey := fmt.Sprintf("popular_tracks:%s", artistID)

	cachedPopularTracks, err := cache.RedisClient.Get(popularTracksCacheKey).Result()
	if err == redis.Nil {
		var tracks []models.Music
		if err := database.DB.Joins("JOIN albums ON albums.id = musics.album_id").
			Joins("JOIN users ON users.email = albums.user_email").
			Where("users.id = ?", artistID).Find(&tracks).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch tracks"})
			return
		}

		popularTracks := make([]gin.H, len(tracks))
		for i, track := range tracks {
			var album models.Album
			if err := database.DB.Where("id = ?", track.AlbumID).First(&album).Error; err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch album"})
				return
			}

			popularTracks[i] = gin.H{
				"id":       track.Id,
				"name":     track.Title,
				"img":      base64.StdEncoding.EncodeToString(album.AlbumImage),
				"listens":  track.Viewer,
				"duration": track.Duration,
			}
		}

		tracksJSON, err := json.Marshal(popularTracks)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to serialize popular tracks"})
			return
		}

		err = cache.RedisClient.Set(popularTracksCacheKey, tracksJSON, 24*time.Hour).Err()
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to cache popular tracks"})
			return
		}

		c.JSON(http.StatusOK, gin.H{"popularTracks": popularTracks})
		return
	} else if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve popular tracks from cache"})
		return
	}

	var cachedPopularTracksData []gin.H
	err = json.Unmarshal([]byte(cachedPopularTracks), &cachedPopularTracksData)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to deserialize cached popular tracks"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"popularTracks": cachedPopularTracksData})
}

func GetArtistDiscography(c *gin.Context) {
	artistID := c.Param("id")
	discographyCacheKey := fmt.Sprintf("artist_discography:%s", artistID)

	cachedDiscography, err := cache.RedisClient.Get(discographyCacheKey).Result()
	if err == redis.Nil {
		var albums []models.Album
		if err := database.DB.Joins("JOIN users ON users.email = albums.user_email").
			Where("users.id = ?", artistID).Find(&albums).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch discography"})
			return
		}

		discography := make([]gin.H, len(albums))
		for i, album := range albums {
			discography[i] = gin.H{
				"id":   album.Id,
				"name": album.AlbumName,
				"img":  base64.StdEncoding.EncodeToString(album.AlbumImage),
			}
		}

		discographyJSON, err := json.Marshal(discography)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to serialize discography"})
			return
		}

		err = cache.RedisClient.Set(discographyCacheKey, discographyJSON, 24*time.Hour).Err()
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to cache discography"})
			return
		}

		c.JSON(http.StatusOK, gin.H{"discography": discography})
		return
	} else if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve discography from cache"})
		return
	}

	var cachedDiscographyData []gin.H
	err = json.Unmarshal([]byte(cachedDiscography), &cachedDiscographyData)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to deserialize cached discography"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"discography": cachedDiscographyData})
}

func GetFeaturedPlaylists(c *gin.Context) {
	artistID := c.Param("id")
	featuredPlaylistsCacheKey := fmt.Sprintf("featured_playlists:%s", artistID)

	cachedFeaturedPlaylists, err := cache.RedisClient.Get(featuredPlaylistsCacheKey).Result()
	if err == redis.Nil {
		var playlists []models.Playlist
		if err := database.DB.Joins("JOIN playlist_musics ON playlists.id = playlist_musics.playlist_id").
			Joins("JOIN musics ON playlist_musics.music_id = musics.id").
			Joins("JOIN albums ON musics.album_id = albums.id").
			Joins("JOIN users ON albums.user_email = users.email").
			Where("users.id = ?", artistID).Group("playlists.id").Find(&playlists).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch featured playlists"})
			return
		}

		featuredPlaylists := make([]gin.H, len(playlists))
		for i, playlist := range playlists {
			featuredPlaylists[i] = gin.H{
				"id":   playlist.Id,
				"name": playlist.Title,
				"img":  base64.StdEncoding.EncodeToString(playlist.PlaylistImage),
			}
		}

		playlistsJSON, err := json.Marshal(featuredPlaylists)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to serialize featured playlists"})
			return
		}

		err = cache.RedisClient.Set(featuredPlaylistsCacheKey, playlistsJSON, 24*time.Hour).Err()
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to cache featured playlists"})
			return
		}

		c.JSON(http.StatusOK, gin.H{"featuredPlaylists": featuredPlaylists})
		return
	} else if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve featured playlists from cache"})
		return
	}

	var cachedFeaturedPlaylistsData []gin.H
	err = json.Unmarshal([]byte(cachedFeaturedPlaylists), &cachedFeaturedPlaylistsData)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to deserialize cached featured playlists"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"featuredPlaylists": cachedFeaturedPlaylistsData})
}
