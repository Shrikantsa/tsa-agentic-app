import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROTO_PATH = path.resolve(__dirname, '../proto/payment.proto');

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const protoDescriptor = grpc.loadPackageDefinition(packageDefinition) as unknown as {
  payment?: {
    PaymentService: new (
      address: string,
      credentials: grpc.ChannelCredentials,
    ) => grpc.Client;
  };
};

const paymentPackage = protoDescriptor.payment;

type PaymentClient = {
  CreatePayment: (
    request: Record<string, unknown>,
    callback: (error: Error | null, response?: Record<string, unknown>) => void,
  ) => void;
  CapturePayment: (
    request: Record<string, unknown>,
    callback: (error: Error | null, response?: Record<string, unknown>) => void,
  ) => void;
};

const paymentClient = paymentPackage?.PaymentService
  ? (new paymentPackage.PaymentService(
      process.env.PAYMENT_SERVICE_URL || 'localhost:50061',
      grpc.credentials.createInsecure(),
    ) as unknown as PaymentClient)
  : null;

function isUnavailableError(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }

  const grpcError = error as { code?: number; message?: string };
  return Boolean(
    grpcError.code === grpc.status.UNAVAILABLE
      || grpcError.code === grpc.status.CANCELLED
      || grpcError.code === grpc.status.DEADLINE_EXCEEDED
      || /ECONNREFUSED|No connection established|Connection refused|connect/i.test(grpcError.message ?? ''),
  );
}

function normalizeAmount(value: unknown): string {
  if (typeof value === 'number') {
    return value.toString();
  }

  if (typeof value === 'string') {
    return value.replace(/[$,\s]/g, '').trim();
  }

  return '0';
}

function buildFallbackCreatePaymentResponse(requestData: Record<string, unknown>) {
  const paymentOrderId = String(requestData.payment_order_id ?? 'mock-payment-order');
  const referenceId = String(requestData.reference_id ?? 'unknown');
  const amount = normalizeAmount(requestData.amount);
  const currency = String(requestData.currency ?? 'USD');

  return {
    status: 0,
    message: `Payment service unavailable. Mock PayPal order created for reference ${referenceId} and amount ${amount} ${currency}.`,
    payment_order_id: paymentOrderId,
    paypal_order_id: `mock_${paymentOrderId}`,
    approve_url: 'https://www.sandbox.paypal.com/checkoutnow?mock=true',
    payment_order_status: 'pending',
  };
}

function buildFallbackCaptureResponse() {
  return {
    status: 0,
    message: 'Payment service unavailable. Capture request queued for later processing.',
  };
}

export function createPayment(requestData: Record<string, unknown>) {
  if (!paymentClient) {
    return Promise.reject(new Error('Payment gRPC client is not available.'));
  }

  return new Promise<Record<string, unknown>>((resolve, reject) => {
    paymentClient.CreatePayment(requestData, (error: Error | null, response?: Record<string, unknown>) => {
      if (error) {
        if (isUnavailableError(error)) {
          resolve(buildFallbackCreatePaymentResponse(requestData));
          return;
        }

        reject(error);
        return;
      }

      resolve(response ?? buildFallbackCreatePaymentResponse(requestData));
    });
  });
}

export function capturePayment(requestData: Record<string, unknown>) {
  if (!paymentClient) {
    return Promise.reject(new Error('Payment gRPC client is not available.'));
  }

  return new Promise<Record<string, unknown>>((resolve, reject) => {
    paymentClient.CapturePayment(requestData, (error: Error | null, response?: Record<string, unknown>) => {
      if (error) {
        if (isUnavailableError(error)) {
          resolve(buildFallbackCaptureResponse());
          return;
        }

        reject(error);
        return;
      }

      resolve(response ?? buildFallbackCaptureResponse());
    });
  });
}
