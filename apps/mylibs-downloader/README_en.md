## Introduction

**Mylibs Downloader** handles cloud downloads for the Mylibs comics library. You can close the browser after confirming a task and return to check progress. Only download content you have permission to use.

**Check your version before installation.** Mylibs 1.13.1 lacks cloud download support. Use a frontend and backend that support cloud downloads. Enable the comics library, object storage and WebSocket forwarding.

Set the same `DOWNLOAD_NODE_ID` and `DOWNLOAD_NODE_TOKEN` on the node and Java backend. Set a separate `DOWNLOAD_SIGNING_KEY` only on the backend. Use at least 32 characters each for the token and signing key.

## Features

- Each node uses a dedicated JM instance to download temporary plaintext files. The node parses, encrypts and uploads the comics. JM deletes the files after a successful upload or cancellation and keeps failed downloads for retries.
- The node resumes its local SQLite queue after a restart. Protect the queue, recovery key and downloader settings.
