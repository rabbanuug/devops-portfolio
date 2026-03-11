#!/usr/bin/env bash
# generate-certs.sh — Generate a self-signed SSL certificate for local/dev use.
# For production, replace nginx/certs/cert.pem and nginx/certs/key.pem
# with certificates from Let's Encrypt or another CA.

set -euo pipefail

CERT_DIR="$(dirname "$0")/nginx/certs"
mkdir -p "$CERT_DIR"

openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout "$CERT_DIR/key.pem" \
  -out    "$CERT_DIR/cert.pem" \
  -subj   "/C=US/ST=Dev/L=Local/O=DevOpsPortfolio/CN=localhost"

echo "Self-signed certificate generated in $CERT_DIR"
echo "  cert: $CERT_DIR/cert.pem"
echo "  key:  $CERT_DIR/key.pem"
