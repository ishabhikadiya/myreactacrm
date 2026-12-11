import { useState } from 'react';
import InvoiceModal from '../../components/InvoiceModal/InvoiceModal';
import InvoiceViewModal from '../../components/InvoiceModal/InvoiceViewModal';
import { formatSalary } from '../../utils/helpers';
import '../Lead/Lead.css';

function getInvoiceStatusClass(status = '') {
  const s = String(status).trim().toLowerCase();
  if (s === 'paid') return 'stage-green';
  if (s === 'pending' || s === 'partial') return 'stage-yellow';
  return 'stage-red';
}

function Invoices({
  invoices = [],
  leads = [],
  handleAddInvoice,
  handleUpdateInvoice,
  handleDeleteInvoice,
}) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [viewingInvoice, setViewingInvoice] = useState(null);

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
                  <th>Amount</th>
                  <th className="th-stage">Status</th>
                  <th className="th-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {invoices.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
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
                        <strong>{formatSalary(item.grandTotal ?? item.amount)}</strong>
                      </td>
                      <td className="td-stage">
                        <span className={`stage-pill ${getInvoiceStatusClass(item.status)}`}>
                          <span className="stage-dot"></span>
                          {item.status || 'Pending'}
                        </span>
                      </td>
                      <td className="td-actions">
                        <div className="action-buttons-group actions-group">
                          <button
                            type="button"
                            className="action-btn view-btn"
                            title="View invoice details"
                            onClick={() => setViewingInvoice(item)}
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            className="action-btn edit-btn"
                            title="Edit invoice"
                            onClick={() => {
                              setIsAddOpen(false);
                              setEditingInvoice(item);
                            }}
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M12 20h9" />
                              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            className="action-btn delete-btn"
                            title="Delete invoice"
                            onClick={() => handleDeleteInvoice && handleDeleteInvoice(item.id)}
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {(isAddOpen || editingInvoice) && (
        <InvoiceModal
          isOpen={true}
          selectedInvoice={editingInvoice}
          onClose={() => {
            setIsAddOpen(false);
            setEditingInvoice(null);
          }}
          onSave={editingInvoice ? handleUpdateInvoice : handleAddInvoice}
          leads={leads}
          nextInvoiceNo={nextInvoiceNo}
        />
      )}

      <InvoiceViewModal
        isOpen={Boolean(viewingInvoice)}
        invoice={viewingInvoice}
        onClose={() => setViewingInvoice(null)}
      />
    </div>
  );
}

export default Invoices;
