import 'dotenv/config';
import OpenAI from 'openai';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function queryPdfDocument() {
  const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  const pdfPath = path.join(__dirname, 'deep_research_blog.pdf');

  // Create vector store and upload PDF
  const vectorStore = await client.vectorStores.create({
    name: 'PDF Knowledge Base',
    expires_after: { anchor: 'last_active_at', days: 7 },
  });

  await client.vectorStores.files.uploadAndPoll(
    vectorStore.id,
    fs.createReadStream(pdfPath)
  );

  // Query the PDF
  const response = await client.responses.create({
    model: 'gpt-4o',
    input: 'What are the main topics covered in this document?',
    tools: [{ type: 'file_search', vector_store_ids: [vectorStore.id] }],
  });

  // Display answer
  for (const output of response.output) {
    if (output.type === 'message') {
      for (const content of output.content) {
        if (content.type === 'output_text') {
          console.log(content.text);
          
          // Log annotations
          if (content.annotations && content.annotations.length > 0) {
            console.log('\n--- File Citations ---');
            content.annotations.forEach((annotation, index) => {
              console.log(`[${index + 1}]`, JSON.stringify(annotation, null, 2));
            });
          }
        }
      }
    }
  }

  // Cleanup
  await client.vectorStores.del(vectorStore.id);
}

queryPdfDocument().catch(console.error);
