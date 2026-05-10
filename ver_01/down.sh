#!/usr/bin/env bash
set -euo pipefail

CYAN='\033[0;36m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; BOLD='\033[1m'; NC='\033[0m'

echo -e "${YELLOW}→ Stopping LifeOS...${NC}"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

docker compose down --remove-orphans

echo -e "${GREEN}${BOLD}✓ All services stopped${NC}"
echo -e "  ${CYAN}Data is preserved in Docker volume${NC}: ${BOLD}lifeos-postgres-data${NC}"
echo -e "  Run ${CYAN}./clean.sh${NC} to also delete data\n"
