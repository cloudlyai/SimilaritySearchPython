# ChromaDB Installation Commands

## Installation
```sh
npm install chromadb@1.9.1
npm install chromadb-default-embed
```

1. Install Docker Desktop for Windows from https://www.docker.com/products/docker-desktop/
2. Run ChromaDB server:
```sh
docker run -p 8000:8000 chromadb/chroma:0.4.24
```

## Troubleshooting

### Error: "SyntaxError: Unexpected end of JSON input"

**Symptoms:**
- Error occurs when running `node chromaData.js`
- Full error: `Error: SyntaxError: Unexpected end of JSON input`
- May also see connection errors like `ChromaConnectionError: Failed to connect to chromadb`

**Root Cause:**
Version mismatch between ChromaDB client (npm package) and ChromaDB server (Docker container).

- Client version: `chromadb@1.9.1` (from package.json)
- Incompatible server version: `chromadb/chroma:latest` or `chromadb/chroma:1.3.0`
- The latest ChromaDB server deprecated the v1 API that the v1.9.1 client uses

**Solution:**
Use a compatible ChromaDB server version that supports the v1 API.

1. Stop and remove any existing ChromaDB container:
```sh
docker ps  # Find the container ID or name
docker stop <container_id>
docker rm <container_id>
```

2. Run ChromaDB with compatible version 0.4.24:
```sh
docker run -d -p 8000:8000 chromadb/chroma:0.4.24
```

3. Verify the server is running:
```sh
docker ps
```

4. Test your application:
```sh
node chromaData.js
```

**Why This Works in IBM Cloud IDE:**
The IBM lab environment has pre-configured, version-matched components:
- ChromaDB server is pre-installed with compatible version
- Client library version matches the server version
- All components are tested together before deployment

**Important Notes:**
- Always specify the version tag when running ChromaDB Docker container
- Use `chromadb/chroma:0.4.24` for compatibility with `chromadb@1.9.1` client
- The container needs to be restarted after system reboot:
  ```sh
  docker start <container_id>
  ```