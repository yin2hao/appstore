# Mylibs Video Downloader

Mylibs 视频 BT 云下载节点。独立编排视频下载节点与专用 qBittorrent 服务，主动通过 WebSocket 连接 Mylibs Java 后端，完成种子解析、下载、视频探测、封面生成、VBK2 分片加密并直接上传至对象存储。

## 部署说明

1. 在 Mylibs 管理控制台的“视频下载节点”中启用节点、设置节点标识并生成连接令牌。
2. 安装本应用时填入 Mylibs 站点 HTTPS 地址、节点标识和连接令牌。
3. qBittorrent 管理接口仅在容器内部网络通信，不向公网暴露。
4. 节点数据（`./node-data`）、下载目录（`./downloads`）和 qBittorrent 配置（`./qbittorrent-config`）分别持久化。
5. 如部署在公网服务器，请在防火墙放行所配置的 BT 监听端口（默认 `6881` TCP/UDP）以提高下载速度。
