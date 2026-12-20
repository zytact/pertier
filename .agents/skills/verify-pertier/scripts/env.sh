SKILL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ROOT="$(git -C "$SKILL_DIR" rev-parse --show-toplevel)"
STATE="$ROOT/.verify"
EVIDENCE="$STATE/evidence"
APP_PORT="${PERTIER_APP_PORT:-5199}"
CDP_PORT="${PERTIER_CDP_PORT:-9339}"
APP_URL="http://localhost:$APP_PORT/"
if [ -n "${WSL_DISTRO_NAME:-}" ]; then
  PLATFORM=wsl
elif [[ "$(uname -s)" == MINGW* ]]; then
  PLATFORM=windows
else
  PLATFORM=unproven
fi
[ "$PLATFORM" != unproven ] || { echo "The verify scripts are only proven on WSL and Windows (Git Bash). Run /maintain-verification-skill on this machine to add its route." >&2; exit 1; }
source "$SKILL_DIR/scripts/$PLATFORM.sh"
