import { Button } from '@/components/ui/Button';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { invoiceService } from '@/services/finance/invoiceService';
import { formatINR } from '@/utils/format';
import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

const MESSAGES = {
  APPLIED: { title: 'Payment received', detail: 'Thank you. Your invoice has been updated.' },
  OPEN: { title: 'Payment not confirmed yet', detail: 'Razorpay has not confirmed it. Check again in a moment.' },
  CANCELLED: { title: 'This link is no longer active', detail: 'Contact your property office for a new link.' },
  RECONCILIATION_REQUIRED: {
    title: 'Payment needs review',
    detail: 'It was received but not applied to your invoice. Contact your property office.',
  },
};

/** Where Razorpay sends the payer after paying from the emailed link. No sign-in needed. */
export function PayReturnPage() {
  const [params] = useSearchParams();
  const query = params.toString();
  const loader = useCallback(
    () => invoiceService.confirmPayLink(Object.fromEntries(new URLSearchParams(query))),
    [query],
  );
  const { data, status, error, reload } = useAsyncResource(loader);
  const message = status === 'success' && data ? MESSAGES[data.status] : null;

  return (
    <div className="mx-auto max-w-lg text-center" aria-live="polite">
      <h1 className="typo-page-title">
        {message?.title ?? (status === 'error' ? 'Unable to confirm the payment' : 'Confirming your payment…')}
      </h1>
      <p className="typo-secondary mt-3">{message?.detail ?? (status === 'error' ? error : 'Please wait.')}</p>
      {message && data ? (
        <p className="typo-helper mt-4 break-all">
          {data.invoiceNumber} · {formatINR(data.amount)} · Razorpay Test Mode
        </p>
      ) : null}
      {status === 'error' || data?.status === 'OPEN' ? (
        <div className="mt-6 flex justify-center">
          <Button variant="outline" onClick={reload}>
            Check again
          </Button>
        </div>
      ) : null}
    </div>
  );
}
