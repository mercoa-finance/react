import dayjs from 'dayjs'
import { Mercoa } from '@mercoa/javascript'
import { MercoaButton, useMercoaSession } from '../../../../../../../../../components'
import { downloadInvoicePdfFromPaymentPortal, formatPaymentSource } from '../utils'

export function PaymentCompleteV2({
  invoice,
  totalDisplay,
}: {
  invoice: Mercoa.InvoiceResponse
  totalDisplay: string
}) {
  const mercoaSession = useMercoaSession()

  const formattedPaymentMethod = formatPaymentSource(invoice.paymentSource)

  function getPDFLink() {
    void downloadInvoicePdfFromPaymentPortal(mercoaSession.token, invoice, mercoaSession.client)
  }

  const receiptData: { name: string; value: string }[] = [
    { name: 'Merchant', value: invoice.vendor?.name ?? '' },
    { name: 'Invoice Number', value: invoice.invoiceNumber ?? '' },
    { name: 'Payment Method', value: formattedPaymentMethod ?? '' },
    { name: 'Invoice ID', value: invoice?.id ?? '' },
    { name: 'Due Date', value: dayjs(invoice.dueDate).format('MMM D, YYYY') },
    { name: 'Payment Amount', value: totalDisplay },
  ]

  return (
    <div className="mercoa-max-w-2xl mercoa-m-auto">
      <div className="mercoa-shadow-sm mercoa-bg-white mercoa-rounded-mercoa mercoa-px-5 mercoa-py-6 mercoa-border mercoa-border-gray-300">
        <h2 className="mercoa-primary-text mercoa-font-bold mercoa-leading-6 mercoa-text-gray-900 mercoa-text-3xl mercoa-mt-2  mercoa-text-center">
          Success!
        </h2>
        <div className="mercoa-max-w-md mercoa-m-auto">
          {receiptData.map(({ name, value }) => (
            <p
              key={name}
              className="mercoa-flex mercoa-items-center mercoa-justify-between mercoa-mt-5 mercoa-text-center mercoa-text-gray-500 mercoa-gap-x-6"
            >
              <span className="mercoa-text-sm mercoa-font-medium mercoa-leading-3 mercoa-text-gray-700">{name}</span>
              <span className="mercoa-text-sm mercoa-font-medium mercoa-leading-3 mercoa-text-gray-900">{value}</span>
            </p>
          ))}
          <MercoaButton isEmphasized size="lg" className="mercoa-w-full mercoa-mt-10" onClick={getPDFLink}>
            Download Invoice
          </MercoaButton>
        </div>
      </div>
    </div>
  )
}
