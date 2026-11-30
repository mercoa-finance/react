import { jwtDecode } from 'jwt-decode'
import { toast } from 'react-toastify'
import { Mercoa, MercoaClient } from '@mercoa/javascript'
import { TokenOptions } from '../components'

export function shouldHideInvoicePaymentQr(invoice: Mercoa.InvoiceResponse) {
  const status = invoice.status
  return (
    status === Mercoa.InvoiceStatus.Paid ||
    status === Mercoa.InvoiceStatus.Pending ||
    status === Mercoa.InvoiceStatus.Scheduled
  )
}

function tokenIncludesInvoiceId(token: string) {
  try {
    const parsed = jwtDecode(String(token)) as TokenOptions
    return Boolean(parsed.invoiceId)
  } catch {
    return false
  }
}

/** Payer portal: open /pdf/file.pdf with session JWT. Dashboard sessions use generateInvoicePdf instead. */
export async function downloadInvoicePdfFromPaymentPortal(
  token: string | undefined,
  invoice: Mercoa.InvoiceResponse,
  client?: MercoaClient,
) {
  if (!invoice?.id) {
    toast.error('There was an issue generating the Invoice PDF. Please refresh and try again.')
    return
  }

  if (token && tokenIncludesInvoiceId(token)) {
    const params = new URLSearchParams({ token })
    if (shouldHideInvoicePaymentQr(invoice)) {
      params.set('hideQR', 'true')
    }
    window.open(`/pdf/file.pdf?${params.toString()}`, '_blank')
    return
  }

  const pdfLink = await client?.invoice.document.generateInvoicePdf(invoice.id)
  if (pdfLink?.uri) {
    window.open(pdfLink.uri, '_blank')
    return
  }

  toast.error('There was an issue generating the Invoice PDF. Please refresh and try again.')
}