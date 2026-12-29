# Mylibs Video Downloader

Cloud BitTorrent video download node for Mylibs. Orchestrates the video download node and a dedicated qBittorrent service. The node opens an outbound WebSocket connection to Mylibs Java backend, handles torrent metadata parsing, downloading, media probing, cover generation, VBK2 chunk encryption, and direct uploads to object storage.

## Deployment Notes

1. Enable the video download node in Mylibs Admin Console, configure the Node ID, and generate a connection token.
2. Provide your Mylibs HTTPS URL, Node ID, and Node Token during installation.
3. The qBittorrent WebUI is bound to the internal container network only and is not exposed publicly.
4. Node state (`./node-data`), downloads (`./downloads`), and qBittorrent config (`./qbittorrent-config`) are persisted separately.
5. Open the configured BitTorrent port (default `6881` TCP/UDP) in your firewall for better peer connectivity.
