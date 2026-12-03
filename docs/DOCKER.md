# Contenedores y despliegue

BiblioTech UTP se ejecuta en **tres contenedores Docker**: base de datos, backend y frontend. La misma configuración se usa en local (con Docker Compose) y en la nube (Render).

## 1. Arquitectura

```
                         red "web"                         red "datos"
 Navegador ──► frontend (Nginx :80) ──/api──► backend (Laravel :8000) ──► db (PostgreSQL :5432)
   :8080        archivos de React              API REST                     volumen "datos-postgres"
```

| Servicio | Imagen | Qué hace | Puerto publicado |
|---|---|---|---|
| `frontend` | `frontend/Dockerfile` (Node 22 → Nginx 1.27) | Sirve la app de React y reenvía `/api` al backend | `8080` en tu PC |
| `backend` | `backend/Dockerfile` (PHP 8.2) | API REST de Laravel; migra y carga los datos de ejemplo al arrancar | Ninguno (solo red interna) |
| `db` | `postgres:16-alpine` | Base de datos | Ninguno (solo red interna) |

**Redes:** el frontend solo está en la red `web` y la base de datos solo en `datos`. El backend está en las dos: es el único que puede hablar con la base de datos.

**Volumen:** `datos-postgres` guarda los archivos de PostgreSQL fuera del contenedor. Si el contenedor se borra o se reinicia, los datos siguen ahí.

**Healthchecks:** cada servicio indica cuándo está listo (`pg_isready`, `/api/ping`, Nginx). Docker Compose arranca cada uno solo cuando el anterior está sano: `db` → `backend` → `frontend`.

## 2. Requisitos

- **Docker Desktop** (Windows/Mac) o Docker Engine con el plugin Compose (Linux): <https://www.docker.com/products/docker-desktop/>
- Git, para clonar el repositorio.

No hace falta instalar PHP, Composer, Node ni PostgreSQL: todo va dentro de las imágenes.

## 3. Levantar el sistema en local

```bash
git clone https://github.com/nocompe/Herramienta-de-desarrollo-biblioteca.git
cd Herramienta-de-desarrollo-biblioteca
cp .env.example .env          # opcional: cambia la clave de la base de datos
docker compose up -d --build
```

La primera vez tarda unos minutos porque construye las imágenes. Después:

- Aplicación: <http://localhost:8080>
- API: <http://localhost:8080/api/libros>

### Comandos útiles

| Comando | Para qué |
|---|---|
| `docker compose ps` | Ver los contenedores y si están sanos (`healthy`) |
| `docker compose logs -f backend` | Ver el log del backend en vivo |
| `docker compose up -d --scale backend=3` | Levantar tres copias del backend |
| `docker compose restart backend` | Reiniciar un servicio |
| `docker compose exec backend php artisan migrate:status` | Ejecutar un comando dentro del backend |
| `docker compose exec db psql -U bibliotech` | Abrir la consola de PostgreSQL |
| `docker compose down` | Apagar todo (**los datos se conservan**) |
| `docker compose down -v` | Apagar y **borrar los datos** (borra el volumen) |

### Variables (`.env`)

| Variable | Por defecto | Uso |
|---|---|---|
| `FRONTEND_PORT` | `8080` | Puerto de tu PC donde se abre la app |
| `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | `bibliotech` | Credenciales de PostgreSQL (las usan `db` y `backend`) |
| `APP_KEY` | vacía | Clave de Laravel. Fíjala si escalas el backend: `docker compose run --rm backend php artisan key:generate --show` |

## 4. Escalabilidad

- El **backend no guarda estado**: los datos están en PostgreSQL. Por eso se pueden levantar varias copias (`--scale backend=3`).
- El backend **no publica puertos**: así las copias no chocan entre sí. Solo se llega a él a través del frontend.
- Al arrancar varias copias a la vez, todas esperan a la base de datos y solo cargan los datos de ejemplo si la base está vacía.

## 5. Despliegue en la nube (Render)

Render ejecuta los mismos contenedores, construidos desde la rama `main`:

| Servicio en Render | Tipo | Configuración |
|---|---|---|
| `Herramienta-de-desarrollo-biblioteca` | Web Service (Docker) | Root Directory `backend` · `DB_CONNECTION=pgsql` · `DB_URL` = conexión interna de la base · Health check `/api/ping` |
| `bibliotech-frontend` | Web Service (Docker) | Root Directory `frontend` · `API_UPSTREAM` = URL pública del backend |
| `bibliotech-db` | PostgreSQL 16 | Plan gratuito (caduca a los 30 días) |

Cada merge a `main` vuelve a desplegar los servicios automáticamente. La conexión del backend a la base usa la **URL interna** de Render: el tráfico no sale a internet.

Además, el pipeline de CD publica las dos imágenes en GitHub Container Registry:

```bash
docker run -p 8000:8000 ghcr.io/nocompe/bibliotech-backend:latest
docker run -p 8080:80 -e API_UPSTREAM=http://host.docker.internal:8000 ghcr.io/nocompe/bibliotech-frontend:latest
```

## 6. Cómo se prueba

El workflow de CI (`.github/workflows/ci.yml`) tiene un trabajo **Contenedores (docker compose)** que en cada pull request:

1. Construye las tres imágenes y levanta los servicios esperando a que estén sanos.
2. Comprueba que el frontend responde y que `/api/libros` devuelve los 8 libros de ejemplo.
3. Registra un libro, reinicia `backend` y `db`, y verifica que el libro **sigue ahí** (volumen).
4. Escala el backend a 2 copias.
5. Apaga todo y borra el volumen.

Otro trabajo, **Backend (PostgreSQL)**, ejecuta las pruebas de PHPUnit contra PostgreSQL real.

## 7. Problemas frecuentes

| Síntoma | Causa | Solución |
|---|---|---|
| `port is already allocated` | El puerto 8080 ya está en uso | Cambia `FRONTEND_PORT` en `.env` |
| El frontend dice *"No se pudo conectar con el servidor"* | El backend aún no está sano | `docker compose ps` y espera a `healthy`; revisa `docker compose logs backend` |
| `Esperando a la base de datos (n/20)` en el log | PostgreSQL todavía arranca | Es normal los primeros segundos |
| Los datos desaparecieron | Se ejecutó `docker compose down -v` | El `-v` borra el volumen: usa `down` sin `-v` |
| En Render la primera carga tarda ~50 s | El plan gratuito duerme el servicio tras 15 min sin uso | Abrir la app un minuto antes de usarla |
