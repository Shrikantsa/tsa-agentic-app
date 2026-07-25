import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import { capturePayment, createPayment } from '../../../grpc/payment-client.ts';

export function registerPayPalTools(mcpServer: McpServer) {
  console.log('Registering PayPal Tools...');

  mcpServer.registerTool(
    'createPayPalOrder',
    {
      title: 'Create a PayPal payment order',
      description: 'Start a PayPal payment flow through the payment microservice',
      inputSchema: {
        amount: z.string(),
        currency: z.string().default('USD'),
        referenceId: z.string(),
      },
    },
    async ({ amount, currency, referenceId }) => {
      try {
        const paymentOrderId = randomUUID();
        const response = await createPayment({
          checkout_id: `chk_${paymentOrderId}`,
          payment_order_id: paymentOrderId,
          domain: 'tsa-agentic-app',
          reference_id: referenceId,
          amount,
          currency,
          return_url: process.env.PAYPAL_RETURN_URL || 'https://example.com/payment/success',
          cancel_url: process.env.PAYPAL_CANCEL_URL || 'https://example.com/payment/cancel',
          idempotency_key: randomUUID(),
        });

        const responseText = [
          `Payment initiation succeeded.`,
          `Order ID: ${response.payment_order_id ?? paymentOrderId}`,
          `Reference ID: ${referenceId}`,
          `Amount: ${amount} ${currency}`,
          `Approve URL: ${response.approve_url ?? 'not returned by service'}`,
        ].join('\n');

        return {
          content: [{
            type: 'text',
            text: responseText,
          }],
          structuredContent: { response },
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        return {
          content: [{ type: 'text', text: `Failed to create PayPal payment: ${message}` }],
        };
      }
    }
  );

  mcpServer.registerTool(
    'capturePayPalOrder',
    {
      title: 'Capture a previously created PayPal order',
      description: 'Finalize a PayPal order once the payer has approved it',
      inputSchema: {
        paymentOrderId: z.string(),
        paypalOrderId: z.string().optional(),
      },
    },
    async ({ paymentOrderId, paypalOrderId }) => {
      try {
        const response = await capturePayment({
          payment_order_id: paymentOrderId,
          paypal_order_id: paypalOrderId ?? '',
        });

        return {
          content: [{
            type: 'text',
            text: `Payment capture request completed. ${response.message ?? 'Check the service response.'}`,
          }],
          structuredContent: { response },
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        return {
          content: [{ type: 'text', text: `Failed to capture PayPal payment: ${message}` }],
        };
      }
    }
  );
}
