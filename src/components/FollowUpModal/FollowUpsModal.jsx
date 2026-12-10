import { useEffect, useState } from "react";
import "./FollowUpsModal.css";

// Default blank form values
const DEFAULT_FORM = {
  title: "",
  type: "Call",
  status: "Not Started",
  dueDate: "",
  dueTime: "",
  notes: "",
  leadId: "",
  assignTo: "Unassigned",
};

/**
 * FollowUpModal Component
 * Used to Add or Edit a Follow-Up.
 * - When editingId is passed: acts as "Edit Follow Up"
 * - When no editingId: acts as "Add Follow Up"
 */
function FollowUpModal({
  isFormOpen,
  isAddOpen = false,
  isEditOpen = false,
  editingId = null,
  defaultLeadId = "",
  leads = [],
  followUps = [],
  onClose,
  onSubmit,
  onEdit,
}) {
  const [formData, setFormData] = useState(DEFAULT_FORM);
  const targetLeadId = formData.leadId || defaultLeadId;
  const currentLead = leads.find((l) => l.id == targetLeadId);

  // Check if we are in Edit mode
  const isEditing = Boolean(isEditOpen && editingId);

  // Pre-fill form when editing, or reset form when adding
  useEffect(() => {
    if (isEditing) {
      const followUpToEdit = followUps.find((item) => item.id == editingId);
      if (followUpToEdit) {
        setFormData({
          ...DEFAULT_FORM,
          ...followUpToEdit,
          title: followUpToEdit.title || followUpToEdit.followUp || "",
        });
      }
    } else {
      setFormData({
        ...DEFAULT_FORM,
        leadId: defaultLeadId || "",
        assignTo: currentLead?.assignedTo || "Unassigned",
      });
    }
  }, [isEditing, editingId, followUps, defaultLeadId, leads]);

  // If modal is not open, don't render anything
  if (!isFormOpen) return null;

  // Find lead information to show in the header
  const leadName = currentLead?.name || formData.leadName || "";

  // Handle input changes
  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  // Handle form submission
  function handleSubmit(e) {
    e.preventDefault();

    const finalTitle = formData.title || formData.followUp || "";
    const payload = {
      ...formData,
      id: isEditing ? formData.id : Date.now().toString(),
      title: finalTitle,
      followUp: finalTitle,
      leadId: formData.leadId || defaultLeadId || currentLead?.id || "",
      leadName: currentLead?.name || formData.leadName || "",
      assignTo: formData.assignTo || currentLead?.assignedTo || "Unassigned",
    };

    if (isEditing && onEdit) {
      onEdit(payload);
    } else if (onSubmit) {
      onSubmit(payload);
    }

    if (onClose) onClose();
  }

  return (
    <div className="followup-modal" onClick={onClose} role="dialog" aria-modal="true">
      <div className="followup-modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="followup-modal-header">
          <div>
            <h2 className="followup-modal-title">
              {isEditing ? "Edit Follow Up" : "Add Follow Up"}
            </h2>
            {leadName && (
              <p className="followup-modal-subtitle">
                Lead: <strong>{leadName}</strong>
              </p>
            )}
          </div>
          <button
            type="button"
            className="followup-modal-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>

        {/* Modal Form */}
        <form className="followup-modal-form" onSubmit={handleSubmit}>
          <div className="followup-modal-body">
            {/* Title */}
            <div className="followup-modal-form-group">
              <label className="followup-modal-form-label">Follow Up Title *</label>
              <input
                type="text"
                name="title"
                className="followup-modal-form-input"
                placeholder="e.g. Product Demo Review"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            {/* Type & Status */}
            <div className="followup-modal-form-grid">
              <div className="followup-modal-form-group">
                <label className="followup-modal-form-label">Type</label>
                <select
                  name="type"
                  className="followup-modal-form-input"
                  value={formData.type}
                  onChange={handleChange}
                >
                  <option value="Call">📞 Call</option>
                  <option value="Meeting">🤝 Meeting</option>
                  <option value="Demo">🖥️ Demo</option>
                  <option value="Email">✉️ Email</option>
                  <option value="Message">💬 Message</option>
                  <option value="Reminder">⏰ Reminder</option>
                  <option value="Other">📌 Other</option>
                </select>
              </div>

              <div className="followup-modal-form-group">
                <label className="followup-modal-form-label">Status</label>
                <select
                  name="status"
                  className="followup-modal-form-input"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="Not Started">Not Started</option>
                  <option value="Pending">Pending</option>
                  <option value="Complete">Complete</option>
                </select>
              </div>
            </div>

            {/* Due Date & Due Time */}
            <div className="followup-modal-form-grid">
              <div className="followup-modal-form-group">
                <label className="followup-modal-form-label">Due Date *</label>
                <input
                  type="date"
                  name="dueDate"
                  className="followup-modal-form-input"
                  value={formData.dueDate}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="followup-modal-form-group">
                <label className="followup-modal-form-label">Due Time</label>
                <input
                  type="text"
                  name="dueTime"
                  className="followup-modal-form-input"
                  placeholder="e.g. 10:30 AM"
                  value={formData.dueTime}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* Notes */}
            <div className="followup-modal-form-group full-width">
              <label className="followup-modal-form-label">Notes / Agenda</label>
              <textarea
                name="notes"
                className="followup-modal-form-input"
                placeholder="Add discussion points or agenda..."
                value={formData.notes}
                onChange={handleChange}
                rows={3}
              />
            </div>
          </div>

          {/* Modal Footer */}
          <div className="followup-modal-footer">
            <button
              type="button"
              className="followup-modal-btn followup-modal-btn-cancel"
              onClick={onClose}
            >
              Cancel
            </button>
            <button type="submit" className="followup-modal-btn followup-modal-btn-submit">
              {isEditing ? "Update Follow Up" : "Create Follow Up"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default FollowUpModal;
