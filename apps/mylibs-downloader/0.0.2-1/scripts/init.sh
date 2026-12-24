#!/bin/bash

# Generated from official installation evidence:
# - https://github.com/yin2hao-Mylibs/Mylibs-Online-JM-downloader/blob/v0.0.1/Dockerfile
# - https://github.com/nodejs/docker-node/blob/main/24/bookworm-slim/Dockerfile
# - https://github.com/yin2hao-Mylibs/Mylibs-Online-JM-downloader/blob/v0.0.1/README.md
# - https://github.com/luckykevvv/JM_Downloader/blob/e67d0963db2d0ba7c70c639112d5a2d724305e49/Dockerfile

set -euo pipefail
cd "$(dirname "$0")/.."
for dir in node-data jm-data downloads; do
    [[ -d "$dir" && ! -L "$dir" ]]
done

chown 1000:1000 node-data
chown 0:0 jm-data
chmod 700 node-data jm-data
chown 0:1000 downloads
chmod 750 downloads
