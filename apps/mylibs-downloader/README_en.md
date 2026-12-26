## Introduction

**Mylibs Downloader** handles cloud downloads for the Mylibs comics library. You can close the browser after confirming a task and return to check progress. Only download content you have permission to use.

**Check your version before installation.** Mylibs 1.13.1 lacks cloud download support. Use a frontend and backend that support cloud downloads. Enable the comics library, object storage and WebSocket forwarding.

Enable JM downloads in the Mylibs admin console. Copy the node ID and token into the installation form. Protect the credentials in the panel and the old jm-data directory.

## Features

- From 0.0.6-1, Python calls jmcomic directly. Complete or cancel old jobs before upgrading. Enter your JM username and password or leave both empty for anonymous downloads. The installer cannot convert old cookies.
- Each node uses a dedicated JM instance to download temporary plaintext files. The node parses, encrypts and uploads the comics. JM deletes the files after a successful upload or cancellation and keeps failed downloads for retries.
- The node resumes its local SQLite queue after a restart. Protect the queue, recovery key and downloader settings.
