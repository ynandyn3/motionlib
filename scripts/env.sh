if [ -n "${ZSH_VERSION:-}" ]; then
  motionlib_env_file="${(%):-%x}"
else
  motionlib_env_file="${BASH_SOURCE[0]}"
fi
ROOT="$(cd "$(dirname "$motionlib_env_file")/.." && pwd)"
export PATH="$ROOT/bin:$PATH"
export MOTIONLIB_ROOT="$ROOT"
export NODE="$HOME/.local/share/pnpm/bin/node"
export PNPM_CLI="$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pnpm/bin/pnpm.cjs"
export FFMPEG="/Applications/ChatCut.app/Contents/Frameworks/Electron Framework.framework/Helpers/ffmpeg"
export FFPROBE="/Applications/ChatCut.app/Contents/Frameworks/Electron Framework.framework/Helpers/ffprobe"
export TMPDIR="$ROOT/.cache/tmp" XDG_CACHE_HOME="$ROOT/.cache/xdg" XDG_DATA_HOME="$ROOT/.cache/data" XDG_STATE_HOME="$ROOT/.cache/state" XDG_CONFIG_HOME="$ROOT/.cache/config" PNPM_HOME="$ROOT/.cache/pnpm" npm_config_cache="$ROOT/.cache/npm" REMOTION_DISABLE_TELEMETRY=1
mkdir -p "$TMPDIR"
cd "$ROOT"

# The bundled headless shell crashes during ICU initialization on this Mac.
motionlib_chrome="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
if [ -z "${MOTIONLIB_BROWSER_EXECUTABLE:-}" ] && [ -x "$motionlib_chrome" ]; then
  export MOTIONLIB_BROWSER_EXECUTABLE="$motionlib_chrome"
fi
