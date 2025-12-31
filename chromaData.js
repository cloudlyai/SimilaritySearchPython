const { ChromaClient } = require('chromadb');  // Imports the ChromaClient class
//  from the chromadb library
const client = new ChromaClient();             // Creates a new ChromaClient instance

async function main() {
    try {  // Place your 
    // asynchronous code here
    const collection = await client.getOrCreateCollection({
        name: "my_basic_collection" // Specifies the name of the collection to retrieve or create
        });

        const texts = [
            "Vector databases store numerical embeddings that represent the semantic meaning of text, images, or other data. They enable similarity search based on meaning rather than exact keywords.",
          
            "Retrieval Augmented Generation, or RAG, combines vector search with large language models to generate more accurate and grounded responses using external knowledge sources.",
          
            "Chroma DB is an open-source vector database designed for AI applications. It supports embedding storage, similarity search, metadata filtering, and full-text document queries."
          ];

          // Create an array of unique IDs for each text item in the 'texts' array
// Each ID follows the format 'document_<index>', where <index> starts from 1
        const ids = texts.map((_, index) => `document_${index + 1}`);

         // Use the 'add' method to insert documents into the 'collection'
 // Each document has a unique ID from the 'ids' array and content from the 'texts' array
 await collection.add({ ids: ids, documents: texts });

 // Retrieve all items currently stored in the 'collection'
const allItems = await collection.get();
// Log the retrieved items to the console for inspection
console.log(allItems);

// Add the text items to the collection with their corresponding IDs
await collection.add({
    ids,
    documents: texts,
    metadatas: ids.map((id) => ({ id })) // Create metadata for each item with its ID
});
          

} catch (error) {
        console.error("Error:", error);  // Catches and logs any error that occurs in the try block
    }
}

main();