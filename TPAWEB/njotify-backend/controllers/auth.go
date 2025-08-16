package controllers

import (
	"fmt"
	"log"
	"net/http"
	"net/smtp"
	"njotify-backend/database"
	"njotify-backend/models"
	"njotify-backend/utils"

	"github.com/gin-gonic/gin"
)

// var (
// 	googleOauthConfig = &oauth2.Config{
// 		ClientID:     "104082421193-k6ceqeep9eu8kffrf2l5aummu74i61v2.apps.googleusercontent.com",
// 		ClientSecret: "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",
// 		RedirectURL:  "http://localhost:8080/auth/google/callback",
// 		Scopes:       []string{"https://www.googleapis.com/auth/userinfo.email"},
// 		Endpoint:     google.Endpoint,
// 	}
// 	oauthStateString = "pseudo-random"
// )

// func HandleGoogleLogin(c *gin.Context) {
// 	url := googleOauthConfig.AuthCodeURL(oauthStateString)
// 	c.Redirect(http.StatusTemporaryRedirect, url)
// }

// func GoogleCallback(c *gin.Context) {
// 	state := c.Query("state")
// 	if state != oauthStateString {
// 		c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid oauth state"})
// 		return
// 	}

// 	code := c.Query("code")

// 	token, err := googleOauthConfig.Exchange(context.Background(), code)
// 	if err != nil {
// 		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to exchange token"})
// 		return
// 	}

// 	response, err := http.Get("https://www.googleapis.com/oauth2/v2/userinfo?access_token=" + token.AccessToken)
// 	if err != nil {
// 		c.JSON(http.StatusBadRequest, gin.H{"error": "failed to get user info"})
// 		return
// 	}
// 	defer response.Body.Close()

// 	var userInfo struct {
// 		Email string `json:"email"`
// 	}

// 	if err := json.NewDecoder(response.Body).Decode(&userInfo); err != nil {
// 		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to decode user info"})
// 		return
// 	}
// 	json.NewDecoder(response.Body).Decode(&userInfo)

// 	db := database.ConnectionDatabase()
// 	user := models.User{
// 		Email: userInfo.Email,
// 	}
// 	db.Create(&user)

// 	sendActivationLink(userInfo.Email)

// 	c.JSON(http.StatusOK, gin.H{"message": "User registered successfully, please check your email for activation link"})

// }

