package main

import (
	"fmt"
	"log"
	"njotify-backend/cache"
	"njotify-backend/controllers"
	"njotify-backend/database"
	"njotify-backend/models"
	"njotify-backend/utils"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func main() {
	db := database.ConnectionDatabase()
	db.AutoMigrate(&models.User{})
	db.AutoMigrate(&models.Album{})
	db.AutoMigrate(&models.Music{})
	db.AutoMigrate(&models.Playlist{})
	db.AutoMigrate(&models.Follow{})
	db.AutoMigrate(&models.RecentSearch{})

	passwordHash, err := utils.HashPassword("Lamp123")
	if err != nil {
		log.Fatalf("Failed to hash password: %v", err)
	}

	user := models.User{
		Email:                 "Lamp",
		PasswordHash:          passwordHash,
		Status:                "active",
		Role:                  "Artist",
		VerifiedArtist:        1,
		VerificationSubmitted: false,
		ProfilePicture:        nil,
	}

	if err := db.Where(models.User{Email: "Lamp"}).FirstOrCreate(&user).Error; err != nil {
		log.Fatalf("Failed to create user: %v", err)
	}

	fmt.Println("User created successfully")

	r := gin.Default()
	redis := cache.ConnectRedis()
	fmt.Println(redis)
	config := cors.Config{
		AllowOrigins:     []string{"http://localhost:4000", "http://localhost:5173", "http://localhost:8080"},
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Content-Type", "Authorization"},
		AllowCredentials: true,
	}
	r.Use(cors.New(config))

	r.POST("/register", controllers.Register)
	r.GET("/activate", controllers.Activate)
	r.POST("/login", controllers.Login)
	r.POST("/logout", controllers.Logout)

	r.GET("/admin/verification-requests", controllers.GetVerificationRequests)
	r.POST("/admin/verification-requests/accept", controllers.AcceptVerification)
	r.POST("/admin/verification-requests/reject", controllers.RejectVerification)

	r.GET("/user", controllers.GetUser)
	r.POST("/user/verify", controllers.SubmitVerification)
	r.POST("/createplaylist", controllers.CreatePlaylist)
	r.GET("/playlist/image/:id", controllers.GetPlaylistImage)
	r.GET("/user/playlists", controllers.GetUserPlaylists)
	r.GET("/playlists", controllers.GetPlaylists)
	r.GET("/playlist/:id", controllers.GetPlaylist)

	r.POST("/createalbum", controllers.CreateAlbum)
	r.GET("/albums", controllers.GetAllAlbums)
	r.GET("/album/:id", controllers.GetAlbum)
	r.GET("/track/:id", controllers.GetTrackDetails)
	r.POST("/playlists/:id/tracks", controllers.AddTrackToPlaylist)
	r.DELETE("/playlist/:playlist_id/song/:song_id", controllers.DeleteSongFromPlaylist)
	r.GET("/profile", controllers.GetProfileDetails)
	r.POST("/update-profile-picture", controllers.UpdateProfilePicture)
	r.GET("/audio/stream/:id", controllers.StreamAudio)
	r.GET("/yourpost", controllers.GetUserDetails)
	r.DELETE("/delplaylist/:id", controllers.DeletePlaylist)

	r.GET("/artist/:id/details", controllers.GetArtistDetails)
	r.GET("/artist/:id/popular-tracks", controllers.GetPopularTracks)
	r.GET("/artist/:id/discography", controllers.GetArtistDiscography)
	r.GET("/artist/:id/featured-playlists", controllers.GetFeaturedPlaylists)

	r.POST("/artist/:id/follow", controllers.FollowArtist)
	r.POST("/artist/:id/unfollow", controllers.UnfollowArtist)
	r.GET("/artist/:id/is-following", controllers.CheckFollowStatus)

	r.POST("/forgot-password", controllers.ForgotPassword)
	r.POST("/reset-password", controllers.ResetPassword)
	r.GET("/users/profile", controllers.GetUserProfile)
	r.PUT("/users/profile", controllers.UpdateUserProfile)

	r.GET("/followers", controllers.GetFollowers)
	r.GET("/following", controllers.GetFollowing)

	r.GET("/profile/picture", controllers.GetProfilePicture)

	r.GET("/search", controllers.Search)

	r.POST("/queue/:trackId", controllers.AddSongToQueue)
	r.DELETE("/queue/:trackId", controllers.RemoveSongFromQueue)
	r.GET("/queue", controllers.GetQueue)
	r.DELETE("/queue", controllers.ClearQueue)

	r.Run()
}
