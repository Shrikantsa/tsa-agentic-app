import fs from 'node:fs';
import path from 'node:path';
import { ragService } from './rag.service.ts';

export async function ingestFolder(folderPath: string) {
  const absolutePath = path.resolve(folderPath);
  const files = fs.readdirSync(absolutePath).filter((file) => file.endsWith('.md') || file.endsWith('.txt'));

  const documents = files.map((file) => ({
    title: file,
    content: fs.readFileSync(path.join(absolutePath, file), 'utf8'),
    metadata: { source: file },
  }));

  return ragService.ingestDocuments(documents);
}

if (process.argv[2]) {
  ingestFolder(process.argv[2]).then(() => {
    console.log('RAG ingestion complete.');
  }).catch((error) => {
    console.error('RAG ingestion failed.', error);
    process.exitCode = 1;
  });
}
