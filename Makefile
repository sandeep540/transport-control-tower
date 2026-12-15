COMPOSE ?= docker compose

.PHONY: help up down restart logs ps build clean ui-dev

help:
	@echo "Supply Chain IQ"
	@echo ""
	@echo "  make up        Build and start the stack in the background"
	@echo "  make down      Stop the stack"
	@echo "  make restart   Restart running services"
	@echo "  make logs      Follow service logs"
	@echo "  make ps        Show service status"
	@echo "  make build     Build images without starting them"
	@echo "  make clean     Stop the stack and delete the database volume"
	@echo "  make ui-dev    Run the Vite UI on http://localhost:5173"

up:
	$(COMPOSE) up --build -d

down:
	$(COMPOSE) down

restart:
	$(COMPOSE) restart

logs:
	$(COMPOSE) logs -f

ps:
	$(COMPOSE) ps

build:
	$(COMPOSE) build

clean:
	$(COMPOSE) down -v --remove-orphans

ui-dev:
	npm --prefix ui install
	npm --prefix ui run dev -- --host 127.0.0.1 --port 5173
