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

## Architecture Overview

### How ChromaDB and SentenceTransformers Work Together

Understanding the relationship between ChromaDB and SentenceTransformers is crucial for working with this project.

**ChromaDB** = Vector Database (Storage + Search Engine)
- Stores your documents
- Stores embeddings (numerical vectors)
- Performs similarity search
- Manages collections and metadata

**SentenceTransformer** = Embedding Function (Text → Vectors)
- Converts text like "fresh red apples" into numerical vectors: [0.234, -0.567, 0.891, ...]
- ChromaDB automatically calls it when you add or query documents
- Uses the `all-MiniLM-L6-v2` model (~90MB, runs locally)

### Why Both Imports Are Needed

```python
import chromadb                                    # Use the database (store, search, retrieve)
from chromadb.utils import embedding_functions    # Tell ChromaDB which embedding model to use
```

**Without ChromaDB:** You'd have embeddings with nowhere to store/search them efficiently.

**Without SentenceTransformer:** ChromaDB wouldn't know how to convert text into vectors for similarity search.

### The Complete Workflow

When you run `similarity_search.py`, here's what happens:

1. **Create ChromaDB Client** (line 13)
   ```python
   client = chromadb.Client()  # Connects to Docker server at localhost:8000
   ```

2. **Define Embedding Function** (lines 8-10)
   ```python
   ef = embedding_functions.SentenceTransformerEmbeddingFunction(
       model_name="all-MiniLM-L6-v2"
   )
   ```

3. **Create Collection with Embedding Function** (lines 59-62)
   ```python
   collection = client.get_or_create_collection(
       name="my_grocery_collection",
       embedding_function=ef  # ← SentenceTransformer passed here
   )
   ```

4. **Add Documents** (line 90)
   ```python
   collection.add(documents=["fresh red apples", ...])
   ```
   - ChromaDB: "I need to convert this text to a vector"
   - SentenceTransformer: Converts "fresh red apples" → [0.23, -0.56, 0.89, ...]
   - ChromaDB: Stores the vector in the database

5. **Query for Similar Documents** (line 24)
   ```python
   results = collection.query(query_texts=["apple"], n_results=3)
   ```
   - ChromaDB: Converts "apple" to vector using SentenceTransformer
   - Compares query vector with all stored document vectors
   - Returns top 3 most similar documents

### Component Roles

| Component | Role | Example |
|-----------|------|---------|
| **ChromaDB Server** (Docker) | Database backend running on localhost:8000 | Stores vectors, performs searches |
| **ChromaDB Client** (Python/JS) | Interface to communicate with server | `client.get_or_create_collection()` |
| **SentenceTransformer** | Embedding model | Converts text to 384-dimensional vectors |
| **Collection** | Container for documents and vectors | `my_grocery_collection` |

### Key Points

- **Automatic Embedding:** You never manually call SentenceTransformer - ChromaDB does it automatically when you add/query documents
- **Consistent Model:** The same embedding function must be used for adding documents and querying (already configured in collection)
- **Local Processing:** SentenceTransformer runs on your CPU, no API keys needed
- **First Run:** Downloads the model (~90MB) from HuggingFace, then caches it locally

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