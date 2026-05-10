#!/usr/bin/env bash
set -euo pipefail

CYAN='\033[0;36m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; BOLD='\033[1m'; NC='\033[0m'

echo -e "${BOLD}${CYAN}→ LifeOS Dev Mode${NC}\n"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# Start postgres only via Docker
echo -e "${YELLOW}→ Starting Postgres...${NC}"
docker compose up -d postgres
sleep 3

# Backend
echo -e "${YELLOW}→ Starting Go backend on :8080...${NC}"
cd backend
DATABASE_URL="postgres://lifeos:lifeos@localhost:5432/lifeos?sslmode=disable" \
  go run ./cmd/server &
BACKEND_PID=$!
cd ..

# Frontend
echo -e "${YELLOW}→ Starting Vite frontend on :5173...${NC}"
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo -e "\n${GREEN}${BOLD}✓ Dev servers running!${NC}"
echo -e "  ${BOLD}Frontend:${NC} ${CYAN}http://localhost:5173${NC}"
echo -e "  ${BOLD}Backend:${NC}  ${CYAN}http://localhost:8080${NC}\n"
echo -e "  Press ${BOLD}Ctrl+C${NC} to stop all\n"

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; docker compose stop postgres; echo '✓ Dev stopped'" EXIT
wait
