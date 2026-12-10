import { useState } from 'react';
import InvoiceModal from '../../components/InvoiceModal/InvoiceModal';
import { formatSalary } from '../../utils/helpers';
import '../Lead/Lead.css';

function getInvoiceStatusClass(status = '') {
  const s = String(status).trim().toLowerCase();
  if (s === 'paid') return 'stage-green';
  if (s === 'pending' || s === 'partial') return 'stage-yellow';
  return 'stage-red';
}

function Invoices({ invoices = [], leads = [], handleAddInvoice }) {
  const [isAddOpen, setIsAddOpen] = useState(false);

  const nextInvoiceNo = `INV-${1001 + invoices.length}`;

  return (
    <div className="lead-page-wrapper">
      <div className="lead-container">
        {/* Header */}
        <div className="lead-header">
          <div className="staff-header-row">
            <div className="lead-header-info">
              <div className="lead-title-badge-row">
                <h2 className="lead-heading">
                  <span>🧾</span> Invoices
                </h2>
                <span className="lead-count-badge">
                  {invoices.length} {invoices.length === 1 ? 'Invoice' : 'Invoices'}
                </span>
              </div>
              <p className="lead-subheading">
                Track customer invoices, fabric quantities, and payment status
              </p>
            </div>

            <button
              type="button"
              className="add-lead-btn"
              onClick={() => setIsAddOpen(true)}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              <span>Create Invoice</span>
            </button>
          </div>
        </div>

        {/* Invoices Table */}
        <div className="lead-table-wrapper">
          <div className="lead-table-scroll">
            <table className="lead-table">
              <thead>
                <tr>
                  <th className="th-sr">Sr No</th>
                  <th>Invoice No</th>
                  <th>Invoice Date</th>
                  <th>Customer Name</th>
                  <th>Fabric Details</th>
                  <th>Subtotal</th>
                  <th>GST</th>
                  <th>Grand Total</th>
                  <th className="th-stage">Status</th>
                </tr>
              </thead>
              <tbody>
                {invoices.length === 0 ? (
                  <tr>
                    <td colSpan="9" style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
                      No invoices found.
                    </td>
                  </tr>
                ) : (
                  invoices.map((item, index) => (
                    <tr key={item.id || item.invoiceNo || index} className="lead-row">
                      <td className="td-sr">
                        <span className="sr-number">{index + 1}</span>
                      </td>
                      <td>
                        <strong>{item.invoiceNo || '—'}</strong>
                      </td>
                      <td>{item.invoiceDate || '—'}</td>
                      <td>{item.customerName || '—'}</td>
                      <td>
                        <div className="lead-name-cell">
                          <span className="lead-name-text">{item.fabricName || '—'}</span>
                          {item.qty !== undefined && item.ratePerMeter !== undefined && (
                            <span className="lead-id-subtext">
                              {item.qty} m × {formatSalary(item.ratePerMeter)}/m
                            </span>
                          )}
                        </div>
                      </td>
                      <td>{formatSalary(item.subtotal ?? item.amount)}</td>
                      <td>{item.gst !== undefined ? `${item.gst}%` : '—'}</td>
                      <td>
                        <strong>{formatSalary(item.grandTotal ?? item.amount)}</strong>
                      </td>
                      <td className="td-stage">
                        <span className={`stage-pill ${getInvoiceStatusClass(item.status)}`}>
                          <span className="stage-dot"></span>
                          {item.status || 'Pending'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {isAddOpen && (
        <InvoiceModal
          isOpen={isAddOpen}
          onClose={() => setIsAddOpen(false)}
          onSave={handleAddInvoice}
          leads={leads}
          nextInvoiceNo={nextInvoiceNo}
        />
      )}
    </div>
  );
}

export default Invoices;
