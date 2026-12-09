#!/usr/bin/env bash
# Downloads the owner's narration (private source media) at run time; never stored in git. Verifies integrity by sha256.
set -euo pipefail
: "${NARRATION_DRIVE_ID:?secret NARRATION_DRIVE_ID is not set}"
mkdir -p public/audio
curl -sSL -m 900 --retry 3 "https://drive.usercontent.google.com/download?id=${NARRATION_DRIVE_ID}&export=download&confirm=t" -o public/audio/narration.wav
head -c 4 public/audio/narration.wav | grep -q RIFF || { echo "download is not a WAV (Drive quota / permission?)"; exit 1; }
GOT=$(sha256sum public/audio/narration.wav | cut -d' ' -f1)
WANT=$(cut -d' ' -f1 timing/narration.sha256)
echo "narration sha256 got=${GOT:0:16}… want=${WANT:0:16}… size=$(stat -c %s public/audio/narration.wav)"
[ "$GOT" = "$WANT" ] || { echo "NARRATION DIFFERS FROM THE FILE THE TIMING WAS MEASURED ON — refusing to render"; exit 1; }
