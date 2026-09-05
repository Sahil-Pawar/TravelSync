#!/bin/bash
# ==============================================================================
# TravelSync - AWS Deployment Script (EC2 / Ubuntu / Amazon Linux)
# ==============================================================================

set -e

echo "========================================================"
echo " Starting TravelSync automated deployment on AWS..."
echo "========================================================"

# Detect OS and install Docker & Docker Compose if missing
if ! command -v docker &> /dev/null; then
    echo "[*] Docker not found. Installing Docker..."
    if [ -f /etc/os-release ]; then
        . /etc/os-release
        if [[ "$ID" == "ubuntu" || "$ID_LIKE" == *"ubuntu"* ]]; then
            sudo apt-get update -y
            sudo apt-get install -y ca-certificates curl gnupg
            sudo install -m 0755 -d /etc/apt/keyrings
            curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
            sudo chmod a+r /etc/apt/keyrings/docker.gpg
            echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
            sudo apt-get update -y
            sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
        elif [[ "$ID" == "amzn" ]]; then
            sudo dnf update -y
            sudo dnf install -y docker
            sudo systemctl enable docker
            sudo systemctl start docker
            sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
            sudo chmod +x /usr/local/bin/docker-compose
        fi
    fi
    sudo systemctl enable docker
    sudo systemctl start docker
    sudo usermod -aG docker $USER
    echo "[+] Docker successfully installed."
fi

# Ensure submodules are fetched if cloning fresh
git submodule update --init --recursive || true

# Build and start all containers using Docker Compose
echo "[*] Building and starting TravelSync application stack..."
if docker compose version &> /dev/null; then
    docker compose down --remove-orphans || true
    docker compose up -d --build
else
    docker-compose down --remove-orphans || true
    docker-compose up -d --build
fi

echo "========================================================"
echo " TravelSync has been deployed successfully!"
echo " Frontend: http://<YOUR-EC2-PUBLIC-IP>:80"
echo " Backend API: http://<YOUR-EC2-PUBLIC-IP>:8080/api"
echo " MySQL: Port 3307"
echo "========================================================"
