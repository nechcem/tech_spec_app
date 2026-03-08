FROM postgres:15-alpine

# Copy initialization SQL script
COPY init.sql /docker-entrypoint-initdb.d/

# Set default user and database
ENV POSTGRES_USER=tech_spec_user \
    POSTGRES_DB=tech_spec_db \
    PGDATA=/var/lib/postgresql/data/pgdata

# Expose PostgreSQL port
EXPOSE 5432

# Health check
HEALTHCHECK --interval=10s --timeout=5s --retries=5 \
    CMD pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB}
