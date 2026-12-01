#!/bin/sh
# Arranque del contenedor: clave de la app, base de datos y servidor.
set -e

# La clave puede llegar como variable de entorno (APP_KEY); si no, se genera.
if [ -z "$APP_KEY" ] && ! grep -q '^APP_KEY=base64' .env; then
    php artisan key:generate --force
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

exec php artisan serve --host=0.0.0.0 --port="${PORT:-8000}"
