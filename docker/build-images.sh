#!/bin/bash
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
echo "Building CodeForge language Docker images..."
for lang in python node gcc java go rust dotnet php ruby kotlin swift bash; do
  echo "  Building codeforge-${lang}:latest..."
  docker build -t "codeforge-${lang}:latest" -f "${DIR}/Dockerfile.${lang}" "${DIR}/"
  echo "  ✓ codeforge-${lang}:latest"
done
echo "All images built!"
