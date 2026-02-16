# ============================================
# EPITECH SCHOOL MANAGEMENT PLATFORM
# Docker Stack Management Makefile
# ============================================

.PHONY: help up down restart logs status build clean prune shell-api shell-app shell-mongo backup restore health setup-docuseal-webhook init-docuseal-webhook list-docuseal-webhooks shell-docuseal seed-reference-data seed-all audit-ux audit-ux-quick

# Default target
.DEFAULT_GOAL := help

# Load .env file if exists
-include .env
export

# DocuSeal webhook URL (can be overridden via .env or command line)
DOCUSEAL_WEBHOOK_URL ?= http://host.docker.internal:3002/api/webhooks/docuseal

# Colors for output
RED := \033[0;31m
GREEN := \033[0;32m
YELLOW := \033[0;33m
BLUE := \033[0;34m
NC := \033[0m # No Color

## ===== MAIN COMMANDS =====

help: ## Show this help message
	@echo "$(BLUE)========================================"
	@echo "EPITECH DOCKER STACK - COMMANDS"
	@echo "========================================$(NC)"
	@awk 'BEGIN {FS = ":.*##"; printf "\n"} /^[a-zA-Z_-]+:.*?##/ { printf "  $(GREEN)%-18s$(NC) %s\n", $$1, $$2 } /^##/ { printf "\n$(YELLOW)%s$(NC)\n", substr($$0, 4) }' $(MAKEFILE_LIST)
	@echo ""

## ===== STACK MANAGEMENT =====

up: ## Start all services
	@echo "$(GREEN)Starting Docker stack...$(NC)"
	docker compose up -d
	@echo "$(GREEN)Stack started! Check status with: make status$(NC)"
	@echo "$(BLUE)Access services at:$(NC)"
	@echo "  - App:           http://localhost"
	@echo "  - Traefik:       http://localhost:8082"
	@echo "  - Mongo Admin:   http://localhost/mongo-admin"

build: ## Build all Docker images
	@echo "$(YELLOW)Building all images...$(NC)"
	docker compose build

up-build: ## Build and start all services
	@echo "$(GREEN)Building and starting Docker stack...$(NC)"
	docker compose up -d --build

down: ## Stop all services (preserve data)
	@echo "$(RED)Stopping Docker stack...$(NC)"
	docker compose down

down-volumes: ## Stop all services and remove volumes (WARNING: deletes data!)
	@echo "$(RED)WARNING: This will delete all data!$(NC)"
	@read -p "Are you sure? [y/N] " -n 1 -r; \
	echo; \
	if [[ $$REPLY =~ ^[Yy]$$ ]]; then \
		docker compose down -v; \
		echo "$(RED)All volumes removed$(NC)"; \
	else \
		echo "$(GREEN)Cancelled$(NC)"; \
	fi

restart: ## Restart all services
	@echo "$(YELLOW)Restarting Docker stack...$(NC)"
	docker compose restart

## ===== SERVICE-SPECIFIC COMMANDS =====

restart-api: ## Restart API service only
	docker compose restart epitech-api

restart-app: ## Restart frontend app only
	docker compose restart epitech-app

restart-moodle: ## Restart Moodle service
	docker compose restart moodle

restart-docuseal: ## Restart DocuSeal service
	docker compose restart docuseal

## ===== LOGS & MONITORING =====

logs: ## Show logs from all services
	docker compose logs -f --tail=100

logs-api: ## Show API logs
	docker compose logs -f --tail=100 epitech-api

logs-app: ## Show frontend app logs
	docker compose logs -f --tail=100 epitech-app

logs-moodle: ## Show Moodle logs
	docker compose logs -f --tail=100 moodle

logs-traefik: ## Show Traefik logs
	docker compose logs -f --tail=100 traefik

logs-mongo: ## Show MongoDB logs
	docker compose logs -f --tail=100 mongodb

status: ## Show status of all services
	@echo "$(BLUE)========================================"
	@echo "DOCKER SERVICES STATUS"
	@echo "========================================$(NC)"
	@docker compose ps
	@echo ""

health: ## Check health of all services
	@echo "$(BLUE)========================================"
	@echo "SERVICES HEALTH CHECK"
	@echo "========================================$(NC)"
	@docker compose ps --format "table {{.Name}}\t{{.Status}}"

## ===== SHELL ACCESS =====

shell-api: ## Access API container shell
	docker compose exec epitech-api sh

shell-app: ## Access app container shell
	docker compose exec epitech-app sh

shell-mongo: ## Access MongoDB shell
	docker compose exec mongodb mongosh -u admin -p admin_password --authenticationDatabase admin

shell-moodle: ## Access Moodle container shell
	docker compose exec moodle bash

shell-postgres: ## Access PostgreSQL shell
	docker compose exec postgres psql -U docuseal -d docuseal

## ===== BACKUP & RESTORE =====

backup-mongo: ## Backup MongoDB database
	@echo "$(GREEN)Backing up MongoDB...$(NC)"
	@mkdir -p ./backups
	docker compose exec -T mongodb mongodump --uri="mongodb://admin:admin_password@localhost:27017/?authSource=admin" --archive > ./backups/mongodb_backup_$$(date +%Y%m%d_%H%M%S).archive
	@echo "$(GREEN)Backup completed: ./backups/mongodb_backup_*.archive$(NC)"

restore-mongo: ## Restore MongoDB from latest backup (use BACKUP_FILE=path to specify)
	@if [ -z "$(BACKUP_FILE)" ]; then \
		LATEST=$$(ls -t ./backups/mongodb_backup_*.archive 2>/dev/null | head -1); \
		if [ -z "$$LATEST" ]; then \
			echo "$(RED)No backup files found in ./backups/$(NC)"; \
			exit 1; \
		fi; \
		echo "$(YELLOW)Restoring from: $$LATEST$(NC)"; \
		docker compose exec -T mongodb mongorestore --uri="mongodb://admin:admin_password@localhost:27017/?authSource=admin" --archive < $$LATEST; \
	else \
		echo "$(YELLOW)Restoring from: $(BACKUP_FILE)$(NC)"; \
		docker compose exec -T mongodb mongorestore --uri="mongodb://admin:admin_password@localhost:27017/?authSource=admin" --archive < $(BACKUP_FILE); \
	fi
	@echo "$(GREEN)Restore completed$(NC)"

backup-all: backup-mongo ## Backup all databases
	@echo "$(GREEN)All backups completed$(NC)"

## ===== CLEANUP =====

clean: ## Remove stopped containers and dangling images
	@echo "$(YELLOW)Cleaning up Docker resources...$(NC)"
	docker compose down
	docker system prune -f
	@echo "$(GREEN)Cleanup completed$(NC)"

prune: ## Deep clean: remove all unused Docker resources
	@echo "$(RED)WARNING: This will remove all unused Docker resources!$(NC)"
	@read -p "Are you sure? [y/N] " -n 1 -r; \
	echo; \
	if [[ $$REPLY =~ ^[Yy]$$ ]]; then \
		docker system prune -a --volumes -f; \
		echo "$(GREEN)Deep cleanup completed$(NC)"; \
	else \
		echo "$(GREEN)Cancelled$(NC)"; \
	fi

## ===== DEVELOPMENT =====

dev-local: ## Start local dev environment (Traefik + databases, run app locally)
	@echo "$(GREEN)Starting local development environment...$(NC)"
	@echo "$(YELLOW)Starting Traefik + databases...$(NC)"
	docker compose up -d traefik mongodb redis minio postgres
	@echo ""
	@echo "$(GREEN)✓ Infrastructure ready!$(NC)"
	@echo ""
	@echo "$(BLUE)📝 Next steps:$(NC)"
	@echo "  1. Start backend:  cd server && npm run dev"
	@echo "  2. Start frontend: npm run dev"
	@echo ""
	@echo "$(BLUE)🌐 Access points:$(NC)"
	@echo "  - Frontend:       http://localhost:5173"
	@echo "  - API (Traefik):  http://localhost/api"
	@echo "  - Traefik:        http://localhost:8082"
	@echo ""
	@echo "$(YELLOW)💡 Traefik routes /api to your local backend (port 3002)$(NC)"
	@echo "$(YELLOW)💡 OAuth redirects work through Traefik$(NC)"

dev: dev-local ## Alias for dev-local

dev-stop: ## Stop development infrastructure
	@echo "$(YELLOW)Stopping dev infrastructure...$(NC)"
	docker compose stop traefik mongodb redis minio postgres

## ===== TESTING & QUALITY =====

test-api: ## Run API tests
	docker compose exec epitech-api npm test

audit-ux: ## Deep UX audit via Claude CLI (SCOPE=module|file for targeted scan)
	@echo "$(BLUE)Running deep UX audit via Claude Code...$(NC)"
	@echo "$(YELLOW)Scope: $(or $(SCOPE),full codebase)$(NC)"
	@claude --print "/audit-ux $(SCOPE)"

audit-ux-quick: ## Fast regex-only UX check (SCOPE=module|file for targeted scan)
	@bash scripts/audit-ux.sh $(SCOPE)

## ===== DATA SEEDING =====

seed-reference-data: ## Seed reference data (career, planning, settings, etc.)
	@echo "$(YELLOW)Seeding reference data...$(NC)"
	cd server && node scripts/seed-reference-data.js
	@echo "$(GREEN)Reference data seeded!$(NC)"

seed-all: seed-reference-data ## Seed all data
	@echo "$(GREEN)All data seeded!$(NC)"

## ===== INITIALIZATION =====

init: ## Initialize the entire stack (first-time setup)
	@echo "$(BLUE)Initializing Epitech Docker Stack...$(NC)"
	@if [ ! -f .env ]; then \
		echo "$(YELLOW)Creating .env file from .env.example$(NC)"; \
		cp .env.example .env; \
		echo "$(GREEN).env file created - please review and update it!$(NC)"; \
	fi
	@if [ ! -f server/.env ]; then \
		echo "$(YELLOW)Creating server/.env file from server/.env.example$(NC)"; \
		cp server/.env.example server/.env; \
		echo "$(GREEN)server/.env file created - please review and update it!$(NC)"; \
	fi
	@echo "$(GREEN)Building images...$(NC)"
	docker compose build
	@echo "$(GREEN)Starting services...$(NC)"
	docker compose up -d
	@echo "$(GREEN)Waiting for services to be healthy...$(NC)"
	@sleep 10
	@make status
	@echo ""
	@echo "$(GREEN)========================================"
	@echo "INITIALIZATION COMPLETE!"
	@echo "========================================$(NC)"
	@echo "$(BLUE)Access your services:$(NC)"
	@echo "  - Application:    http://localhost"
	@echo "  - Traefik:        http://localhost:8082"
	@echo "  - Mongo Admin:    http://localhost/mongo-admin (admin/admin123)"
	@echo "  - MinIO Console:  http://localhost/minio-console (minioadmin/minioadmin123)"
	@echo "  - DocuSeal:       http://localhost/docuseal"
	@echo "  - Moodle:         http://localhost/moodle"
	@echo ""
	@echo "$(YELLOW)Next steps:$(NC)"
	@echo "  1. Review and update .env file"
	@echo "  2. Check service health: make health"
	@echo "  3. View logs: make logs"
	@echo ""

## ===== TROUBLESHOOTING =====

fix-moodle: ## Fix Moodle restart loop (convert line endings)
	@echo "$(YELLOW)Fixing Moodle entrypoint script...$(NC)"
	@if command -v dos2unix >/dev/null 2>&1; then \
		dos2unix docker/moodle-entrypoint-nginx.sh; \
	else \
		sed -i.bak 's/\r$$//' docker/moodle-entrypoint-nginx.sh && rm docker/moodle-entrypoint-nginx.sh.bak; \
	fi
	@chmod +x docker/moodle-entrypoint-nginx.sh
	@echo "$(GREEN)Fixed! Now rebuild Moodle: make rebuild-moodle$(NC)"

rebuild-moodle: ## Rebuild and restart Moodle
	@echo "$(YELLOW)Rebuilding Moodle...$(NC)"
	docker compose build moodle
	docker compose up -d moodle
	@echo "$(GREEN)Moodle rebuilt and restarted$(NC)"

reset-service: ## Reset a specific service (remove and recreate) - usage: make reset-service SERVICE=moodle
	@if [ -z "$(SERVICE)" ]; then \
		echo "$(RED)Error: Please specify SERVICE=name$(NC)"; \
		echo "Example: make reset-service SERVICE=moodle"; \
		exit 1; \
	fi
	@echo "$(YELLOW)Resetting $(SERVICE)...$(NC)"
	docker compose rm -sf $(SERVICE)
	docker compose up -d $(SERVICE)
	@echo "$(GREEN)$(SERVICE) reset complete$(NC)"

## ===== DOCUSEAL CONFIGURATION =====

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
			puts \"  URL: #{existing.url}\"; \
			puts \"  Events: #{existing.events.join(\", \")}\"; \
			puts \"Use make init-docuseal-webhook to reset.\"; \
		else; \
			webhook = WebhookUrl.create!( \
				account_id: account.id, \
				url: target_url, \
				events: %w[form.viewed form.started form.completed form.declined submission.created submission.completed submission.expired], \
				secret: { \"X-Webhook-Secret\" => SecureRandom.hex(32) } \
			); \
			puts \"Webhook created: #{webhook.url}\"; \
			puts \"Events: #{webhook.events.join(\", \")}\"; \
		end \
	"'
	@echo "$(GREEN)Done!$(NC)"

init-docuseal-webhook: ## Reset and configure DocuSeal webhook (cleans existing webhooks)
	@echo "$(YELLOW)Initializing DocuSeal webhook (cleaning existing)...$(NC)"
	@echo "$(YELLOW)  Webhook URL: $(DOCUSEAL_WEBHOOK_URL)$(NC)"
	@docker exec epitech-docuseal sh -c 'cd /app && bundle exec rails runner " \
		account = Account.first; \
		if account.nil?; \
			puts \"ERROR: No DocuSeal account found. Please login to DocuSeal first.\"; \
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
		puts \"Events: #{webhook.events.join(\", \")}\"; \
	"'
	@echo "$(GREEN)DocuSeal webhook initialized!$(NC)"

list-docuseal-webhooks: ## List all DocuSeal webhooks
	@echo "$(BLUE)DocuSeal webhooks:$(NC)"
	@docker exec epitech-docuseal sh -c "cd /app && bundle exec rails runner ' \
		WebhookUrl.all.each do |w| \
			puts \"ID: #{w.id}\"; \
			puts \"  Account: #{w.account_id}\"; \
			puts \"  URL: #{w.url}\"; \
			puts \"  Events: #{w.events.join(\", \")}\"; \
			puts \"\"; \
		end \
	'"

shell-docuseal: ## Access DocuSeal Rails console
	docker exec -it epitech-docuseal sh -c "cd /app && bundle exec rails console"

## ===== PERMIFY AUTHORIZATION SERVICE =====

permify-up: ## Start Permify service only
	@echo "$(GREEN)Starting Permify...$(NC)"
	docker compose up -d permify
	@echo "$(GREEN)Permify started on ports 3476 (REST) and 3478 (gRPC)$(NC)"

permify-logs: ## Show Permify logs
	docker compose logs -f --tail=100 permify

permify-status: ## Check Permify health
	@echo "$(BLUE)Checking Permify health...$(NC)"
	@curl -s http://localhost:3476/healthz && echo "$(GREEN)Permify is healthy$(NC)" || echo "$(RED)Permify is not responding$(NC)"

permify-init: ## Initialize Permify schema (run after permify-up)
	@echo "$(YELLOW)Initializing Permify schema...$(NC)"
	cd server && node scripts/migrateToPermify.js
	@echo "$(GREEN)Permify initialized!$(NC)"

permify-migrate: ## Migrate existing data to Permify
	@echo "$(YELLOW)Migrating data to Permify...$(NC)"
	cd server && node scripts/migrateToPermify.js
	@echo "$(GREEN)Migration complete!$(NC)"

shell-permify: ## Access Permify API shell (uses curl)
	@echo "$(BLUE)Permify API shell - Example commands:$(NC)"
	@echo "  List tenants: curl http://localhost:3476/v1/tenants/list"
	@echo "  Check health: curl http://localhost:3476/healthz"
	@echo ""
	@echo "$(YELLOW)Opening interactive shell...$(NC)"
	@bash
