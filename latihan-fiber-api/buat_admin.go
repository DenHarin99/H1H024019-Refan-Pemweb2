
package main

import (
	"fmt"
	"log"

	"golang.org/x/crypto/bcrypt"

	"latihan-fiber-api/internal/config"
	"latihan-fiber-api/internal/model"
)

func main() {
	konf := config.Muat()
	config.HubungkanBasisData(konf)

	email := "admin@fiber.local"
	password := "FiberAdmin123!"

	var pengguna model.Pengguna

	err := config.DB.Where("email = ?", email).First(&pengguna).Error

	if err == nil {
		log.Fatal("Email admin sudah terdaftar")
	}

	hash, err := bcrypt.GenerateFromPassword(
		[]byte(password),
		bcrypt.DefaultCost,
	)
	if err != nil {
		log.Fatal(err)
	}

	pengguna = model.Pengguna{
		Nama:      "Admin Fiber",
		Email:     email,
		KataSandi: string(hash),
		Peran:     "admin",
	}

	if err := config.DB.Create(&pengguna).Error; err != nil {
		log.Fatal(err)
	}

	fmt.Println("Akun admin berhasil dibuat")
	fmt.Println("Email:", email)
	fmt.Println("Password:", password)
}
