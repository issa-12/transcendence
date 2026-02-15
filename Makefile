# ===================================
# BOOKSHELF - Makefile
# ===================================

.PHONY: up down build rebuild logs logs-backend logs-frontend logs-db clean fclean re db-shell

# Start all services
up:
	docker compose up -d

# Start with build
build:
	docker compose up -d --build

# Rebuild everything from scratch
rebuild:
	docker compose down -v
	docker compose up -d --build

# Stop all services
down:
	docker compose down

# View all logs
logs:
	docker compose logs -f

# Individual service logs
logs-backend:
	docker compose logs -f backend

logs-frontend:
	docker compose logs -f frontend

logs-db:
	docker compose logs -f db

# Connect to the database
db-shell:
	docker compose exec db psql -U bookshelf -d bookshelf

# Clean up containers
clean:
	docker compose down

# Full cleanup including volumes
fclean:
	docker compose down -v --rmi local

# Rebuild shortcut
re: fclean build
