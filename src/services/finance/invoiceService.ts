import { workflowRequest } from '@/services/http/workflows';
import { financeCreate, financeList, financePage, type FinanceQuery } from './api';
import type { Invoice, InvoiceFilters, InvoiceFormValues, PayLinkConfirmation, PayLinkResult } from '@/types/finance';
// Creating a Razorpay link and sending the email can outlast the usual request limit.
const EMAIL_TIMEOUT = 45000;
export const invoiceService = {
  getInvoices: () => financeList<Invoice>('invoices'),
  getInvoicePage: (filters: FinanceQuery) => financePage<Invoice>('invoices', filters),
  getInvoiceById: (id: string): Promise<Invoice> =>
    workflowRequest('get', `/finance/invoices/${encodeURIComponent(id)}`),
  getInvoicesByTenant: (tenantId: string) => financeList<Invoice>('invoices', { tenantId }),
  searchInvoices: (filters: InvoiceFilters) => financeList<Invoice>('invoices', { ...filters }),
  createInvoice: (values: InvoiceFormValues) =>
    financeCreate<Invoice & { payLink: PayLinkResult }>('invoices', values, EMAIL_TIMEOUT),
  emailPayLink: (id: string): Promise<PayLinkResult> =>
    workflowRequest('post', `/finance/invoices/${encodeURIComponent(id)}/pay-link`, undefined, undefined, EMAIL_TIMEOUT),
  confirmPayLink: (values: Record<string, string>): Promise<PayLinkConfirmation> =>
    workflowRequest('post', '/finance/razorpay/pay-link/confirm', values),
  updateInvoice: (id: string, values: InvoiceFormValues): Promise<Invoice> =>
    workflowRequest('patch', `/finance/invoices/${encodeURIComponent(id)}`, values),
  cancelInvoice: (id: string): Promise<Invoice> =>
    workflowRequest('post', `/finance/invoices/${encodeURIComponent(id)}/cancel`),
};
