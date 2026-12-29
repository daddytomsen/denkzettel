#!/bin/bash
# Kopiert den Entwurf in den Vorschau-Ordner (macOS sperrt ~/Downloads für den Vorschau-Server).
rsync -a --delete --exclude .git "$(cd "$(dirname "$0")/.." && pwd)/" /private/tmp/claude-501/denkzettel-spiegel/
