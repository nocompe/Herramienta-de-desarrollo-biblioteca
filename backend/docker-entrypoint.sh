#!/bin/sh
# Arranque del contenedor: clave de la app, base de datos y servidor.
set -e

# La clave puede llegar como variable de entorno (APP_KEY). Si llega vacia se
# toma la del .env o se genera una, y se exporta: una variable vacia taparia la
# clave del .env, porque Laravel da prioridad a las variables de entorno.
if [ -z "$APP_KEY" ]; then
    if grep -q '^APP_KEY=base64' .env; then
        APP_KEY=$(sed -n 's/^APP_KEY=//p' .env)
    else
        APP_KEY=$(php artisan key:generate --show)
    fi
    export APP_KEY
fi

if [ "${DB_CONNECTION:-sqlite}" = "sqlite" ]; then
    # SQLite: la base es un archivo dentro del contenedor.
    if [ ! -f database/database.sqlite ]; then
        touch database/database.sqlite
        php artisan migrate --force --seed
    else
        php artisan migrate --force
    fi
else
    # Base externa (PostgreSQL): esperar a que acepte conexiones y migrar.
    intentos=0
    until php artisan migrate --force; do
        intentos=$((intentos + 1))
        if [ "$intentos" -ge 20 ]; then
            echo "La base de datos no respondio tras $intentos intentos." >&2
            exit 1
        fi
        echo "Esperando a la base de datos ($intentos/20)..."
        sleep 3
    done

    # Los datos de ejemplo solo se cargan si la base esta vacia.
    libros=$(php artisan tinker --execute='echo \App\Models\Libro::count();' 2>/dev/null | tail -n 1)
    if [ "$libros" = "0" ]; then
        php artisan db:seed --force
    fi
fi

# --no-reload: sin esta opcion, "artisan serve" solo pasa al servidor unas pocas
# variables de entorno y el resto (DB_CONNECTION, DB_HOST, LOG_CHANNEL...) se
# leeria del .env, que apunta a SQLite.
exec php artisan serve --no-reload --host=0.0.0.0 --port="${PORT:-8000}"
