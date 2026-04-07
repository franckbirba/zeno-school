# ============================================
# EPITECH SCHOOL MANAGEMENT PLATFORM
# Docker Stack Management Makefile
# ============================================

.PHONY: help init up down logs restart shell-api shell-db test test-api lint build seed openapi \
        up-build status clean prune backup-mongo restore-mongo \
        dev-local dev dev-stop dev-all \
        restart-api restart-app \
        logs-api logs-app logs-mongo \
        setup-docuseal-webhook init-docuseal-webhook list-docuseal-webhooks shell-docuseal \
        seed-reference-data seed-all audit-ux audit-ux-quick \
        permify-up permify-logs permify-status permify-init permify-migrate shell-permify \
        shell-mongo shell-app shell-moodle shell-postgres \
        down-volumes fix-moodle rebuild-moodle reset-service \
        landing-dev landing-build landing-preview \
        ci ci-quick ci-docker

# Default target
.DEFAULT_GOAL := help

# Load .env file if exists
-include .env
export

# ── Compose file for dev commands ──────────────────────────────────────────────
DEV_COMPOSE := docker-compose.dev.yml

# DocuSeal webhook URL (can be overridden via .env or command line)
DOCUSEAL_WEBHOOK_URL ?= http://host.docker.internal:3002/api/webhooks/docuseal

