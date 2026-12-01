#!/bin/sh
set -e

if [ -n "$DATABASE_URL" ] && [ -z "$DB_URL" ]; then
  case "$DATABASE_URL" in
    jdbc:*)
      export DB_URL="$DATABASE_URL"
      ;;
    postgres://* | postgresql://*)
      stripped="${DATABASE_URL#postgres://}"
      stripped="${stripped#postgresql://}"
      creds="${stripped%%@*}"
      rest="${stripped#*@}"
      hostport="${rest%%/*}"
      path_and_query="${rest#*/}"

      export DB_USERNAME="${DB_USERNAME:-${creds%%:*}}"
      export DB_PASSWORD="${DB_PASSWORD:-${creds#*:}}"

      case "$hostport" in
        *:*)
          export DB_URL="jdbc:postgresql://${hostport}/${path_and_query}"
          ;;
        *)
          export DB_URL="jdbc:postgresql://${hostport}:5432/${path_and_query}"
          ;;
      esac
      ;;
  esac
fi

exec java -Dserver.port="${PORT:-8080}" -jar /app/app.jar
