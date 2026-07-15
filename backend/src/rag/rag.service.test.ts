import test from 'node:test';
import assert from 'node:assert/strict';
import { RagService } from './rag.service.ts';

test('ingests and retrieves the most relevant document chunks', async () => {
  const rag = new RagService(async (texts: string[]) => {
    return texts.map((text) => {
      if (text.toLowerCase().includes('refund')) {
        return [1, 0, 0];
      }
      if (text.toLowerCase().includes('shipping')) {
        return [0, 1, 0];
      }
      return [0, 0, 1];
    });
  });

  await rag.ingestDocuments([
    { title: 'Refund policy', content: 'Customers can request a refund within 30 days.' },
    { title: 'Shipping policy', content: 'Orders ship within 24 hours.' },
  ]);

  const results = await rag.search('How do I get a refund?', 2);

  assert.equal(results.length, 2);
  assert.match(results[0].text.toLowerCase(), /refund/);
  assert.ok(typeof results[0].metadata.title === 'string');
  assert.match(results[0].metadata.title as string, /Refund policy/);
});
