#!/bin/bash

# Generated from official installation evidence:
# - https://github.com/yin2hao-Mylibs/Mylibs-Online-Backup/blob/v0.0.1/Dockerfile
# - https://github.com/yin2hao-Mylibs/Mylibs-Online-Backup/blob/v0.0.1/main.go

set -euo pipefail
cd "$(dirname "$0")/.."
[[ -d data && ! -L data ]]
chmod 700 data
chown 65532:65532 data
