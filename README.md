# OpenAI Responses API - PDF Query with File Search

This example demonstrates how to use the OpenAI Responses API with the **file_search** tool to query PDF documents containing both text and images using the gpt-4o model.

## Features

- Create vector stores for document search
- Upload PDF files with embedded text and images
- Use the file_search tool with the Responses API
- Get responses with file citations and search results
- Semantic search across document contents

## Example run

```bash
The document primarily covers the following topics:

1. **Deep Research Overview**: Introduction to OpenAI's deep research capability, its purpose, and how it automates complex multi-step research tasks online.

2. **Sorption Models**: Detailed discussion of gas sorption in glassy polymers, focusing on the dual-mode sorption model for both pure and mixed gases, including challenges in modeling predictions.

3. **Model Limitations and Challenges**: Limitations of the dual-mode sorption model, including parameter sensitivity, prediction issues, and how it handles competitive sorption in mixtures.

4. **Technological Features and Applications**: Description of the technological capabilities of deep research, such as its ability to synthesize information and provide detailed reports.

5. **Challenges and Improvements in AI Research**: The document also addresses challenges in AI research, including the potential for hallucinations and the importance of improving confidence calibration.  

These sections collectively provide a comprehensive examination of both the practical applications of deep research technology and the scientific exploration of gas sorption models.

--- File Citations ---
[1] {
  "type": "file_citation",
  "file_id": "file-1icJLUkzaGuTKv9GTx3Wo9",
  "filename": "deep_research_blog.pdf",
  "index": 209
}
[2] {
  "type": "file_citation",
  "file_id": "file-1icJLUkzaGuTKv9GTx3Wo9",
  "filename": "deep_research_blog.pdf",
  "index": 408
}
[3] {
  "type": "file_citation",
  "file_id": "file-1icJLUkzaGuTKv9GTx3Wo9",
  "filename": "deep_research_blog.pdf",
  "index": 600
}
[4] {
  "type": "file_citation",
  "file_id": "file-1icJLUkzaGuTKv9GTx3Wo9",
  "filename": "deep_research_blog.pdf",
  "index": 789
}
[5] {
  "type": "file_citation",
  "file_id": "file-1icJLUkzaGuTKv9GTx3Wo9",
  "filename": "deep_research_blog.pdf",
  "index": 995
}
```

## Prerequisites

- Node.js 18+ installed
- OpenAI API key with access to gpt-4o model
- A PDF document to query (text and/or images)

## Setup

1. Install dependencies:
```bash
npm install
```

2. Set your OpenAI API key:
```bash
# Windows PowerShell
$env:OPENAI_API_KEY="your-api-key-here"

# Linux/Mac
export OPENAI_API_KEY="your-api-key-here"
```

3. Place your PDF file in the root directory and name it appropriately, or modify the path in the code.

## Running the Example

```bash
npm start
```

## How It Works

The example uses the OpenAI Responses API with vector stores and file search:

1. **Create Vector Store**: Creates a vector store to hold document embeddings
2. **Upload PDF**: Uploads the PDF and waits for it to be processed and indexed
3. **Query with File Search**: Uses the file_search tool to semantically search the document
4. **Get Results**: Receives answers with file citations and search results

## Code Structure

```typescript
// Create a vector store
const vectorStore = await client.vectorStores.create({
  name: 'PDF Document Knowledge Base',
  expires_after: { anchor: 'last_active_at', days: 7 },
});

// Upload and process the PDF
const file = await client.vectorStores.files.uploadAndPoll(
  vectorStore.id,
  fs.createReadStream(pdfPath)
);

// Query using file_search tool
const response = await client.responses.create({
  model: 'gpt-4o',
  input: 'What are the main topics covered in this document?',
  tools: [
    {
      type: 'file_search',
      vector_store_ids: [vectorStore.id],
    },
  ],
  include: ['file_search_call.results'],
});
```

## Response Structure

The response includes:

- **file_search_call**: Details about the search operation
  - Status of the search
  - Queries used
  - Search results with relevance scores
  
- **message**: The model's answer
  - Generated text response
  - File citations referencing source documents
  - Annotations linking to specific file segments

## Advanced Options

### Limit Number of Results

```typescript
const response = await client.responses.create({
  model: 'gpt-4o',
  input: 'Your question...',
  tools: [{
    type: 'file_search',
    vector_store_ids: [vectorStore.id],
    max_num_results: 5, // Reduce token usage
  }],
});
```

### Metadata Filtering

```typescript
const response = await client.responses.create({
  model: 'gpt-4o',
  input: 'Your question...',
  tools: [{
    type: 'file_search',
    vector_store_ids: [vectorStore.id],
    filters: {
      type: 'in',
      key: 'category',
      value: ['technical', 'documentation']
    }
  }],
});
```

### Upload Multiple Files

```typescript
const fileList = [
  fs.createReadStream('doc1.pdf'),
  fs.createReadStream('doc2.pdf'),
  fs.createReadStream('doc3.pdf'),
];

const batch = await client.vectorStores.fileBatches.uploadAndPoll(
  vectorStore.id,
  { files: fileList }
);
```

## Supported Formats

- **PDF**: Documents with text and images
- **Other formats**: .txt, .md, .doc, .docx, .json, and more
- See [OpenAI documentation](https://platform.openai.com/docs/guides/tools-file-search) for full list

## Example Questions to Ask

- "Summarize the main points of this document"
- "What specific data or statistics are mentioned?"
- "What recommendations does the document make?"
- "Find information about [specific topic]"
- "Compare the different sections of this document"

## Error Handling

The example includes comprehensive error handling for:
- API errors (rate limits, authentication, etc.)
- Connection errors
- File not found errors
- File processing failures

## Notes

- Files are automatically processed and vectorized by OpenAI
- The file_search tool performs semantic search (meaning-based, not just keywords)
- Vector stores expire after 7 days of inactivity (configurable)
- Citations link back to specific parts of your documents
- The example automatically cleans up the vector store after running

## Learn More

- [File Search Tool Documentation](https://platform.openai.com/docs/guides/tools-file-search)
- [Responses API Reference](https://platform.openai.com/docs/api-reference/responses)
- [Vector Stores Guide](https://platform.openai.com/docs/guides/retrieval)
- [OpenAI Node.js SDK](https://github.com/openai/openai-node)
