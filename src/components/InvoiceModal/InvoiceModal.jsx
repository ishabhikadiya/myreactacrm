import { useState } from 'react';
import { formatSalary } from '../../utils/helpers';
import './InvoiceModal.css';

function InvoiceModal({
  isOpen,
  onClose,
  onSave,
  leads = [],
  nextInvoiceNo = 'INV-1001',
  selectedInvoice = null,
}) {
  const isEdit = Boolean(selectedInvoice);

  const initialData = selectedInvoice
    ? {
        invoiceNo: selectedInvoice.invoiceNo || nextInvoiceNo,
        invoiceDate: selectedInvoice.invoiceDate || new Date().toISOString().split('T')[0],
        customerName: selectedInvoice.customerName || '',
        status: selectedInvoice.status || 'Pending',
        fabricName: selectedInvoice.fabricName || '',
        qty: selectedInvoice.qty ?? '',
        ratePerMeter: selectedInvoice.ratePerMeter ?? '',
        discount: selectedInvoice.discount ?? '0',
        gst: selectedInvoice.gst ?? '5',
      }
    : {
        invoiceNo: nextInvoiceNo,
        invoiceDate: new Date().toISOString().split('T')[0],
        customerName: '',
        status: 'Pending',
        fabricName: '',
        qty: '',
        ratePerMeter: '',
        discount: '0',
        gst: '5',
      };

  const [formData, setFormData] = useState(initialData);

  // Calculate billing amounts
  const qty = Number(formData.qty) || 0;
  const ratePerMeter = Number(formData.ratePerMeter) || 0;
  const amount = qty * ratePerMeter;
  const discount = Number(formData.discount) || 0;
  const subtotal = Math.max(0, amount - discount);
  const gstPercent = Number(formData.gst) || 0;
  const gstAmount = (subtotal * gstPercent) / 100;
  const grandTotal = subtotal + gstAmount;

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  }

  function handleClose() {
    setFormData(initialData);
    if (onClose) {
      onClose();
    }
  }

  function handleSubmit(e) {
    e.preventDefault();

    const newInvoice = {
      id: selectedInvoice ? selectedInvoice.id : `inv-${Date.now()}`,
      invoiceNo: formData.invoiceNo.trim(),
      invoiceDate: formData.invoiceDate,
      customerName: formData.customerName.trim(),
      fabricName: formData.fabricName.trim(),
      qty: qty,
      ratePerMeter: ratePerMeter,
      amount: amount,
      discount: discount,
      gst: gstPercent,
      subtotal: subtotal,
      grandTotal: grandTotal,
      status: formData.status,
    };

    if (onSave) {
      onSave(newInvoice);
    }

    setFormData(initialData);
    if (onClose) {
      onClose();
    }
  }

  if (!isOpen) return null;

  return (
    <div className="staff-modal-backdrop" onClick={handleClose} role="dialog" aria-modal="true">
      <div className="staff-modal-card invoice-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="staff-modal-header">
          <div>
            <h2 className="staff-modal-title">{isEdit ? 'Edit Invoice' : 'Create Invoice'}</h2>
            <p className="staff-modal-subtitle">Enter customer, fabric, and billing details</p>
          </div>
          <button
            type="button"
            className="staff-modal-close"
            onClick={handleClose}
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>

        {/* Invoice Form */}
        <form className="staff-modal-form" onSubmit={handleSubmit}>
          <div className="staff-modal-body">
            {/* Customer Details */}
            <div className="invoice-section">
              <h3 className="invoice-section-title">Customer Details</h3>
              <div className="invoice-modal-grid">
                <div className="invoice-modal-group full-width">
                  <label className="staff-modal-label">Customer Name *</label>
                  <input
                    type="text"
                    name="customerName"
                    list="invoice-customer-list"
                    className="staff-modal-input"
                    placeholder="Select or enter customer name"
                    value={formData.customerName}
                    onChange={handleChange}
                    required
                  />
                  <datalist id="invoice-customer-list">
                    {leads.map((lead) =>
                      lead.name ? (
                        <option key={lead.id || lead.name} value={lead.name} />
                      ) : null
                    )}
                  </datalist>
                </div>

                <div className="invoice-modal-group">
                  <label className="staff-modal-label">Invoice No *</label>
                  <input
                    type="text"
                    name="invoiceNo"
                    className="staff-modal-input"
                    placeholder="e.g. INV-1007"
                    value={formData.invoiceNo}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="invoice-modal-group">
                  <label className="staff-modal-label">Invoice Date *</label>
                  <input
                    type="date"
                    name="invoiceDate"
                    className="staff-modal-input"
                    value={formData.invoiceDate}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="invoice-modal-group full-width">
                  <label className="staff-modal-label">Status</label>
                  <select
                    name="status"
                    className="staff-modal-input"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                    <option value="Partial">Partial</option>
                    <option value="Overdue">Overdue</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Fabric Details */}
            <div className="invoice-section">
              <h3 className="invoice-section-title">Fabric Details</h3>
              <div className="invoice-modal-grid">
                <div className="invoice-modal-group full-width">
                  <label className="staff-modal-label">Fabric Name *</label>
                  <input
                    type="text"
                    name="fabricName"
                    className="staff-modal-input"
                    placeholder="e.g. Cotton Twill 60x60"
                    value={formData.fabricName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="invoice-modal-group">
                  <label className="staff-modal-label">Quantity (Meters) *</label>
                  <input
                    type="number"
                    name="qty"
                    min="0"
                    step="any"
                    className="staff-modal-input"
                    placeholder="e.g. 250"
                    value={formData.qty}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="invoice-modal-group">
                  <label className="staff-modal-label">Rate per Meter (₹) *</label>
                  <input
                    type="number"
                    name="ratePerMeter"
                    min="0"
                    step="any"
                    className="staff-modal-input"
                    placeholder="e.g. 180"
                    value={formData.ratePerMeter}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="invoice-modal-group">
                  <label className="staff-modal-label">Discount (₹)</label>
                  <input
                    type="number"
                    name="discount"
                    min="0"
                    step="any"
                    className="staff-modal-input"
                    placeholder="0"
                    value={formData.discount}
                    onChange={handleChange}
                  />
                </div>

                <div className="invoice-modal-group">
                  <label className="staff-modal-label">GST (%)</label>
                  <input
                    type="number"
                    name="gst"
                    min="0"
                    step="any"
                    className="staff-modal-input"
                    placeholder="5"
                    value={formData.gst}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {/* Totals Summary */}
            <div className="invoice-summary-box">
              <div className="invoice-summary-row">
                <span>Amount</span>
                <span>{formatSalary(amount)}</span>
              </div>
              <div className="invoice-summary-row">
                <span>Discount</span>
                <span>- {formatSalary(discount)}</span>
              </div>
              <div className="invoice-summary-row">
                <span>Subtotal</span>
                <span>{formatSalary(subtotal)}</span>
              </div>
              <div className="invoice-summary-row">
                <span>GST ({gstPercent}%)</span>
                <span>+ {formatSalary(gstAmount)}</span>
              </div>
              <div className="invoice-summary-row invoice-summary-total">
                <span>Grand Total</span>
                <span>{formatSalary(grandTotal)}</span>
              </div>
            </div>
          </div>

          <div className="staff-modal-footer">
            <button
              type="button"
              className="staff-modal-btn staff-modal-btn-cancel"
              onClick={handleClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="staff-modal-btn staff-modal-btn-submit"
            >
              {isEdit ? 'Update Invoice' : 'Create Invoice'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default InvoiceModal;
