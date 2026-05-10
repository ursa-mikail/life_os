#!/usr/bin/env bash
set -euo pipefail

RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; CYAN='\033[0;36m'; BOLD='\033[1m'; NC='\033[0m'

echo -e "${BOLD}${CYAN}"
cat << 'BANNER'
  ██╗     ██╗███████╗███████╗ ██████╗ ███████╗
  ██║     ██║██╔════╝██╔════╝██╔═══██╗██╔════╝
  ██║     ██║█████╗  █████╗  ██║   ██║███████╗
  ██║     ██║██╔══╝  ██╔══╝  ██║   ██║╚════██║
  ███████╗██║██║     ███████╗╚██████╔╝███████║
  ╚══════╝╚═╝╚═╝     ╚══════╝ ╚═════╝ ╚══════╝
  Behavioral Intelligence Platform
BANNER
echo -e "${NC}"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# Check dependencies
for cmd in docker docker-compose; do
  if ! command -v $cmd &>/dev/null; then
    # Try docker compose v2
    if [ "$cmd" = "docker-compose" ] && docker compose version &>/dev/null; then
      alias docker-compose="docker compose"
      break
    fi
    echo -e "${RED}✗ $cmd is required but not installed${NC}"
    exit 1
  fi
done

# Free ports
echo -e "${YELLOW}→ Checking ports...${NC}"
for port in 3000 8080 5432; do
  if lsof -Pi :$port -sTCP:LISTEN -t &>/dev/null 2>&1; then
    echo -e "${YELLOW}  Port $port in use, attempting to free...${NC}"
    lsof -ti:$port | xargs kill -9 2>/dev/null || true
    sleep 1
  fi
done
echo -e "${GREEN}  ✓ Ports available${NC}"

# Build & start
echo -e "\n${YELLOW}→ Building images...${NC}"
docker compose build --parallel 2>&1 | grep -E "(Step|Successfully|ERROR|error)" | head -30 || true

echo -e "\n${YELLOW}→ Starting services...${NC}"
docker compose up -d

# Wait for services
echo -e "\n${YELLOW}→ Waiting for services to be healthy...${NC}"
MAX_WAIT=120
WAIT=0
while [ $WAIT -lt $MAX_WAIT ]; do
  POSTGRES_UP=$(docker compose ps postgres --format json 2>/dev/null | grep -c '"Health":"healthy"' || true)
  BACKEND_UP=$(docker compose ps backend --format json 2>/dev/null | grep -c '"Health":"healthy"' || true)
  FRONTEND_UP=$(docker compose ps frontend --format json 2>/dev/null | grep -c '"Status":"running"' || true)

  echo -ne "  ${CYAN}postgres${NC}: $([ "$POSTGRES_UP" -ge 1 ] && echo "✓" || echo "⏳")  ${CYAN}backend${NC}: $([ "$BACKEND_UP" -ge 1 ] && echo "✓" || echo "⏳")  ${CYAN}frontend${NC}: $([ "$FRONTEND_UP" -ge 1 ] && echo "✓" || echo "⏳")  (${WAIT}s)\r"

  if [ "$POSTGRES_UP" -ge 1 ] && [ "$BACKEND_UP" -ge 1 ]; then
    break
  fi
  sleep 3
  WAIT=$((WAIT + 3))
done
echo ""

if [ $WAIT -ge $MAX_WAIT ]; then
  echo -e "${RED}✗ Timeout waiting for services. Check logs: docker compose logs${NC}"
  exit 1
fi

echo -e "\n${GREEN}${BOLD}✓ LifeOS is running!${NC}\n"
echo -e "  ${BOLD}Frontend:${NC}  ${CYAN}http://localhost:3000${NC}"
echo -e "  ${BOLD}Backend:${NC}   ${CYAN}http://localhost:8080${NC}"
echo -e "  ${BOLD}API Docs:${NC}  ${CYAN}http://localhost:8080/health${NC}"
echo -e "  ${BOLD}Database:${NC}  ${CYAN}localhost:5432${NC} (lifeos / lifeos)\n"
echo -e "  ${YELLOW}Tip: The backend seeds ~1,200 events on first run (takes ~10s)${NC}"
echo -e "  ${YELLOW}Tip: Search auto-completes from live Postgres data${NC}"
echo -e "  ${YELLOW}Tip: WebSocket pushes live updates every 5 seconds${NC}\n"
echo -e "  Run ${CYAN}./down.sh${NC} to stop  ·  ${CYAN}./clean.sh${NC} to full reset\n"
