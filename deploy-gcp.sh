#!/bin/bash
# ==============================================================================
# TravelSync - Google Cloud Run Deployment Script
# ==============================================================================

set -e

# Configuration
REGION="${GCP_REGION:-us-central1}"
PROJECT_ID="$(gcloud config get-value project 2>/dev/null)"

if [ -z "$PROJECT_ID" ]; then
    echo "[-] Error: No active GCP project configured."
    echo "    Please run: gcloud config set project <YOUR_PROJECT_ID>"
    exit 1
fi

echo "========================================================"
echo " Starting TravelSync deployment on Google Cloud Run..."
echo " GCP Project: $PROJECT_ID | Region: $REGION"
echo "========================================================"

# Enable required GCP APIs
echo "[*] Enabling Cloud Run, Cloud Build, and Artifact Registry APIs..."
gcloud services enable \
    run.googleapis.com \
    cloudbuild.googleapis.com \
    artifactregistry.googleapis.com

# 1. Deploy Spring Boot Backend to Cloud Run
echo "[*] Submitting backend build to Google Cloud Build & deploying to Cloud Run..."
cd travelsync-backend/travelsync-backend

gcloud run deploy travelsync-backend \
    --source . \
    --region "$REGION" \
    --platform managed \
    --allow-unauthenticated \
    --port 8080 \
    --memory 1Gi \
    --set-env-vars "SPRING_JPA_HIBERNATE_DDL_AUTO=update"

# Retrieve Backend URL
BACKEND_URL=$(gcloud run services describe travelsync-backend --region "$REGION" --format 'value(status.url)')
echo "[+] Backend deployed successfully at: $BACKEND_URL"

# 2. Deploy Frontend to Cloud Run
echo "[*] Building and deploying frontend connected to $BACKEND_URL..."
cd ../../TravelSync/frontend

gcloud run deploy travelsync-frontend \
    --source . \
    --region "$REGION" \
    --platform managed \
    --allow-unauthenticated \
    --port 80 \
    --memory 512Mi \
    --set-env-vars "VITE_API_BASE_URL=${BACKEND_URL}/api"

FRONTEND_URL=$(gcloud run services describe travelsync-frontend --region "$REGION" --format 'value(status.url)')

echo "========================================================"
echo " TravelSync Google Cloud Deployment Complete!"
echo " Live Frontend: $FRONTEND_URL"
echo " Live Backend API: $BACKEND_URL/api"
echo "========================================================"
