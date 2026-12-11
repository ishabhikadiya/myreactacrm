import { useEffect, useState } from 'react';
import './StaffModal.css';

const INITIAL_FORM = {
  staffId: '',
  staffName: '',
  mobileNumber: '',
  email: '',
  staffCategory: '',
  designation: '',
  joiningDate: '',
  salaryType: 'Monthly',
  salaryAmount: '',
  address: '',
  status: 'Active',
};

const LEGACY_CATEGORY_MAP = {
  Workers: 'Worker',
  'Sales Management': 'Sales Manager',
};

function normalizeStaffCategory(category) {
  return LEGACY_CATEGORY_MAP[category] || category || 'Worker';
}

function StaffModal({
  isOpen,
  isAddOpen,
  isEditOpen,
  selectedStaff,
  defaultCategory = 'Worker',
  modalTitle,
  onClose,
  onStaffAdd,
  onStaffEdit,
  postUsers,
}) {

  const normalizedDefaultCategory = normalizeStaffCategory(defaultCategory);

  const [formData, setFormData] = useState({
    ...INITIAL_FORM,
    staffCategory: normalizedDefaultCategory,
  });

  useEffect(() => {
    if (selectedStaff && isEditOpen) {
      setFormData({
        staffId: selectedStaff.staffId || '',
        staffName: selectedStaff.staffName || '',
        mobileNumber: selectedStaff.mobileNumber || '',
        email: selectedStaff.email || '',
        staffCategory: normalizeStaffCategory(selectedStaff.staffCategory),
        designation: selectedStaff.designation || '',
        joiningDate: selectedStaff.joiningDate || '',
        salaryType: selectedStaff.salaryType || 'Monthly',
        salaryAmount: selectedStaff.salaryAmount ?? '',
        address: selectedStaff.address || '',
        status: selectedStaff.status || 'Active',
      });
    } else if (isAddOpen) {
      setFormData({
        ...INITIAL_FORM,
        staffCategory: normalizedDefaultCategory,
      });
    }
  }, [selectedStaff, isEditOpen, isAddOpen, isOpen, normalizedDefaultCategory]);

  if (!isOpen) return null;

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();

    const newStaff = {
      id: `staff-${Date.now()}`,
      ...formData,
      salaryAmount: formData.salaryAmount ? Number(formData.salaryAmount) : '',
    };

    const defaultPassword = '12345678';
    const id = `${formData.staffId}-${formData.staffName}`;

    //newly adding staff record also converting to user
    const becomeUser = {
      id: Date.now().toString(),
      userid: id,
      email: formData.email.trim(),
      password: defaultPassword,
      role: formData.staffCategory,
    }

    if (onStaffAdd) {
      onStaffAdd(newStaff);
      if (postUsers) {
        postUsers(becomeUser);
      }
    }

    setFormData({ ...INITIAL_FORM, staffCategory: normalizedDefaultCategory });
    if (onClose) {
      onClose();
    }
  }

  function handleEditSubmit(e) {
    e.preventDefault();
    const updatedStaff = {
      ...selectedStaff,
      ...formData,
      salaryAmount: formData.salaryAmount !== '' ? Number(formData.salaryAmount) : '',
    };
    if (onStaffEdit) {
      onStaffEdit(updatedStaff);
    }
    setFormData({ ...INITIAL_FORM, staffCategory: normalizedDefaultCategory });
    if (onClose) {
      onClose();
    }
  }

  function handleClose() {
    setFormData({ ...INITIAL_FORM, staffCategory: normalizedDefaultCategory });
    if (onClose) {
      onClose();
    }
  }

  //console.log(selectedStaff);

  return (
    <div className="staff-modal-backdrop" onClick={handleClose} role="dialog" aria-modal="true">
      <div className="staff-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="staff-modal-header">
          <div>
            <h2 className="staff-modal-title">{isAddOpen ? (`Add new ${modalTitle}`) : "Edit Staff"}</h2>
            <p className="staff-modal-subtitle">{isAddOpen ? "Enter details to register a new staff member" : "Enter details to edit staff member"}</p>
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

        <form className="staff-modal-form" onSubmit={isAddOpen ? handleSubmit : handleEditSubmit}>
          <div className="staff-modal-body">
            <div className="staff-modal-grid">
              <div className="staff-modal-group">
                <label className="staff-modal-label">Staff ID *</label>
                <input
                  type="text"
                  name="staffId"
                  className="staff-modal-input"
                  placeholder="e.g. STF-002"
                  value={formData.staffId}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="staff-modal-group">
                <label className="staff-modal-label">Staff Name *</label>
                <input
                  type="text"
                  name="staffName"
                  className="staff-modal-input"
                  placeholder="e.g. Ramesh Kumar"
                  value={formData.staffName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="staff-modal-group">
                <label className="staff-modal-label">Mobile Number *</label>
                <input
                  type="tel"
                  name="mobileNumber"
                  className="staff-modal-input"
                  placeholder="e.g. +91 98765 43210"
                  value={formData.mobileNumber}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="staff-modal-group">
                <label className="staff-modal-label">Email</label>
                <input
                  type="email"
                  name="email"
                  className="staff-modal-input"
                  placeholder="e.g. ramesh@example.com"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              <div className="staff-modal-group">
                <label className="staff-modal-label">Staff Category</label>
                <select
                  name="staffCategory"
                  className="staff-modal-input"
                  value={formData.staffCategory}
                  onChange={handleChange}
                >
                  <option value="Sales Executive">Sales Executive</option>
                  <option value="Sales Manager">Sales Manager</option>
                  <option value="Worker">Worker</option>
                  <option value="Factory Supervisor">Factory Supervisor</option>
                </select>
              </div>

              <div className="staff-modal-group">
                <label className="staff-modal-label">Designation</label>
                <input
                  type="text"
                  name="designation"
                  className="staff-modal-input"
                  placeholder="e.g. Machine Operator"
                  value={formData.designation}
                  onChange={handleChange}
                />
              </div>

              <div className="staff-modal-group">
                <label className="staff-modal-label">Joining Date</label>
                <input
                  type="date"
                  name="joiningDate"
                  className="staff-modal-input"
                  value={formData.joiningDate}
                  onChange={handleChange}
                />
              </div>

              <div className="staff-modal-group">
                <label className="staff-modal-label">Salary Type</label>
                <select
                  name="salaryType"
                  className="staff-modal-input"
                  value={formData.salaryType}
                  onChange={handleChange}
                >
                  <option value="Monthly">Monthly</option>
                  <option value="Weekly">Weekly</option>
                  <option value="Daily">Daily</option>
                  <option value="Hourly">Hourly</option>
                </select>
              </div>

              <div className="staff-modal-group">
                <label className="staff-modal-label">Salary Amount</label>
                <input
                  type="number"
                  name="salaryAmount"
                  className="staff-modal-input"
                  placeholder="e.g. 25000"
                  value={formData.salaryAmount}
                  onChange={handleChange}
                />
              </div>

              <div className="staff-modal-group">
                <label className="staff-modal-label">Status</label>
                <select
                  name="status"
                  className="staff-modal-input"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="On Leave">On Leave</option>
                </select>
              </div>

              <div className="staff-modal-group full-width">
                <label className="staff-modal-label">Address</label>
                <textarea
                  name="address"
                  className="staff-modal-textarea"
                  placeholder="Enter full address..."
                  value={formData.address}
                  onChange={handleChange}
                  rows={2}
                />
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
            <button type="submit" className="staff-modal-btn staff-modal-btn-submit">
              {isAddOpen ? "Save Staff" : "Update Staff"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default StaffModal;
