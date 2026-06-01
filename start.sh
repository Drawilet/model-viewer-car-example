#!/usr/bin/env bash
set -euo pipefail

PORT="${PORT:-3333}"
ROOT="$(cd "$(dirname "$0")" && pwd)"
URL="http://localhost:${PORT}"

stop_server() {
  local pids
  pids="$(lsof -ti :"${PORT}" 2>/dev/null || true)"
  if [[ -n "${pids}" ]]; then
    echo "Stopping existing server on port ${PORT}..."
    kill ${pids} 2>/dev/null || true
    sleep 0.3
  fi
}

start_server() {
  cd "${ROOT}"
  python3 -m http.server "${PORT}" &
  SERVER_PID=$!
}

wait_for_server() {
  local attempts=0
  until curl -fsS "${URL}/" >/dev/null 2>&1; do
    attempts=$((attempts + 1))
    if [[ ${attempts} -gt 20 ]]; then
      echo "Server failed to start on ${URL}"
      kill "${SERVER_PID}" 2>/dev/null || true
      exit 1
    fi
    sleep 0.2
  done
}

cleanup() {
  echo
  echo "Stopping server..."
  kill "${SERVER_PID}" 2>/dev/null || true
  wait "${SERVER_PID}" 2>/dev/null || true
  echo "Server stopped."
}

stop_server
start_server
trap cleanup EXIT INT TERM

wait_for_server

echo "----------------------------------------"
echo "  3D viewer is running"
echo "  URL:  ${URL}"
echo "  Root: ${ROOT}"
echo "  PID:  ${SERVER_PID}"
echo "----------------------------------------"
echo "Press Ctrl+C to stop."

wait "${SERVER_PID}"
