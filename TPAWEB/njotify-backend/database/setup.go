package database

import (
	"fmt"
	"log"
	"njotify-backend/models"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

var DB *gorm.DB

func ConnectionDatabase() *gorm.DB {
	dsn := "user=postgres password=Barcelona21 dbname=NJotify port=5432 sslmode=disable TimeZone=Asia/Shanghai"
	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatalln("Failed to connect to database:", err)
	}

	fmt.Println("Database connected!")
	db.AutoMigrate(&models.User{})

	DB = db
	return db
}
