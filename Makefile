ENV ?= dev
DC = docker-compose -f docker-compose.${ENV}.yml
EXEC_APP = ${DC} exec app
.PHONY: help install serve migrate fresh seed test clear cache

# Cores para output
RED = \033[0;31m
GREEN = \033[0;32m
YELLOW = \033[1;33m
NC = \033[0m # No Color

help:
	@echo "Comandos disponíveis:"
	@echo "  make install    - Instala dependências"
	@echo "  make serve      - Inicia o servidor"
	@echo "  make migrate    - Roda as migrations"
	@echo "  make fresh      - Reseta o banco e roda migrations"
	@echo "  make seed       - Roda os seeders"
	@echo "  make test       - Executa os testes"
	@echo "  make clear      - Limpa todos os caches"
	@echo " Teste"

install:
	composer install
	cp .env.example .env
	php artisan key:generate

serve:
	php artisan serve

migrate:
	php artisan migrate

fresh:
	php artisan migrate:fresh

seed:
	php artisan db:seed

test:
	php artisan test

clear:
	php artisan optimize:clear
	php artisan cache:clear
	php artisan config:clear
	php artisan route:clear
	php artisan view:clear

cache:
	php artisan config:cache
	php artisan route:cache
	php artisan view:cache

optimize:
	php artisan optimize

dc:
	${DC}

dcup:
	${DC} up -d ${flags}

dcdown:
	${DC} down ${flags}

dcexecapp:
	${EXEC_APP} bash

dcmakejob:
ifndef name
	@echo "${RED}Erro: Defina um nome para o Job"
	@echo "${YELLOW}Uso: dcmakejob name=JobName"
	@exit: 1
endif
	${EXEC_APP} php artisan make:job ${name}

dctinker:
	 ${EXEC_APP} php artisan tinker

dcstoragelink:
	${EXEC_APP} php artisan storage:link

dcmaketest:
	${EXEC_APP} php artisan make:test ${name}

dcexectest:
	${EXEC_APP} php artisan test --filter=${name}

teste:
	${EXEC_APP} tail -f storage/logs/laravel.log

# php artisan migrate --path=database/migrations/landlord --database=landlord
# php artisan tenants:artisan "migrate --path=database/migrations/tenant --database=tenant"
# php artisan tenants:artisan "migrate --path=database/migrations/tenant --database=tenant"
