# TravelSync Deployment Guide 🚀

This document provides step-by-step instructions for deploying the **TravelSync** full-stack platform to cloud providers including **Amazon Web Services (AWS)**, **Google Cloud Platform (GCP)**, and **Docker/VPS environments**.

---

## Architecture Overview

```mermaid
graph TD
    Client[Browser / Mobile Client] -->|HTTPS :80 / :443| Frontend[React Vite + Nginx]
    Client -->|REST & WebSockets :8080| Backend[Spring Boot 3 + Java 21]
    Backend -->|JDBC :3306| Database[(MySQL 8.0)]
    Backend -->|File Uploads| Cloudinary[Cloudinary CDN]
```

---

## Option 1: Deploy on AWS (EC2 / Ubuntu Server)

This is the most direct and reliable AWS deployment method using Docker Compose.

### 1. Launch an EC2 Instance
- **OS**: Ubuntu 24.04 LTS or Amazon Linux 2023.
- **Instance Type**: `t3.medium` or `t2.medium` (recommended for Spring Boot + MySQL).
- **Security Group Inbound Rules**:
  - `SSH` (Port 22): Your IP
  - `HTTP` (Port 80): `0.0.0.0/0` (Frontend)
  - `Custom TCP` (Port 8080): `0.0.0.0/0` (Backend REST / WebSocket)

### 2. Connect & Clone
SSH into your EC2 instance:
```bash
ssh -i your-key.pem ubuntu@<YOUR-EC2-PUBLIC-IP>
```

Clone your repository with submodules:
```bash
git clone --recurse-submodules https://github.com/Sahil-Pawar/TravelSync.git
cd TravelSync
```

### 3. Run Automated Deployment
```bash
chmod +x deploy-aws.sh
./deploy-aws.sh
```
The script will install Docker, configure dependencies, build the frontend and backend, and start all containers in background mode.

---

## Option 2: Deploy on AWS (Amplify + App Runner + RDS)

For a fully serverless, auto-scaling managed deployment on AWS:

### 1. Database: Amazon RDS for MySQL
1. Go to AWS RDS Console -> **Create database**.
2. Select **MySQL 8.0** (Free tier template).
3. Set database name `travelsync_db`, master username `root`, and set a password.
4. Set **Public access** to Yes (or connect via VPC).

### 2. Backend: AWS App Runner
1. Go to AWS App Runner -> **Create service**.
2. Source: **Source code repository** -> Connect GitHub repository: `Sahil-Pawar/TravelSync` (branch: `feature/backend-auth`).
3. Runtime: **Corretto 21**.
4. Build command: `./mvnw clean package -DskipTests`
5. Start command: `java -jar target/*.jar`
6. Port: `8080`
7. Environment variables:
   - `SPRING_DATASOURCE_URL`: `jdbc:mysql://<RDS-ENDPOINT>:3306/travelsync_db`
   - `SPRING_DATASOURCE_USERNAME`: `<your-rds-user>`
   - `SPRING_DATASOURCE_PASSWORD`: `<your-rds-password>`
   - `CLOUDINARY_CLOUD_NAME`: `bard6uhv`
   - `CLOUDINARY_API_KEY`: `282481261846336`
   - `CLOUDINARY_API_SECRET`: `7mpBSuXI_KRC-rqYuEd0ZxospHk`

### 3. Frontend: AWS Amplify
1. Go to AWS Amplify Console -> **New app** -> **Host web app**.
2. Select **GitHub** -> `Sahil-Pawar/TravelSync` (branch: `main`).
3. Set app root: `TravelSync/frontend`.
4. Environment variables:
   - `VITE_API_BASE_URL`: `https://<YOUR-APP-RUNNER-URL>/api`
   - `VITE_WS_URL`: `wss://<YOUR-APP-RUNNER-URL>/ws`
5. Click **Save and Deploy**.

---

## Option 3: Deploy on Google Cloud (Cloud Run)

### 1. Prerequisites
Install and authenticate the Google Cloud SDK:
```bash
gcloud auth login
gcloud config set project <YOUR-PROJECT-ID>
```

### 2. Run Automated Cloud Run Deployment
Run the automated deployment script:
```bash
chmod +x deploy-gcp.sh
./deploy-gcp.sh
```

### 3. Using Cloud SQL for MySQL
1. Create a MySQL instance in Cloud SQL:
```bash
gcloud sql instances create travelsync-db \
    --database-version=MYSQL_8_0 \
    --tier=db-f1-micro \
    --region=us-central1
```
2. Link the Cloud SQL connection to your Cloud Run backend service:
```bash
gcloud run services update travelsync-backend \
    --add-cloudsql-instances <PROJECT-ID>:us-central1:travelsync-db \
    --update-env-vars "SPRING_DATASOURCE_URL=jdbc:mysql:///<DB_NAME>?cloudSqlInstance=<PROJECT-ID>:us-central1:travelsync-db&socketFactory=com.google.cloud.sql.mysql.SocketFactory"
```

---

## Option 4: Local Docker Compose (Testing Deployment Locally)

To test the entire containerized deployment on your local computer:

```bash
docker compose up -d --build
```

Access points:
- **Frontend**: http://localhost:80 (or http://localhost:3000)
- **Backend API**: http://localhost:8080/api
- **MySQL Database**: `localhost:3307`

To shut down:
```bash
docker compose down
```

---

## Environment Variables Reference

| Variable | Description | Default |
|---|---|---|
| `PORT` | Backend server port | `8080` |
| `SPRING_DATASOURCE_URL` | MySQL JDBC Connection String | `jdbc:mysql://localhost:3307/travelsync_db` |
| `SPRING_DATASOURCE_USERNAME` | Database username | `root` |
| `SPRING_DATASOURCE_PASSWORD` | Database password | `root` |
| `SPRING_JPA_HIBERNATE_DDL_AUTO` | Hibernate schema mode (`update`, `validate`) | `update` |
| `JWT_SECRET` | Secret key for JWT signing | *(Preconfigured default)* |
| `JWT_EXPIRATION` | Token validity duration in milliseconds | `86400000` (24 hours) |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary storage account name | `bard6uhv` |
| `CLOUDINARY_API_KEY` | Cloudinary API key | `282481261846336` |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | `7mpBSuXI_KRC-rqYuEd0ZxospHk` |
| `VITE_API_BASE_URL` | Frontend REST API endpoint | `http://localhost:8080/api` |
| `VITE_WS_URL` | Frontend WebSocket endpoint | `ws://localhost:8080/ws` |
