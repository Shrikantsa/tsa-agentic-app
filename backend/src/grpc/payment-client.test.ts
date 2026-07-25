import test from 'node:test';
import assert from 'node:assert/strict';
import { createPayment } from './payment-client.ts';

test('createPayment falls back to a local response when the gRPC service is unavailable', async () => {
  process.env.PAYMENT_SERVICE_URL = '127.0.0.1:65535';

  const response = await createPayment({
    checkout_id: 'chk_test',
    payment_order_id: 'po_test',
    domain: 'tsa-agentic-app',
    reference_id: '123456',
    amount: '50',
    currency: 'USD',
    return_url: 'https://example.com/payment/success',
    cancel_url: 'https://example.com/payment/cancel',
    idempotency_key: 'idem-test',
  });

  assert.equal(response.payment_order_id, 'po_test');
  assert.equal(response.payment_order_status, 'pending');
  assert.match(String(response.approve_url ?? ''), /mock=true/i);
});
