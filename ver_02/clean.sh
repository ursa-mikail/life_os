#!/usr/bin/env bash
set -euo pipefail

RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; CYAN='\033[0;36m'; BOLD='\033[1m'; NC='\033[0m'

echo -e "${RED}${BOLD}⚠  This will delete ALL LifeOS data including the database!${NC}"
read -p "Are you sure? (yes/N): " confirm
if [ "$confirm" != "yes" ]; then
  echo -e "${CYAN}Cancelled.${NC}"
  exit 0
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo -e "\n${YELLOW}→ Stopping containers...${NC}"
docker compose down --remove-orphans --volumes 2>/dev/null || true

echo -e "${YELLOW}→ Removing images...${NC}"
docker rmi lifeos-backend lifeos-frontend 2>/dev/null || true
docker compose rm -f 2>/dev/null || true

echo -e "${YELLOW}→ Removing named volumes...${NC}"
docker volume rm lifeos-postgres-data 2>/dev/null || true

echo -e "${YELLOW}→ Removing network...${NC}"
docker network rm lifeos-network 2>/dev/null || true

echo -e "${YELLOW}→ Pruning build cache...${NC}"
docker builder prune -f --filter type=exec.cachemount 2>/dev/null || true

# Free ports
for port in 3000 8080 5432; do
  if lsof -Pi :$port -sTCP:LISTEN -t &>/dev/null 2>&1; then
    echo -e "${YELLOW}  Freeing port $port...${NC}"
    lsof -ti:$port | xargs kill -9 2>/dev/null || true
  fi
done

echo -e "\n${GREEN}${BOLD}✓ Clean complete. All LifeOS data removed.${NC}"
echo -e "  Run ${CYAN}./up.sh${NC} to start fresh with re-seeded data\n"
