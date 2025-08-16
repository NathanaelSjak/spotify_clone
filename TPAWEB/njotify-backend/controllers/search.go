package controllers

import (
	"encoding/base64"
	"math/rand"
	"net/http"
	"strings"
	"time"

	"github.com/agnivade/levenshtein"
	"github.com/gin-gonic/gin"

	"njotify-backend/database"
	"njotify-backend/models"
)

func Search(c *gin.Context) {
	query := c.Query("q")
	if query == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Query cannot be empty"})
		return
	}

	searchTerm := strings.ToLower(query)

	var songs []models.Music
	var artists []models.User
	var albums []models.Album

	database.DB.Preload("Album").Where("LOWER(title) LIKE ?", "%"+searchTerm+"%").Find(&songs)
	database.DB.Where("LOWER(artist_desc) LIKE ?", "%"+searchTerm+"%").Find(&artists)
	database.DB.Where("LOWER(album_name) LIKE ?", "%"+searchTerm+"%").Find(&albums)

	songs = FuzzyMatchSongs(searchTerm, songs)
	artists = FuzzyMatchArtists(searchTerm, artists)
	albums = FuzzyMatchAlbums(searchTerm, albums)

	rand.Seed(time.Now().UnixNano())
	rand.Shuffle(len(songs), func(i, j int) { songs[i], songs[j] = songs[j], songs[i] })
	rand.Shuffle(len(artists), func(i, j int) { artists[i], artists[j] = artists[j], artists[i] })
	rand.Shuffle(len(albums), func(i, j int) { albums[i], albums[j] = albums[j], albums[i] })

	response := gin.H{
		"topResult": FindTopResult(songs, artists, albums),
		"songs":     formatSongsResponse(songs),
		"artists":   formatArtistsResponse(artists),
		"albums":    formatAlbumsResponse(albums),
	}

	c.JSON(http.StatusOK, response)
}

func formatSongsResponse(songs []models.Music) []gin.H {
	formatted := make([]gin.H, len(songs))
	for i, song := range songs {
		formatted[i] = gin.H{
			"id":         song.Id,
			"title":      song.Title,
			"albumImage": encodeImage(song.Album.AlbumImage),
		}
	}
	return formatted
}

func formatArtistsResponse(artists []models.User) []gin.H {
	formatted := make([]gin.H, len(artists))
	for i, artist := range artists {
		formatted[i] = gin.H{
			"id":           artist.Id,
			"name":         artist.ArtistDesc,
			"profileImage": encodeImage(artist.ProfilePicture),
		}
	}
	return formatted
}

func formatAlbumsResponse(albums []models.Album) []gin.H {
	formatted := make([]gin.H, len(albums))
	for i, album := range albums {
		formatted[i] = gin.H{
			"id":         album.Id,
			"name":       album.AlbumName,
			"coverImage": encodeImage(album.AlbumImage),
		}
	}
	return formatted
}

func encodeImage(imageBytes []byte) string {
	if len(imageBytes) == 0 {
		return ""
	}
	return "data:image/jpeg;base64," + base64.StdEncoding.EncodeToString(imageBytes)
}

func FuzzyMatchSongs(searchTerm string, songs []models.Music) []models.Music {
	threshold := 3

	var matchedSongs []models.Music
	for _, song := range songs {
		distance := levenshtein.ComputeDistance(strings.ToLower(song.Title), searchTerm)
		if distance <= threshold {
			matchedSongs = append(matchedSongs, song)
		}
	}

	return matchedSongs
}

func FuzzyMatchArtists(searchTerm string, artists []models.User) []models.User {
	threshold := 3

	var matchedArtists []models.User
	for _, artist := range artists {
		distance := levenshtein.ComputeDistance(strings.ToLower(artist.ArtistDesc), searchTerm)
		if distance <= threshold {
			matchedArtists = append(matchedArtists, artist)
		}
	}

	return matchedArtists
}

func FuzzyMatchAlbums(searchTerm string, albums []models.Album) []models.Album {
	threshold := 3

	var matchedAlbums []models.Album
	for _, album := range albums {
		distance := levenshtein.ComputeDistance(strings.ToLower(album.AlbumName), searchTerm)
		if distance <= threshold {
			matchedAlbums = append(matchedAlbums, album)
		}
	}

	return matchedAlbums
}

func FindTopResult(songs []models.Music, artists []models.User, albums []models.Album) interface{} {
	if len(songs) > 0 {
		return gin.H{"type": "song", "data": formatSong(songs[0])}
	} else if len(artists) > 0 {
		return gin.H{"type": "artist", "data": formatArtist(artists[0])}
	} else if len(albums) > 0 {
		return gin.H{"type": "album", "data": formatAlbum(albums[0])}
	}
	return nil
}

func formatSong(song models.Music) gin.H {
	return gin.H{
		"id":         song.Id,
		"title":      song.Title,
		"albumImage": encodeImage(song.Album.AlbumImage),
	}
}

func formatArtist(artist models.User) gin.H {
	return gin.H{
		"id":           artist.Id,
		"name":         artist.ArtistDesc,
		"profileImage": encodeImage(artist.ProfilePicture),
	}
}

func formatAlbum(album models.Album) gin.H {
	return gin.H{
		"id":         album.Id,
		"name":       album.AlbumName,
		"coverImage": encodeImage(album.AlbumImage),
	}
}
