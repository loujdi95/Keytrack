package services

import (
	"crypto/ecdsa"
	"crypto/ed25519"
	"crypto/rsa"
	"crypto/x509"
	"encoding/pem"
	"errors"
	"fmt"
	"strings"
	"time"

	"golang.org/x/crypto/ssh"
)

type KeyMetadata struct {
	Algorithm    string    `json:"algorithm"`
	CreationDate time.Time `json:"creation_date"`
	ExpiryDate   time.Time `json:"expiry_date"`
}

func ExtractMetadata(pemData []byte) (*KeyMetadata, error) {
	// 1. Process as SSH Public Key if it doesn't look like PEM
	if !strings.Contains(string(pemData), "-----BEGIN") {
		return extractSSHMetadata(pemData)
	}

	block, _ := pem.Decode(pemData)
	if block == nil {
		return nil, errors.New("failed to decode PEM data")
	}

	// 2. Security: Reject Private Keys
	if strings.Contains(block.Type, "PRIVATE KEY") {
		return nil, errors.New("security error: private keys are not allowed for import")
	}

	// 3. Process as Certificate (X.509)
	if block.Type == "CERTIFICATE" {
		cert, err := x509.ParseCertificate(block.Bytes)
		if err != nil {
			return nil, fmt.Errorf("failed to parse certificate: %v", err)
		}
		return &KeyMetadata{
			Algorithm:    cert.PublicKeyAlgorithm.String(),
			CreationDate: cert.NotBefore,
			ExpiryDate:   cert.NotAfter,
		}, nil
	}

	// 4. Process as Standalone Public Key
	var pub interface{}
	var err error
	if block.Type == "PUBLIC KEY" {
		pub, err = x509.ParsePKIXPublicKey(block.Bytes)
	} else if block.Type == "RSA PUBLIC KEY" {
		pub, err = x509.ParsePKCS1PublicKey(block.Bytes)
	} else {
		return nil, fmt.Errorf("unsupported PEM block type: %s", block.Type)
	}

	if err != nil {
		return nil, fmt.Errorf("failed to parse public key: %v", err)
	}

	algo := "Unknown"
	switch pub.(type) {
	case *rsa.PublicKey:
		algo = "RSA"
	case *ecdsa.PublicKey:
		algo = "ECDSA"
	case ed25519.PublicKey:
		algo = "ED25519"
	}

	return &KeyMetadata{
		Algorithm:    algo,
		CreationDate: time.Now(),
	}, nil
}

func extractSSHMetadata(data []byte) (*KeyMetadata, error) {
	pub, _, _, _, err := ssh.ParseAuthorizedKey(data)
	if err != nil {
		return nil, fmt.Errorf("failed to parse SSH public key: %v", err)
	}

	return &KeyMetadata{
		Algorithm:    pub.Type(),
		CreationDate: time.Now(),
	}, nil
}
