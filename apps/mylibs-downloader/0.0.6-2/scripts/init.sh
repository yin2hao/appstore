#!/bin/bash
# Generated from official installation evidence:
# Mylibs-Online-JM-downloader/Dockerfile and Mylibs-JMComic/Dockerfile use UID/GID 1000.
set -euo pipefail
cd "$(dirname "$0")/.."
for dir in node-data downloads; do
    [[ -d "$dir" && ! -L "$dir" ]]
done

chown 1000:1000 node-data downloads
chmod 700 node-data downloads
