#!/bin/bash
# Generated from Mylibs-Online-Video-Downloader/Dockerfile and compose.yaml.
# Both node (UID/GID 1000) and linuxserver/qbittorrent (PUID/PGID 1000) share UID/GID 1000.
set -euo pipefail
cd "$(dirname "$0")/.."

for dir in node-data downloads qbittorrent-config; do
    mkdir -p "$dir"
    [[ -d "$dir" && ! -L "$dir" ]]
done

# 初始化仅允许容器内部私网子网免密访问 qBittorrent WebUI，管理接口不对外暴露。
QB_CONF_DIR="qbittorrent-config/qBittorrent"
QB_CONF_FILE="$QB_CONF_DIR/qBittorrent.conf"
if [[ ! -f "$QB_CONF_FILE" ]]; then
    mkdir -p "$QB_CONF_DIR"
    cat > "$QB_CONF_FILE" <<'EOF'
[Preferences]
WebUI\LocalHostAuth=false
WebUI\AuthSubnetWhitelistEnabled=true
WebUI\AuthSubnetWhitelist=10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16
WebUI\HostHeaderValidation=false
WebUI\CSRFProtection=false
Downloads\SavePath=/downloads
EOF
fi

chown -R 1000:1000 node-data downloads qbittorrent-config
chmod 700 node-data
chmod 750 downloads qbittorrent-config