func Register(c *gin.Context) {
	var input struct {
		Email    string `json:"email" binding:"required,email"`
		Password string `json:"password" binding:"required"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var existingUser models.User
	if err := database.DB.Where("email = ?", input.Email).First(&existingUser).Error; err == nil {
		c.JSON(http.StatusConflict, gin.H{"error": "Email is already in use"})
		return
	}

	hashedPassword, err := utils.HashPassword(input.Password)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to hash password"})
		return
	}

	user := models.User{
		Email:        input.Email,
		PasswordHash: hashedPassword,
		Status:       "pending",
		Role:         "Listener",
	}

	if result := database.DB.Create(&user); result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
		return
	}

	activationToken, err := utils.GenerateJWT(input.Email)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate activation token"})
		return
	}

	sendActivationLink(input.Email, activationToken)

	c.JSON(http.StatusOK, gin.H{"message": "User registered successfully. Please check your email to activate your account."})
}

func sendActivationLink(email, token string) {
	from := "nathanael.sjaklif@gmail.com"
	password := "jwsnyrmgwvngwiqt"
	to := []string{email}
	smtpHost := "smtp.gmail.com"
	smtpPort := "587"

	message := []byte("Subject: Account Activation\n\nPlease click the link below to activate your account:\n\nhttp://localhost:5173/activate-success?token=" + token)

	auth := smtp.PlainAuth("", from, password, smtpHost)

	err := smtp.SendMail(smtpHost+":"+smtpPort, auth, from, to, message)
	if err != nil {
		log.Fatalf("smtp error: %s", err)
		return
	}

	fmt.Println("Activation email sent successfully!")
}

// func generateToken() (string, error) {
// 	bytes := make([]byte, 16)
// 	if _, err := rand.Read(bytes); err != nil {
// 		return "", err
// 	}
// 	return hex.EncodeToString(bytes), nil
// }

// func isValidPassword(password string) bool {
// 	if len(password) < 10 {
// 		return false
// 	}
// 	hasUppercase := regexp.MustCompile(`[A-Z]`).MatchString
// 	hasLowercase := regexp.MustCompile(`[a-z]`).MatchString
// 	hasNumber := regexp.MustCompile(`[0-9]`).MatchString
// 	hasSpecial := regexp.MustCompile(`[!@#\$%\^&\*]`).MatchString

// 	return hasUppercase(password) && hasLowercase(password) && hasNumber(password) && hasSpecial(password)
// }

func Login(c *gin.Context) {
	var input struct {
		Email    string `json:"email" binding:"required"`
		Password string `json:"password" binding:"required"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var user models.User
	if err := database.DB.Where("email = ?", input.Email).First(&user).Error; err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid email or password"})
		return
	}

	if !utils.CheckPasswordHash(input.Password, user.PasswordHash) {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid email or password"})
		return
	}

	token, err := utils.GenerateJWT(user.Email)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate token"})
		return
	}
	c.SetCookie("token", token, 3600, "/", "localhost", false, true)

	c.JSON(http.StatusOK, gin.H{"message": "Login successful"})
}

func Activate(c *gin.Context) {
	token := c.Query("token")

	email, err := utils.VerifyJWT(token)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid or expired token"})
		return
	}

	var user models.User
	if err := database.DB.Where("email = ?", email).First(&user).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "User not found"})
		return
	}

	if user.Status != "pending" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Account already activated or invalid status"})
		return
	}

	user.Status = "active"
	if err := database.DB.Save(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update user status"})
		return
	}

	c.Redirect(http.StatusFound, "http://localhost:5173/activation-success")
}

func Logout(c *gin.Context) {
	c.SetCookie("token", "", -1, "/", "localhost", false, true)
	c.JSON(http.StatusOK, gin.H{"message": "Logout successful"})
}

func ExtractUserEmail(c *gin.Context) {
	tokenString, err := c.Cookie("token")
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Not logged in"})
		c.Abort()
		return
	}

	email, err := utils.VerifyJWT(tokenString)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
		c.Abort()
		return
	}

	c.Set("user_email", email)
	c.Next()
}

func ForgotPassword(c *gin.Context) {
	var input struct {
		Email string `json:"email" binding:"required,email"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var user models.User
	if err := database.DB.Where("email = ?", input.Email).First(&user).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Email not found"})
		return
	}

	resetToken, err := utils.GenerateJWT(user.Email)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate reset token"})
		return
	}

	sendResetPasswordLink(user.Email, resetToken)

	c.JSON(http.StatusOK, gin.H{"message": "Password reset link sent to your email"})
}

func sendResetPasswordLink(email, token string) {
	from := "nathanael.sjaklif@gmail.com"
	password := "jwsnyrmgwvngwiqt"
	to := []string{email}
	smtpHost := "smtp.gmail.com"
	smtpPort := "587"

	message := []byte("Subject: Password Reset\n\nPlease click the link below to reset your password:\n\nhttp://localhost:5173/reset-password?token=" + token)

	auth := smtp.PlainAuth("", from, password, smtpHost)

	err := smtp.SendMail(smtpHost+":"+smtpPort, auth, from, to, message)
	if err != nil {
		log.Fatalf("smtp error: %s", err)
		return
	}

	fmt.Println("Reset password email sent successfully!")
}

func ResetPassword(c *gin.Context) {
	var input struct {
		Token    string `json:"token" binding:"required"`
		Password string `json:"password" binding:"required"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	email, err := utils.VerifyJWT(input.Token)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid or expired token"})
		return
	}

	var user models.User
	if err := database.DB.Where("email = ?", email).First(&user).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}

	hashedPassword, err := utils.HashPassword(input.Password)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to hash password"})
		return
	}

	user.PasswordHash = hashedPassword
	if err := database.DB.Save(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update password"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Password reset successfully"})
}

func JWTMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		tokenString, err := c.Cookie("token")
		if err != nil {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Not logged in"})
			c.Abort()
			return
		}

		email, err := utils.VerifyJWT(tokenString)
		if err != nil {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
			c.Abort()
			return
		}

		c.Set("email", email)
		c.Next()
	}
}
