import { formatSalary } from '../../utils/helpers';
import '../StaffModal/ViewModal.css';
import './InvoiceModal.css';

function getStatusClass(status = '') {
  const s = String(status).trim().toLowerCase();
  if (s === 'paid') return 'stage-green';
  if (s === 'pending' || s === 'partial') return 'stage-yellow';
  return 'stage-red';
}

function InvoiceViewModal({ isOpen, onClose, invoice }) {
  if (!isOpen || !invoice) return null;

  const customerName = invoice.customerName || 'Customer';

  return (
    <div
      className="staff-view-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div className="staff-view-modal" onClick={(e) => e.stopPropagation()}>
        <div className="staff-view-header">
          <div className="staff-view-profile">
            <div
              className="staff-view-avatar"
              style={{ background: 'linear-gradient(135deg, #0d9488 0%, #0f766e 100%)' }}
            >
              {customerName.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="staff-view-title-row">
                <h3 className="staff-view-title">{customerName}</h3>
                <span className="staff-id-badge">{invoice.invoiceNo || '—'}</span>
                <span className={`stage-pill ${getStatusClass(invoice.status)}`}>
                  <span className="stage-dot"></span>
                  <span>{invoice.status || 'Pending'}</span>
                </span>
              </div>
              <p className="staff-view-subtitle">
                Invoice Date: {invoice.invoiceDate || '—'}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="staff-view-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>

        <div className="staff-view-body">
          <div className="staff-view-grid" style={{ marginBottom: '16px' }}>
            <div className="staff-view-field full-width">
              <span className="staff-view-label">Fabric Name</span>
              <span className="staff-view-value">{invoice.fabricName || '—'}</span>
            </div>

            <div className="staff-view-field">
              <span className="staff-view-label">Quantity (Meters)</span>
              <span className="staff-view-value">
                {invoice.qty !== undefined && invoice.qty !== '' ? `${invoice.qty} m` : '—'}
              </span>
            </div>

            <div className="staff-view-field">
              <span className="staff-view-label">Rate per Meter</span>
              <span className="staff-view-value">
                {invoice.ratePerMeter !== undefined && invoice.ratePerMeter !== ''
                  ? `${formatSalary(invoice.ratePerMeter)} / m`
                  : '—'}
              </span>
            </div>
          </div>

          <div className="invoice-summary-box">
            <div className="invoice-summary-row">
              <span>Amount</span>
              <span>{formatSalary(invoice.amount)}</span>
            </div>
            <div className="invoice-summary-row">
              <span>Discount</span>
              <span>- {formatSalary(invoice.discount || 0)}</span>
            </div>
            <div className="invoice-summary-row">
              <span>Subtotal</span>
              <span>{formatSalary(invoice.subtotal ?? invoice.amount)}</span>
            </div>
            <div className="invoice-summary-row">
              <span>GST ({invoice.gst ?? 0}%)</span>
              <span>
                {invoice.subtotal !== undefined && invoice.gst !== undefined
                  ? `+ ${formatSalary((Number(invoice.subtotal) * Number(invoice.gst)) / 100)}`
                  : '—'}
              </span>
            </div>
            <div className="invoice-summary-row invoice-summary-total">
              <span>Grand Total</span>
              <span>{formatSalary(invoice.grandTotal ?? invoice.amount)}</span>
            </div>
          </div>
        </div>

        <div className="staff-view-footer">
          <button
            type="button"
            className="staff-view-dismiss-btn"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default InvoiceViewModal;
