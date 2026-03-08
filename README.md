# Technical Specification Tracking Application

A full-stack application for tracking technical specifications for OS/Middleware/Network devices with LDAP authentication and complete change history tracking.

## Architecture

- **tech_spec_db**: PostgreSQL database with persistent storage
- **tech_spec_be**: FastAPI backend API
- **tech_spec_fe**: React frontend with NGINX (publicly exposed on port 3000)
- **tech_spec_ldap_wrapper**: LDAP authentication service

All services run in Docker containers on a shared network. Only the frontend is exposed to the public IP.

## Prerequisites

- Docker and Docker Compose
- Existing `healthcheck-ldap-wrapper:latest` Docker image
- LDAP server access

## Quick Start

1. **Clone or navigate to the project directory:**
   ```bash
   cd /ai/claude-ssh/tech_spec_app
   ```

2. **Copy and configure environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env with your actual values
   ```

3. **Start all services:**
   ```bash
   docker-compose up -d
   ```

4. **Access the application:**
   - Frontend: `http://localhost:3000`
   - Backend API docs: `http://localhost:3000/api/docs` (via proxy)
   - Or directly: `docker exec tech_spec_be curl http://localhost:8000/docs`

## Configuration

### Environment Variables

Edit `.env` file with your actual values:

```bash
# Database
POSTGRES_DB=tech_spec_db
POSTGRES_USER=tech_spec_user
POSTGRES_PASSWORD=your_secure_password

# JWT (must match between backend and LDAP wrapper)
JWT_SECRET=your-jwt-secret-change-in-production

# LDAP
LDAP_SERVER=ldap://your-ldap-server.com
LDAP_PORT=389
LDAP_USE_SSL=false
LDAP_BASE_DN=dc=example,dc=com
LDAP_BIND_DN=cn=admin,dc=example,dc=com
LDAP_BIND_PASSWORD=your_ldap_password
LDAP_USER_SEARCH_BASE=ou=people,dc=example,dc=com
LDAP_GROUP_SEARCH_BASE=ou=groups,dc=example,dc=com
```

## Features

### Spec Lists Management
- Create, view, and edit specification lists
- Filter by version, name, owner, and approvers
- Copy approved specifications to new versions
- Track approval dates for client, security, and owner approvers

### Specifications Management
- Add and edit individual specification items
- Section types: Basic (B), Security (S), Infrastructure (I)
- Status tracking: Done, Out of scope, New, Changed, Removed
- Full set of fields for security configuration

### Comments
- Add comments to specifications with department/owner
- Track who added comments and when

### Change History
- Full audit trail of all changes
- Field-level diff tracking
- Shows old and new values for each change

### Authentication
- LDAP-based authentication
- JWT token-based session management
- Protected routes requiring login

## API Endpoints

### Spec Lists
- `GET /api/spec-lists` - List spec lists with filters
- `GET /api/spec-lists/{uid}` - Get single spec list
- `POST /api/spec-lists` - Create new spec list
- `PUT /api/spec-lists/{uid}` - Update spec list
- `POST /api/spec-lists/{uid}/copy` - Copy to new version

### Specifications
- `GET /api/specifications` - Get specifications for a list
- `POST /api/specifications` - Create specification
- `PUT /api/specifications/{uid}` - Update specification

### Comments
- `GET /api/specifications/{uid}/comments` - Get comments
- `POST /api/specifications/{uid}/comments` - Add comment

### Change History
- `GET /api/history/{entity_type}/{entity_uid}` - Get change history

## Database Schema

### Tables
- `technical_specifications_list` - Master lists of specifications
- `technical_specifications` - Individual specification items
- `comments` - User comments on specifications
- `change_history` - Full audit trail with field-level diffs

## Color Scheme

- Background: White (#FFFFFF)
- Primary/Action: Orange (#FF6600)
- Text: Black (#000000)
- Borders: Black

## Development

### Individual Service Testing

**Database:**
```bash
cd tech_spec_db
docker build -t tech_spec_db:latest .
docker run --rm -p 5432:5432 -e POSTGRES_PASSWORD=test tech_spec_db:latest
```

**Backend:**
```bash
cd tech_spec_be
docker build -t tech_spec_be:latest .
docker run --rm -p 8000:8000 tech_spec_be:latest
# Access API docs at http://localhost:8000/docs
```

**Frontend:**
```bash
cd tech_spec_fe
docker build -t tech_spec_fe:latest .
docker run --rm -p 3000:80 tech_spec_fe:latest
# Access at http://localhost:3000
```

### Logs

View logs for all services:
```bash
docker-compose logs -f
```

View logs for specific service:
```bash
docker-compose logs -f tech_spec_be
```

## Troubleshooting

### Services not starting
- Check environment variables in `.env`
- Verify LDAP wrapper image exists: `docker images healthcheck-ldap-wrapper`
- Check logs: `docker-compose logs`

### Database connection issues
- Ensure database is healthy: `docker-compose ps`
- Check database logs: `docker-compose logs tech_spec_db`

### Authentication failures
- Verify LDAP server is accessible
- Check LDAP credentials in `.env`
- Verify JWT_SECRET matches between services

## Persistence

Database data is persisted in a Docker volume `tech_spec_postgres_data`. It will persist across container restarts.

## Stopping the Application

```bash
docker-compose down
```

To also remove the volume (WARNING: deletes all data):
```bash
docker-compose down -v
```

## License

Internal use only.