# Colors for output
RED    := \033[0;31m
GREEN  := \033[0;32m
YELLOW := \033[0;33m
BLUE   := \033[0;34m
NC     := \033[0m # No Color

## ===== HELP =====

help: ## Show this help message
	@echo "$(BLUE)========================================"
	@echo "EPITECH DOCKER STACK - COMMANDS"
	@echo "========================================$(NC)"
	@awk 'BEGIN {FS = ":.*##"; printf "\n"} /^[a-zA-Z_-]+:.*?##/ { printf "  $(GREEN)%-20s$(NC) %s\n", $$1, $$2 } /^##/ { printf "\n$(YELLOW)%s$(NC)\n", substr($$0, 4) }' $(MAKEFILE_LIST)
	@echo ""

## ===== INITIALIZATION =====

init: ## First-time setup: copy .env files, build images, start services
	@echo "$(BLUE)Initializing Epitech Docker Stack...$(NC)"
	@if [ ! -f .env ]; then \
		echo "$(YELLOW)Creating .env from .env.example$(NC)"; \
		cp .env.example .env; \
		echo "$(GREEN).env created — please review and update it!$(NC)"; \
	fi
	@if [ ! -f server/.env ]; then \
		echo "$(YELLOW)Creating server/.env from server/.env.example$(NC)"; \
		cp server/.env.example server/.env; \
		echo "$(GREEN)server/.env created — please review and update it!$(NC)"; \
	fi
	@echo "$(GREEN)Building dev images...$(NC)"
	docker compose -f $(DEV_COMPOSE) build
	@echo "$(GREEN)Starting dev services...$(NC)"
	docker compose -f $(DEV_COMPOSE) up -d
	@sleep 5
	@$(MAKE) status
	@echo ""
	@echo "$(GREEN)========================================"
	@echo "INITIALIZATION COMPLETE!"
	@echo "========================================$(NC)"
	@echo "$(BLUE)Access your services:$(NC)"
	@echo "  - Frontend:        http://localhost:5173"
	@echo "  - API:             http://localhost:3001"
	@echo "  - MinIO Console:   http://localhost:9001"
	@echo "  - Log viewer:      http://localhost:9999"
	@echo ""
	@echo "$(YELLOW)Next steps:$(NC)"
	@echo "  1. Review and update .env and server/.env"
	@echo "  2. Check status: make status"
	@echo "  3. View logs: make logs"
	@echo ""

## ===== STACK MANAGEMENT =====

up: ## Start all dev services (docker-compose.dev.yml)
	@echo "$(GREEN)Starting dev stack...$(NC)"
	docker compose -f $(DEV_COMPOSE) up -d
	@echo "$(GREEN)Stack started! Check status with: make status$(NC)"

up-build: ## Build and start all dev services
	@echo "$(GREEN)Building and starting dev stack...$(NC)"
	docker compose -f $(DEV_COMPOSE) up -d --build

down: ## Stop all dev services (preserve data volumes)
	@echo "$(RED)Stopping dev stack...$(NC)"
	docker compose -f $(DEV_COMPOSE) down

down-volumes: ## Stop dev services and remove volumes (WARNING: deletes all data)
	@echo "$(RED)WARNING: This will delete all data!$(NC)"
	@read -p "Are you sure? [y/N] " -n 1 -r; \
	echo; \
	if [[ $$REPLY =~ ^[Yy]$$ ]]; then \
		docker compose -f $(DEV_COMPOSE) down -v; \
		echo "$(RED)All volumes removed$(NC)"; \
	else \
		echo "$(GREEN)Cancelled$(NC)"; \
	fi

restart: ## Restart all dev services
	@echo "$(YELLOW)Restarting dev stack...$(NC)"
	docker compose -f $(DEV_COMPOSE) restart

build: ## Build all dev Docker images
	@echo "$(YELLOW)Building dev images...$(NC)"
	docker compose -f $(DEV_COMPOSE) build

status: ## Show status of all dev services
	@echo "$(BLUE)========================================"
	@echo "DOCKER DEV SERVICES STATUS"
	@echo "========================================$(NC)"
	@docker compose -f $(DEV_COMPOSE) ps
	@echo ""

## ===== SERVICE-SPECIFIC RESTART =====

restart-api: ## Restart backend API container only
	docker compose -f $(DEV_COMPOSE) restart backend

restart-app: ## Restart frontend container only
	docker compose -f $(DEV_COMPOSE) restart frontend

## ===== LOGS & MONITORING =====

logs: ## Follow logs from all dev services (last 100 lines)
	docker compose -f $(DEV_COMPOSE) logs -f --tail=100

logs-api: ## Follow backend API logs
	docker compose -f $(DEV_COMPOSE) logs -f --tail=100 backend

logs-app: ## Follow frontend logs
	docker compose -f $(DEV_COMPOSE) logs -f --tail=100 frontend

logs-mongo: ## Follow MongoDB logs
	docker compose -f $(DEV_COMPOSE) logs -f --tail=100 mongodb

## ===== SHELL ACCESS =====

shell-api: ## Open shell in the backend API container
	docker compose -f $(DEV_COMPOSE) exec backend sh

shell-db: ## Open MongoDB shell (mongosh) in the database container
	docker compose -f $(DEV_COMPOSE) exec mongodb mongosh \
		-u $${MONGO_ROOT_USER:-admin} \
		-p $${MONGO_ROOT_PASSWORD:-admin_password} \
		--authenticationDatabase admin

## ===== TESTING & QUALITY =====

test: ## Run all tests (frontend + API)
	@echo "$(BLUE)Running all tests...$(NC)"
	npm run test
	@$(MAKE) test-api

test-api: ## Run API tests inside the backend container
	@echo "$(BLUE)Running API tests...$(NC)"
	docker compose -f $(DEV_COMPOSE) exec backend npm test

lint: ## Lint the frontend source code
	@echo "$(BLUE)Linting frontend code...$(NC)"
	npm run lint

## ===== LOCAL CI (mirrors GitHub Actions pipeline) =====

ci: ## Run the FULL CI pipeline locally (same as GitHub Actions)
	@echo "$(BLUE)════════════════════════════════════════$(NC)"
	@echo "$(BLUE)  LOCAL CI PIPELINE — mirrors deploy.yml $(NC)"
	@echo "$(BLUE)════════════════════════════════════════$(NC)"
	@echo ""
	@START=$$(date +%s); \
	echo "$(BLUE)[1/7] Backend tests...$(NC)" && \
	cd server && npm ci --silent && npm run test && cd .. && \
	echo "" && \
	echo "$(BLUE)[2/7] Backend dependency audit...$(NC)" && \
	cd server && npm audit --audit-level=high && cd .. && \
	echo "" && \
	echo "$(BLUE)[3/7] Frontend lint...$(NC)" && \
	npm ci --silent && npm run lint && \
	echo "" && \
	echo "$(BLUE)[4/7] Frontend dependency audit...$(NC)" && \
	npm audit --audit-level=high && \
	echo "" && \
	echo "$(BLUE)[5/8] Frontend build (Vite production)...$(NC)" && \
	npm run build && \
	echo "" && \
	echo "$(BLUE)[6/8] Landing build (Astro production)...$(NC)" && \
	cd landing && npm ci --silent && npm run build && cd .. && \
	echo "" && \
	echo "$(BLUE)[7/8] Docker build — epitech-app (frontend + landing)...$(NC)" && \
	docker build -f Dockerfile.prod --no-cache \
		--build-arg VITE_API_URL=http://localhost:3001 \
		--build-arg VITE_DOCUSEAL_URL=http://localhost:3003 \
		--build-arg VITE_MOODLE_URL=http://localhost:8083 \
		--build-arg VITE_MOODLE_API_URL=http://localhost:8083/webservice/rest/server.php \
		-t epitech-app:ci-test . && \
	echo "" && \
	echo "$(BLUE)[8/8] Docker build — epitech-api (backend)...$(NC)" && \
	docker build -f server/Dockerfile --no-cache \
		--build-arg API_HOST=localhost \
		-t epitech-api:ci-test ./server && \
	echo "" && \
	END=$$(date +%s) && \
	ELAPSED=$$((END - START)) && \
	echo "$(GREEN)════════════════════════════════════════$(NC)" && \
	echo "$(GREEN)  ✅ CI PIPELINE PASSED ($${ELAPSED}s)$(NC)" && \
	echo "$(GREEN)════════════════════════════════════════$(NC)" && \
	echo "" && \
	echo "$(GREEN)Docker images built:$(NC)" && \
	docker images | grep -E "epitech-(app|api)\s+ci-test" && \
	echo "" && \
	echo "$(GREEN)Safe to push!$(NC)"

ci-quick: ## Quick CI check (lint + tests only, no Docker build)
	@echo "$(BLUE)════════════════════════════════════════$(NC)"
	@echo "$(BLUE)  QUICK CI CHECK (no Docker build)     $(NC)"
	@echo "$(BLUE)════════════════════════════════════════$(NC)"
	@START=$$(date +%s); \
	echo "$(BLUE)[1/4] Backend tests...$(NC)" && \
	cd server && npm run test && cd .. && \
	echo "" && \
	echo "$(BLUE)[2/4] Frontend lint...$(NC)" && \
	npm run lint && \
	echo "" && \
	echo "$(BLUE)[3/4] Frontend build...$(NC)" && \
	npm run build && \
	echo "" && \
	echo "$(BLUE)[4/4] Dependency audits...$(NC)" && \
	npm audit --audit-level=high && \
	cd server && npm audit --audit-level=high && cd .. && \
	echo "" && \
	END=$$(date +%s) && \
	ELAPSED=$$((END - START)) && \
	echo "$(GREEN)════════════════════════════════════════$(NC)" && \
	echo "$(GREEN)  ✅ QUICK CI PASSED ($${ELAPSED}s)$(NC)" && \
	echo "$(GREEN)════════════════════════════════════════$(NC)"

ci-docker: ## Build and verify Docker images only (skip tests/lint)
	@echo "$(BLUE)Building Docker images (CI test)...$(NC)"
	docker build -f Dockerfile.prod --no-cache \
		--build-arg VITE_API_URL=http://localhost:3001 \
		-t epitech-app:ci-test .
	docker build -f server/Dockerfile --no-cache \
		--build-arg API_HOST=localhost \
		-t epitech-api:ci-test ./server
	@echo ""
	@echo "$(GREEN)Verifying built assets...$(NC)"
	@docker run --rm epitech-app:ci-test ls -lah /usr/share/nginx/html/app/assets/ | head -10
	@echo "$(GREEN)Verifying landing page...$(NC)"
	@docker run --rm epitech-app:ci-test ls -lah /usr/share/nginx/html/landing/ | head -10
	@echo ""
	@echo "$(GREEN)✅ Docker images built successfully$(NC)"
	@docker images | grep -E "epitech-(app|api)\s+ci-test"

## ===== BUILD =====

build-frontend: ## Build the frontend for production (Vite)
	@echo "$(YELLOW)Building frontend for production...$(NC)"
	npm run build

## ===== DATA SEEDING =====

seed: ## Seed all data (reference data + defaults)
	@$(MAKE) seed-all

seed-reference-data: ## Seed reference data (career, planning, settings, etc.)
	@echo "$(YELLOW)Seeding reference data...$(NC)"
	cd server && node scripts/seed-reference-data.js
	@echo "$(GREEN)Reference data seeded!$(NC)"

seed-all: seed-reference-data ## Seed all data
	@echo "$(GREEN)All data seeded!$(NC)"

## ===== PERMIFY =====

permify-up: ## Start Permify service only
	@echo "$(GREEN)Starting Permify...$(NC)"
	docker compose -f $(DEV_COMPOSE) up -d permify
	@echo "$(GREEN)Permify running on http://localhost:3476 (REST) / localhost:3478 (gRPC)$(NC)"

permify-logs: ## View Permify logs
	docker compose -f $(DEV_COMPOSE) logs -f permify

permify-status: ## Check Permify status
	@echo "$(BLUE)Permify status:$(NC)"
	@docker compose -f $(DEV_COMPOSE) ps permify
	@echo ""
	@curl -s http://localhost:3476/healthz 2>/dev/null && echo "$(GREEN)Permify REST API: healthy$(NC)" || echo "$(RED)Permify REST API: unreachable$(NC)"

permify-init: ## Initialize Permify schema (loads authorization model)
	@echo "$(YELLOW)Initializing Permify schema...$(NC)"
	@if [ -f server/permify/schema.json ]; then \
		curl -s -X POST http://localhost:3476/v1/tenants/zeno/schemas/write \
			-H "Content-Type: application/json" \
			-d @server/permify/schema.json; \
		echo "\n$(GREEN)Schema loaded!$(NC)"; \
	else \
		echo "$(RED)No schema file found at server/permify/schema.json$(NC)"; \
	fi

shell-permify: ## Open Permify REST API in browser
	@echo "$(BLUE)Opening Permify API...$(NC)"
	@open http://localhost:3476 2>/dev/null || xdg-open http://localhost:3476 2>/dev/null || echo "Visit http://localhost:3476"

## ===== OPENAPI =====

openapi: ## Generate OpenAPI spec (server/src/openapi.json)
	@echo "$(BLUE)Generating OpenAPI spec...$(NC)"
	cd server && node src/openapi.js
	@echo "$(GREEN)OpenAPI spec generated at server/src/openapi.json$(NC)"

## ===== BACKUP & RESTORE =====

backup-mongo: ## Backup MongoDB to ./backups/ (timestamped archive)
	@echo "$(GREEN)Backing up MongoDB...$(NC)"
	@mkdir -p ./backups
	docker compose -f $(DEV_COMPOSE) exec -T mongodb \
		mongodump \
		--uri="mongodb://$${MONGO_ROOT_USER:-admin}:$${MONGO_ROOT_PASSWORD:-admin_password}@localhost:27017/?authSource=admin" \
		--archive > ./backups/mongodb_backup_$$(date +%Y%m%d_%H%M%S).archive
	@echo "$(GREEN)Backup saved to ./backups/$(NC)"

restore-mongo: ## Restore MongoDB from latest backup (or BACKUP_FILE=path)
	@if [ -z "$(BACKUP_FILE)" ]; then \
		LATEST=$$(ls -t ./backups/mongodb_backup_*.archive 2>/dev/null | head -1); \
		if [ -z "$$LATEST" ]; then \
			echo "$(RED)No backup files found in ./backups/$(NC)"; \
			exit 1; \
		fi; \
		echo "$(YELLOW)Restoring from: $$LATEST$(NC)"; \
		docker compose -f $(DEV_COMPOSE) exec -T mongodb \
			mongorestore \
			--uri="mongodb://$${MONGO_ROOT_USER:-admin}:$${MONGO_ROOT_PASSWORD:-admin_password}@localhost:27017/?authSource=admin" \
			--archive < $$LATEST; \
	else \
		echo "$(YELLOW)Restoring from: $(BACKUP_FILE)$(NC)"; \
		docker compose -f $(DEV_COMPOSE) exec -T mongodb \
			mongorestore \
			--uri="mongodb://$${MONGO_ROOT_USER:-admin}:$${MONGO_ROOT_PASSWORD:-admin_password}@localhost:27017/?authSource=admin" \
			--archive < $(BACKUP_FILE); \
	fi
	@echo "$(GREEN)Restore completed$(NC)"

## ===== CLEANUP =====

clean: ## Stop containers and prune dangling images
	@echo "$(YELLOW)Cleaning up Docker resources...$(NC)"
	docker compose -f $(DEV_COMPOSE) down
	docker system prune -f
	@echo "$(GREEN)Cleanup completed$(NC)"

prune: ## Deep clean: remove all unused Docker resources (WARNING: destructive)
	@echo "$(RED)WARNING: This will remove all unused Docker resources!$(NC)"
	@read -p "Are you sure? [y/N] " -n 1 -r; \
	echo; \
	if [[ $$REPLY =~ ^[Yy]$$ ]]; then \
		docker system prune -a --volumes -f; \
		echo "$(GREEN)Deep cleanup completed$(NC)"; \
	else \
		echo "$(GREEN)Cancelled$(NC)"; \
	fi

## ===== LOCAL DEVELOPMENT (run app outside Docker) =====

dev-local: ## Start only infrastructure (MongoDB, Redis, MinIO, Permify, Traefik) for local dev
	@echo "$(GREEN)Starting dev infrastructure...$(NC)"
	docker compose -f $(DEV_COMPOSE) up -d mongodb redis minio permify traefik
	@echo ""
	@echo "$(GREEN)Infrastructure ready!$(NC)"
	@echo ""
	@echo "$(BLUE)Next steps — start the 3 servers:$(NC)"
	@echo "  1. Landing:   cd landing && npm run dev     → http://localhost:4321"
	@echo "  2. Frontend:  npm run dev                   → http://localhost:5173/app/"
	@echo "  3. Backend:   cd server && npm run dev       → http://localhost:3002"
	@echo ""
	@echo "$(BLUE)Unified access via Traefik (http://localhost):$(NC)"
	@echo "  - Landing:    http://localhost/              → Astro (4321)"
	@echo "  - App:        http://localhost/app/          → Vite (5173)"
	@echo "  - API:        http://localhost/api/          → Node (3002)"
	@echo "  - Traefik:    http://localhost:8082"
	@echo "  - MinIO:      http://localhost:9001"
	@echo "  - Permify:    http://localhost:3476"

dev: dev-local ## Alias for dev-local

dev-all: dev-local ## Start infrastructure + all 3 dev servers (landing, frontend, backend)
	@echo "$(GREEN)Starting all dev servers...$(NC)"
	@echo "$(YELLOW)Starting landing page (Astro)...$(NC)"
	cd landing && npm run dev &
	@echo "$(YELLOW)Starting frontend (Vite)...$(NC)"
	npm run dev &
	@echo "$(YELLOW)Starting backend (Node.js)...$(NC)"
	cd server && npm run dev &
	@echo ""
	@echo "$(GREEN)All servers started! Access via http://localhost$(NC)"

dev-stop: ## Stop dev infrastructure containers
	@echo "$(YELLOW)Stopping dev infrastructure...$(NC)"
	docker compose -f $(DEV_COMPOSE) stop mongodb redis minio permify traefik

## ===== DOCUSEAL =====

setup-docuseal-webhook: ## Configure DocuSeal webhook (skips if already configured)
	@echo "$(BLUE)Checking DocuSeal webhook configuration...$(NC)"
	@echo "$(BLUE)  Webhook URL: $(DOCUSEAL_WEBHOOK_URL)$(NC)"
	@docker exec epitech-docuseal sh -c 'cd /app && bundle exec rails runner " \
		account = Account.first; \
		if account.nil?; \
			puts \"ERROR: No DocuSeal account found. Please login to DocuSeal first.\"; \
			exit 1; \
		end; \
		target_url = \"$(DOCUSEAL_WEBHOOK_URL)\"; \
		existing = WebhookUrl.all.find { |w| w.url == target_url }; \
		if existing; \
			puts \"Webhook already configured (ID: #{existing.id})\"; \
			puts \"Use make init-docuseal-webhook to reset.\"; \
		else; \
			webhook = WebhookUrl.create!( \
				account_id: account.id, \
				url: target_url, \
				events: %w[form.viewed form.started form.completed form.declined submission.created submission.completed submission.expired], \
				secret: { \"X-Webhook-Secret\" => SecureRandom.hex(32) } \
			); \
			puts \"Webhook created: #{webhook.url}\"; \
		end \
	"'
	@echo "$(GREEN)Done!$(NC)"

init-docuseal-webhook: ## Reset and configure DocuSeal webhook (cleans existing)
	@echo "$(YELLOW)Initializing DocuSeal webhook (cleaning existing)...$(NC)"
	@docker exec epitech-docuseal sh -c 'cd /app && bundle exec rails runner " \
		account = Account.first; \
		if account.nil?; \
			puts \"ERROR: No DocuSeal account found.\"; \
			exit 1; \
		end; \
		deleted = WebhookUrl.destroy_all.count; \
		puts \"Deleted #{deleted} existing webhook(s)\"; \
		webhook = WebhookUrl.create!( \
			account_id: account.id, \
			url: \"$(DOCUSEAL_WEBHOOK_URL)\", \
			events: %w[form.viewed form.started form.completed form.declined submission.created submission.completed submission.expired], \
			secret: { \"X-Webhook-Secret\" => SecureRandom.hex(32) } \
		); \
		puts \"Webhook created: #{webhook.url}\"; \
	"'
	@echo "$(GREEN)DocuSeal webhook initialized!$(NC)"

list-docuseal-webhooks: ## List all configured DocuSeal webhooks
	@echo "$(BLUE)DocuSeal webhooks:$(NC)"
	@docker exec epitech-docuseal sh -c "cd /app && bundle exec rails runner ' \
		WebhookUrl.all.each do |w| \
			puts \"ID: #{w.id}\"; \
			puts \"  URL: #{w.url}\"; \
			puts \"  Events: #{w.events.join(\", \")}\"; \
			puts \"\"; \
		end \
	'"

shell-docuseal: ## Open DocuSeal Rails console
	docker exec -it epitech-docuseal sh -c "cd /app && bundle exec rails console"

## ===== TROUBLESHOOTING =====

reset-service: ## Reset a specific service — usage: make reset-service SERVICE=backend
	@if [ -z "$(SERVICE)" ]; then \
		echo "$(RED)Error: Please specify SERVICE=name$(NC)"; \
		echo "Example: make reset-service SERVICE=backend"; \
		exit 1; \
	fi
	@echo "$(YELLOW)Resetting $(SERVICE)...$(NC)"
	docker compose -f $(DEV_COMPOSE) rm -sf $(SERVICE)
	docker compose -f $(DEV_COMPOSE) up -d $(SERVICE)
	@echo "$(GREEN)$(SERVICE) reset complete$(NC)"

## ===== UX AUDIT =====

audit-ux: ## Deep UX audit via Claude CLI (SCOPE=module|file for targeted scan)
	@echo "$(BLUE)Running deep UX audit via Claude Code...$(NC)"
	@echo "$(YELLOW)Scope: $(or $(SCOPE),full codebase)$(NC)"
	@claude --print "/audit-ux $(SCOPE)"

audit-ux-quick: ## Fast regex-only UX check (SCOPE=module|file for targeted scan)
	@bash scripts/audit-ux.sh $(SCOPE)

## ===== LANDING PAGE (Astro) =====

landing-dev: ## Start Astro landing page dev server (http://localhost:4321)
	@echo "$(GREEN)Starting Astro landing page...$(NC)"
	cd landing && npm run dev

landing-build: ## Build Astro landing page for production
	@echo "$(YELLOW)Building landing page...$(NC)"
	cd landing && npm run build
	@echo "$(GREEN)Landing page built to landing/dist/$(NC)"

landing-preview: ## Preview Astro landing production build
	@echo "$(BLUE)Previewing landing page build...$(NC)"
	cd landing && npm run preview
