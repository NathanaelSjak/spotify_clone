package routes

import (
	"njotify-backend/controllers"
	"njotify-backend/middleware"

	"github.com/gin-gonic/gin"
)

func SetupRouter() *gin.Engine {
	router := gin.Default()

	router.POST("/login", middleware.AuthorizeGuest(), controllers.Login)
	router.POST("/register", middleware.AuthorizeGuest(), controllers.Register)
	return router
}
