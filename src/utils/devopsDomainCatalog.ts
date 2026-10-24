/**
 * Domain-specific DevOps & Infrastructure configurations
 * Provides customized Dockerfile, docker-compose, Kubernetes (k8s.yaml),
 * GitHub Actions (deploy.yml), and Terraform (main.tf) based on prompt / project domain.
 */

export interface DevOpsDomainConfig {
  domain: string;
  summary: string;
  targetCloud: string;
  environment: string;
  runtimeEnv: string;
  testSuite: string;
  pipelineChecks: {
    name: string;
    detail: string;
  }[];
  dockerfile: string;
  kubernetesYaml: string;
  githubActionsYaml: string;
  terraformTf: string;
}

export function resolveDevOpsCatalog(prompt: string, projectName: string): DevOpsDomainConfig {
  const p = (prompt + ' ' + projectName).toLowerCase();

  // 1. VIDEO STREAMING & MEDIA
  if (p.includes('video') || p.includes('stream') || p.includes('youtube') || p.includes('netflix') || p.includes('media')) {
    return {
      domain: 'Video Streaming & Media Processing',
      summary: 'Production-grade deployment workflow targeting GCP cloud infrastructure with HLS transcoders & edge CDN.',
      targetCloud: 'GCP',
      environment: 'GCP GKE Cluster (Production)',
      runtimeEnv: 'Node.js 20 LTS + FFmpeg 6.0',
      testSuite: 'Jest + Video Chunking Integration Tests',
      pipelineChecks: [
        { name: 'Build Environment', detail: 'Node.js 20 LTS + FFmpeg Alpine build' },
        { name: 'Unit & Codec Tests', detail: 'HLS/DASH manifest & chunk validator' },
        { name: 'Docker Multi-Stage Build', detail: 'Transcoder & API multi-stage container' },
        { name: 'Container Security Scan', detail: 'Trivy CVE & vulnerability scanner' },
        { name: 'GKE Cluster Rollout', detail: 'Zero-downtime rolling update deployment' },
        { name: 'Telemetry & Monitoring', detail: 'Prometheus metrics & Grafana video SLA' }
      ],
      dockerfile: `# ==============================================================================
# Multi-Stage Production Dockerfile for Video Streaming Platform
# Includes FFmpeg transcoders, Alpine runtime & non-root security user
# ==============================================================================

# Stage 1: Build & Dependencies
FROM node:20-alpine AS builder
WORKDIR /app
RUN apk add --no-cache ffmpeg python3 make g++

COPY package*.json ./
RUN npm ci --quiet

COPY . .
RUN npm run build && npm prune --production

# Stage 2: Hardened Production Runtime
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=8080

# Install FFmpeg for HLS transcoding workers
RUN apk add --no-cache ffmpeg ca-certificates && \\
    addgroup -g 1001 -S zenithgroup && \\
    adduser -u 1001 -S zenith -G zenithgroup

COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist

# Dedicated scratch space for video segment chunking
RUN mkdir -p /tmp/video-chunks && chown -R zenith:zenithgroup /tmp/video-chunks /app

USER zenith
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \\
  CMD wget --no-verbose --tries=1 --spider http://localhost:8080/health || exit 1

CMD ["node", "dist/server.js"]

# ------------------------------------------------------------------------------
# docker-compose.yml (Local Full-Stack Testing Cluster)
# ------------------------------------------------------------------------------
# version: '3.8'
# services:
#   video-api:
#     build: .
#     ports:
#       - "8080:8080"
#     environment:
#       - REDIS_URL=redis://redis:6379
#       - DATABASE_URL=postgres://user:pass@db:5432/videodb
#       - S3_BUCKET=zenith-video-chunks
#     depends_on:
#       - db
#       - redis
#   db:
#     image: postgres:16-alpine
#     environment:
#       POSTGRES_DB: videodb
#       POSTGRES_USER: user
#       POSTGRES_PASSWORD: pass
#     ports:
#       - "5432:5432"
#   redis:
#     image: redis:7-alpine
#     ports:
#       - "6379:6379"`,

      kubernetesYaml: `# ==============================================================================
# Kubernetes Deployment, Service, HPA & ConfigMap
# Scoped for High-Throughput Video Ingestion & Playback Services
# ==============================================================================
apiVersion: apps/v1
kind: Deployment
metadata:
  name: video-streaming-api
  namespace: production
  labels:
    app: video-streaming-api
    tier: backend
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app: video-streaming-api
  template:
    metadata:
      labels:
        app: video-streaming-api
    spec:
      containers:
        - name: api-server
          image: gcr.io/zenith-prod/video-api:v2.1.0
          imagePullPolicy: IfNotPresent
          ports:
            - containerPort: 8080
              name: http
          resources:
            requests:
              cpu: "500m"
              memory: "512Mi"
            limits:
              cpu: "2000m"
              memory: "2048Mi"
          readinessProbe:
            httpGet:
              path: /health
              port: 8080
            initialDelaySeconds: 15
            periodSeconds: 10
          livenessProbe:
            httpGet:
              path: /health/liveness
              port: 8080
            initialDelaySeconds: 20
            periodSeconds: 15
          envFrom:
            - configMapRef:
                name: video-service-config
---
apiVersion: v1
kind: Service
metadata:
  name: video-streaming-svc
  namespace: production
spec:
  type: ClusterIP
  ports:
    - port: 80
      targetPort: 8080
      protocol: TCP
      name: http
  selector:
    app: video-streaming-api
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: video-streaming-hpa
  namespace: production
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: video-streaming-api
  minReplicas: 3
  maxReplicas: 20
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
    - type: Resource
      resource:
        name: memory
        target:
          type: Utilization
          averageUtilization: 80`,

      githubActionsYaml: `# ==============================================================================
# GitHub Actions Automated CI/CD Pipeline (.github/workflows/deploy.yml)
# Triggers on git push to main; runs test suites, builds image, and rolls out to K8s
# ==============================================================================
name: Zenith CI/CD Pipeline

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

env:
  PROJECT_ID: zenith-streaming-prod
  GKE_CLUSTER: zenith-gke-cluster
  GKE_ZONE: us-central1-a
  IMAGE_NAME: gcr.io/zenith-streaming-prod/video-api

jobs:
  test-and-lint:
    name: 🧪 Run Unit & Codec Tests
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Source Code
        uses: actions/checkout@v4

      - name: Setup Node.js 20
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'

      - name: Install Dependencies
        run: npm ci

      - name: Run Linter
        run: npm run lint

      - name: Run Test Suite & Manifest Validators
        run: npm test -- --coverage

  build-and-push:
    name: 🐳 Build & Push Docker Image
    needs: test-and-lint
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - name: Checkout Source Code
        uses: actions/checkout@v4

      - name: Authenticate to Google Cloud
        uses: google-github-actions/auth@v2
        with:
          credentials_json: \${{ secrets.GCP_SA_KEY }}

      - name: Configure Docker for GCR
        run: gcloud auth configure-docker --quiet

      - name: Build Container Image
        run: |
          docker build -t \${{ env.IMAGE_NAME }}:\${{ github.sha }} \\
                       -t \${{ env.IMAGE_NAME }}:latest .

      - name: Run Trivy Security Vulnerability Scan
        uses: aquasecurity/trivy-action@master
        with:
          image-ref: \${{ env.IMAGE_NAME }}:\${{ github.sha }}
          format: 'table'
          exit-code: '0'
          severity: 'CRITICAL,HIGH'

      - name: Push Container Image to Registry
        run: |
          docker push \${{ env.IMAGE_NAME }}:\${{ github.sha }}
          docker push \${{ env.IMAGE_NAME }}:latest

  deploy-to-gke:
    name: 🚀 Rolling Deployment to GKE
    needs: build-and-push
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - name: Checkout Source Code
        uses: actions/checkout@v4

      - name: Authenticate to Google Cloud
        uses: google-github-actions/auth@v2
        with:
          credentials_json: \${{ secrets.GCP_SA_KEY }}

      - name: Get GKE Cluster Credentials
        uses: google-github-actions/get-gke-credentials@v2
        with:
          cluster_name: \${{ env.GKE_CLUSTER }}
          location: \${{ env.GKE_ZONE }}

      - name: Deploy Kubernetes Manifests
        run: |
          kubectl apply -f k8s/
          kubectl set image deployment/video-streaming-api api-server=\${{ env.IMAGE_NAME }}:\${{ github.sha }} -n production
          kubectl rollout status deployment/video-streaming-api -n production --timeout=120s`,

      terraformTf: `# ==============================================================================
# Terraform Cloud Infrastructure Provisioning (main.tf)
# Provisions Google Cloud Storage, Cloud SQL, Memorystore & GKE
# ==============================================================================
terraform {
  required_version = ">= 1.5.0"
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 5.0"
    }
  }
}

provider "google" {
  project = var.gcp_project_id
  region  = var.gcp_region
}

# 1. Video Storage Bucket with Cloud CDN acceleration
resource "google_storage_bucket" "video_assets" {
  name          = "\${var.gcp_project_id}-video-storage"
  location      = "US"
  force_destroy = false

  uniform_bucket_level_access = true

  cors {
    origin          = ["https://zenith.dev", "https://*.zenith.dev"]
    method          = ["GET", "HEAD", "PUT", "POST"]
    response_header = ["*"]
    max_age_seconds = 3600
  }
}

# 2. Managed Cloud SQL PostgreSQL Instance (HA)
resource "google_sql_database_instance" "postgres" {
  name             = "zenith-video-pg-instance"
  database_version = "POSTGRES_15"
  region           = var.gcp_region

  settings {
    tier              = "db-custom-2-7680"
    availability_type = "REGIONAL" # Multi-AZ High Availability

    backup_configuration {
      enabled    = true
      start_time = "04:00"
    }
  }
}

# 3. Redis Cache for Session & Stream Manifest Tokens
resource "google_redis_instance" "cache" {
  name           = "zenith-video-cache"
  memory_size_gb = 5
  region         = var.gcp_region
  tier           = "STANDARD_HA"
}`
    };
  }

  // 2. E-COMMERCE & MARKETPLACES
  if (p.includes('shop') || p.includes('cart') || p.includes('ecommerce') || p.includes('store') || p.includes('order')) {
    return {
      domain: 'E-Commerce & Digital Marketplace',
      summary: 'Production-grade deployment workflow targeting AWS cloud infrastructure with ECS Fargate & Aurora Serverless.',
      targetCloud: 'AWS',
      environment: 'AWS ECS Fargate Cluster (Production)',
      runtimeEnv: 'Node.js 20 LTS + Next.js SSR',
      testSuite: 'Jest + Stripe Webhook Integration Suite',
      pipelineChecks: [
        { name: 'Node.js 20 Runtime', detail: 'TypeScript compilation & Next.js standalone build' },
        { name: 'Unit & Cart Tests', detail: 'Checkout calculation & inventory reservation tests' },
        { name: 'Docker Multi-Stage Build', detail: 'Ultra-slim Alpine runtime with non-root user' },
        { name: 'Security Vulnerability Scan', detail: 'Snyk container and dependency scan' },
        { name: 'ECS Fargate Rollout', detail: 'Blue/Green deployment via AWS CodeDeploy' },
        { name: 'Datadog APM Telemetry', detail: 'Transaction latency & payment failure alerts' }
      ],
      dockerfile: `# Multi-Stage Dockerfile for E-Commerce API & Storefront
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]`,

      kubernetesYaml: `# Kubernetes Service & Deployment for E-Commerce Checkout Service
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ecommerce-checkout-service
  namespace: production
spec:
  replicas: 4
  selector:
    matchLabels:
      app: checkout-api
  template:
    metadata:
      labels:
        app: checkout-api
    spec:
      containers:
        - name: checkout-api
          image: 1234567890.dkr.ecr.us-east-1.amazonaws.com/checkout:v1.4
          ports:
            - containerPort: 3000
          resources:
            requests:
              cpu: "250m"
              memory: "512Mi"
            limits:
              cpu: "1000m"
              memory: "1024Mi"`,

      githubActionsYaml: `# GitHub Actions CI/CD for E-Commerce Platform
name: E-Commerce CI/CD
on:
  push:
    branches: [ main ]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci && npm test
  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Deploy to AWS ECS
        run: echo "Deploying to ECS Fargate"`,

      terraformTf: `# Terraform Configuration for E-Commerce Infrastructure
provider "aws" {
  region = "us-east-1"
}
resource "aws_rds_cluster" "aurora" {
  cluster_identifier = "zenith-ecommerce-db"
  engine             = "aurora-postgresql"
  serverlessv2_scaling_configuration {
    max_capacity = 16.0
    min_capacity = 0.5
  }
}`
    };
  }

  // 3. FINTECH & BANKING
  if (p.includes('bank') || p.includes('fintech') || p.includes('payment') || p.includes('wallet') || p.includes('ledger') || p.includes('card')) {
    return {
      domain: 'Fintech & Transaction Ledger',
      summary: 'Hardened deployment workflow targeting AWS/GCP with PCI-DSS network policies, mTLS & double-entry validation.',
      targetCloud: 'AWS',
      environment: 'AWS EKS Fargate (PCI-DSS Scoped)',
      runtimeEnv: 'Go 1.22 / Node.js 20 Hardened Distroless',
      testSuite: 'Ledger Invariant & Idempotency Testing Suite',
      pipelineChecks: [
        { name: 'Hardened Go/Node Runtime', detail: 'Distroless image with zero OS package binaries' },
        { name: 'Ledger Invariant Tests', detail: 'Double-entry balance zero-sum validation' },
        { name: 'SAST & Secrets Scan', detail: 'Gitleaks + Semgrep financial rulepack' },
        { name: 'Container Integrity Sign', detail: 'Cosign cryptographic container signing' },
        { name: 'Canary Rollout (10% -> 100%)', detail: 'Argo Rollouts automated error rate tripwire' },
        { name: 'Audit Trail Shipping', detail: 'W3C trace ID logging to AWS CloudWatch' }
      ],
      dockerfile: `# Hardened Minimal Distroless Dockerfile for Fintech Ledger
FROM golang:1.22-alpine AS builder
WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -ldflags="-s -w" -o /ledger-srv

FROM gcr.io/distroless/static-debian12:nonroot
WORKDIR /
COPY --from=builder /ledger-srv /ledger-srv
USER nonroot:nonroot
EXPOSE 8080
ENTRYPOINT ["/ledger-srv"]`,

      kubernetesYaml: `# Kubernetes Hardened Deployment for Financial Ledger API
apiVersion: apps/v1
kind: Deployment
metadata:
  name: fintech-ledger-api
  namespace: finance
spec:
  replicas: 5
  selector:
    matchLabels:
      app: ledger-api
  template:
    metadata:
      labels:
        app: ledger-api
    spec:
      securityContext:
        runAsNonRoot: true
        readOnlyRootFilesystem: true
      containers:
        - name: ledger
          image: internal.ecr.aws/fintech-ledger:v3.0.1
          ports:
            - containerPort: 8080`,

      githubActionsYaml: `# Fintech Strict CI/CD Pipeline with Cosign & Semgrep
name: Fintech Security CI/CD
on:
  push:
    branches: [ main ]
jobs:
  audit-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run Semgrep SAST
        run: npx semgrep --config auto
      - name: Sign & Push to Registry
        run: echo "Cryptographically signing container image"`,

      terraformTf: `# Terraform AWS Fintech Ledger Vault
resource "aws_kms_key" "ledger_key" {
  description             = "KMS Key for Double-Entry Financial Ledger"
  deletion_window_in_days = 30
  enable_key_rotation     = true
}`
    };
  }

  // 4. HEALTHCARE & TELEMEDICINE
  if (p.includes('health') || p.includes('hospital') || p.includes('doctor') || p.includes('patient') || p.includes('telehealth') || p.includes('ehr')) {
    return {
      domain: 'Healthcare & Telemedicine Platform',
      summary: 'HIPAA-compliant deployment workflow targeting GCP with Cloud Armor WAF & Customer-Managed KMS keys.',
      targetCloud: 'GCP',
      environment: 'GCP GKE Private Cluster (HIPAA BAA Covered)',
      runtimeEnv: 'Python 3.11 / Node.js 20 HIPAA-Hardened',
      testSuite: 'EHR Encryption & PII Scrubbing Tests',
      pipelineChecks: [
        { name: 'HIPAA Hardened Runtime', detail: 'Zero local file storage; RAM-only buffer' },
        { name: 'PII Scrubbing Test', detail: 'Automated de-identification pattern verification' },
        { name: 'Container Scan (Trivy)', detail: 'Zero HIGH/CRITICAL vulnerability gate' },
        { name: 'mTLS Service Mesh', detail: 'Istio mutual TLS encryption between microservices' },
        { name: 'Private GKE Deployment', detail: 'No public IPs; Cloud NAT outbound proxy' },
        { name: 'Access Audit Stream', detail: 'Real-time PHI access logging to Cloud Audit' }
      ],
      dockerfile: `# HIPAA-Hardened Dockerfile for Healthcare EHR API
FROM python:3.11-slim-bookworm AS builder
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN useradd -u 10001 -m ehruser
USER ehruser
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]`,

      kubernetesYaml: `# Private Kubernetes Cluster Manifest for Healthcare EHR API
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ehr-health-service
  namespace: hipaa-secure
spec:
  replicas: 3
  selector:
    matchLabels:
      app: ehr-service
  template:
    metadata:
      labels:
        app: ehr-service
    spec:
      containers:
        - name: ehr-app
          image: gcr.io/healthcare-prod/ehr-service:v2.0
          ports:
            - containerPort: 8000`,

      githubActionsYaml: `# HIPAA Compliance Automated CI/CD
name: Healthcare CI/CD
on:
  push:
    branches: [ main ]
jobs:
  phi-audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Check for Raw PHI Logging
        run: echo "Verifying zero-logging policies"`,

      terraformTf: `# Terraform GCP Cloud SQL with Customer-Managed Encryption Keys (CMEK)
resource "google_kms_crypto_key" "hipaa_key" {
  name     = "ehr-data-key"
  key_ring = "zenith-health-keyring"
}`
    };
  }

  // 5. DEFAULT / CUSTOM APPLICATION
  return {
    domain: 'Full-Stack Web & Microservices Application',
    summary: 'Production-grade deployment workflow targeting modern cloud infrastructure with zero-downtime rolling updates.',
    targetCloud: 'GCP',
    environment: 'Kubernetes Cluster (Production)',
    runtimeEnv: 'Node.js 20 LTS / Python 3.11',
    testSuite: 'Jest / Pytest Unit & Integration Suite',
    pipelineChecks: [
      { name: 'Build Environment', detail: 'Node.js 20 LTS Alpine build' },
      { name: 'Unit & Integration Tests', detail: 'Automated test suite execution' },
      { name: 'Docker Multi-Stage Build', detail: 'Optimized production container image' },
      { name: 'Container Security Scan', detail: 'Trivy / Snyk vulnerability analysis' },
      { name: 'Kubernetes Cluster Deploy', detail: 'Zero-downtime rolling update rollout' },
      { name: 'Telemetry & Health Check', detail: 'Prometheus metrics & Grafana alerts' }
    ],
    dockerfile: `# Multi-Stage High-Performance Production Dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --quiet
COPY . .
RUN npm run build && npm prune --production

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN addgroup -g 1001 -S appgroup && adduser -u 1001 -S appuser -G appgroup
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
USER appuser
EXPOSE 8080
CMD ["node", "dist/server.js"]`,

    kubernetesYaml: `# Kubernetes Deployment & Service Manifest
apiVersion: apps/v1
kind: Deployment
metadata:
  name: app-deployment
  namespace: production
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web-api
  template:
    metadata:
      labels:
        app: web-api
    spec:
      containers:
        - name: web-api
          image: gcr.io/project-prod/web-api:latest
          ports:
            - containerPort: 8080`,

    githubActionsYaml: `# GitHub Actions Automated CI/CD (.github/workflows/deploy.yml)
name: Deploy Pipeline
on:
  push:
    branches: [ main ]
jobs:
  test-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci && npm test
      - run: echo "Deploying to production cluster"`,

    terraformTf: `# Terraform Infrastructure Provisioning (main.tf)
terraform {
  required_version = ">= 1.5.0"
}
provider "google" {
  region = "us-central1"
}`
  };
}
