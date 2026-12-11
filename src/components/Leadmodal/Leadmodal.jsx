import { useState, useEffect, useMemo } from 'react';
import { buildAssigneeSections } from '../../utils/helpers';
import './Leadmodal.css';

function Leadmodal({
  isFormOpen,
  isAddOpen,
  isEditOpen,
  selectedLead,
  onClose,
  onLeadSuccessAdd,
  onLeadSuccess,
  onLeadSuccessEdit,
  staff = [],
}) {
  const assigneeSections = useMemo(() => buildAssigneeSections(staff), [staff]);
  const initialLeadState = {
    name: '',
    email: '',
    phone: '',
    dob: '',
    gender: '',
    address: '',
    pincode: '',
    city: '',
    state: '',
    country: '',
    description: '',
    dealValue: '',
    pipelineStage: 'New Lead',
    leadStage: 'New Lead',
    status: 'Active',
    assignedTo: 'Unassigned',
    serviceInterestedIn: '',
    acquisitionSource: '',
  };

  const [formData, setFormData] = useState(initialLeadState);

  // Sync form data with selectedLead when editing, or reset when adding
  useEffect(() => {
    if (isEditOpen && selectedLead) {
      const stage = selectedLead.leadStage || selectedLead.pipelineStage || 'New Lead';
      setFormData({
        name: selectedLead.name || '',
        email: selectedLead.email || '',
        phone: selectedLead.phone || '',
        dob: selectedLead.dob || '',
        gender: selectedLead.gender || '',
        address: selectedLead.address || '',
        pincode: selectedLead.pincode || '',
        city: selectedLead.city || '',
        state: selectedLead.state || '',
        country: selectedLead.country || '',
        description: selectedLead.description || '',
        dealValue:
          selectedLead.dealValue !== undefined && selectedLead.dealValue !== null
            ? selectedLead.dealValue
            : '',
        pipelineStage: stage,
        leadStage: stage,
        status: selectedLead.status || 'Active',
        assignedTo: selectedLead.assignedTo || 'Unassigned',
        serviceInterestedIn: selectedLead.serviceInterestedIn || selectedLead.service || '',
        acquisitionSource: selectedLead.acquisitionSource || '',
      });
    } else {
      setFormData(initialLeadState);
    }
  }, [isEditOpen, isAddOpen, selectedLead, isFormOpen]);

  if (!isFormOpen) {
    return null;
  }

  // Updates form state whenever any input, select, or textarea changes
  function handleChange(e) {
    const { name, value } = e.target;
    if (name === 'pipelineStage' || name === 'leadStage') {
      setFormData((prevData) => ({
        ...prevData,
        pipelineStage: value,
        leadStage: value,
      }));
    } else {
      setFormData((prevData) => ({
        ...prevData,
        [name]: value,
      }));
    }
  }

  function handleCancel() {
    setFormData(initialLeadState);
    if (onClose) {
      onClose();
    }
  }

  // Handles form submission for adding a lead
  function handleSubmit(e) {
    e.preventDefault();

    // Check required fields (Name and Email must not be empty)
    if (!formData.name.trim() || !formData.email.trim()) {
      return;
    }

    const payload = {
      ...formData,
      leadStage: formData.leadStage || formData.pipelineStage || 'New Lead',
      pipelineStage: formData.leadStage || formData.pipelineStage || 'New Lead',
      status: formData.status || 'Active',
      assignedTo: formData.assignedTo || 'Unassigned',
      serviceInterestedIn: formData.serviceInterestedIn || '',
    };

    // Send new lead data to parent component
    const saveCallback = onLeadSuccessAdd || onLeadSuccess;
    if (saveCallback) {
      saveCallback(payload);
    }

    // Reset form fields back to empty and close the modal
    setFormData(initialLeadState);

    if (onClose) {
      onClose();
    }
  }

  // Handles form submission for editing a lead
  function handleEdit(e) {
    e.preventDefault();

    // Check required fields (Name and Email must not be empty)
    if (!formData.name.trim() || !formData.email.trim()) {
      return;
    }

    // Send updated lead data to parent component
    const updatedData = {
      ...(selectedLead || {}),
      ...formData,
      leadStage: formData.leadStage || formData.pipelineStage || 'New Lead',
      pipelineStage: formData.leadStage || formData.pipelineStage || 'New Lead',
      status: formData.status || 'Active',
      assignedTo: formData.assignedTo || 'Unassigned',
      serviceInterestedIn: formData.serviceInterestedIn || '',
    };

    if (onLeadSuccessEdit) {
      onLeadSuccessEdit(updatedData);
    }

    // Reset form fields back to empty and close the modal
    setFormData(initialLeadState);

    if (onClose) {
      onClose();
    }
  }

  return (
    // Backdrop dark overlay (clicking outside closes the modal)
    <div className="modal-backdrop" onClick={handleCancel}>
      {/* Modal Dialog Card (stopPropagation prevents closing when clicking inside card) */}
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="modal-header">
          <div>
            <h2>{isAddOpen ? "Add New Lead" : "Edit Lead"}</h2>
            <p className="modal-subtitle">
              {isAddOpen
                ? "Enter contact information, address, lead stage, status, assignment, and service requirements"
                : "Update lead stage, status, service interested in, and assignment details"}
            </p>
          </div>
          {/* Close 'X' Button */}
          <button
            type="button"
            className="modal-close-icon"
            onClick={handleCancel}
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>

        {/* Lead Form */}
        <form onSubmit={isAddOpen ? handleSubmit : handleEdit} className="lead-modal-form">
          <div className="modal-scroll-area">
            {/* =========================================
                SECTION 1: PERSONAL DETAILS
            ========================================= */}
            <div className="form-section">
              <div className="section-header">
                <span className="section-badge">1</span>
                <h3 className="section-title">
                  {isAddOpen ? "Personal & Contact Details" : "Edit Personal Details"}
                </h3>
              </div>

              <div className="form-grid">
                {/* Full Name (Required) */}
                <div className="input-group">
                  <label htmlFor="modal-lead-name">
                    Full Name <span className="required-star">*</span>
                  </label>
                  <input
                    id="modal-lead-name"
                    name="name"
                    type="text"
                    placeholder="e.g. Sarah Connor"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    autoFocus
                  />
                </div>

                {/* Email Address (Required) */}
                <div className="input-group">
                  <label htmlFor="modal-lead-email">
                    Email Address <span className="required-star">*</span>
                  </label>
                  <input
                    id="modal-lead-email"
                    name="email"
                    type="email"
                    placeholder="e.g. sarah@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* Phone Number */}
                <div className="input-group">
                  <label htmlFor="modal-lead-phone">Phone Number</label>
                  <input
                    id="modal-lead-phone"
                    name="phone"
                    type="tel"
                    placeholder="e.g. +1 (555) 349-8201"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>

                {/* Date of Birth */}
                <div className="input-group">
                  <label htmlFor="modal-lead-dob">Date of Birth (DOB)</label>
                  <input
                    id="modal-lead-dob"
                    name="dob"
                    type="date"
                    value={formData.dob}
                    onChange={handleChange}
                  />
                </div>

                {/* Gender Dropdown */}
                <div className="input-group full-width">
                  <label htmlFor="modal-lead-gender">Gender</label>
                  <select
                    id="modal-lead-gender"
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>

                {/* Description / Notes */}
                <div className="input-group full-width">
                  <label htmlFor="modal-lead-description">Fabric Specifications & Order Notes</label>
                  <textarea
                    id="modal-lead-description"
                    name="description"
                    rows="3"
                    placeholder="Enter fabric specifications (GSM, weave, yarn count, meters/rolls quantity, dye lot, delivery timeline)..."
                    value={formData.description}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {/* =========================================
                SECTION 2: ADDRESS
            ========================================= */}
            <div className="form-section">
              <div className="section-header">
                <span className="section-badge">2</span>
                <h3 className="section-title">
                  {isAddOpen ? "Address & Location" : "Edit Address"}
                </h3>
              </div>

              <div className="form-grid">
                {/* Street Address */}
                <div className="input-group full-width">
                  <label htmlFor="modal-lead-address">Street Address</label>
                  <textarea
                    id="modal-lead-address"
                    name="address"
                    rows="2"
                    placeholder="Street, suite, floor, building number"
                    value={formData.address}
                    onChange={handleChange}
                  />
                </div>

                {/* Pin Code No */}
                <div className="input-group">
                  <label htmlFor="modal-lead-pincode">Postal / PIN Code</label>
                  <input
                    id="modal-lead-pincode"
                    name="pincode"
                    type="text"
                    placeholder="e.g. 94107"
                    value={formData.pincode}
                    onChange={handleChange}
                  />
                </div>

                {/* City */}
                <div className="input-group">
                  <label htmlFor="modal-lead-city">City</label>
                  <input
                    id="modal-lead-city"
                    name="city"
                    type="text"
                    placeholder="e.g. San Francisco"
                    value={formData.city}
                    onChange={handleChange}
                  />
                </div>

                {/* State */}
                <div className="input-group">
                  <label htmlFor="modal-lead-state">State / Province</label>
                  <input
                    id="modal-lead-state"
                    name="state"
                    type="text"
                    placeholder="e.g. California"
                    value={formData.state}
                    onChange={handleChange}
                  />
                </div>

                {/* Country */}
                <div className="input-group">
                  <label htmlFor="modal-lead-country">Country</label>
                  <input
                    id="modal-lead-country"
                    name="country"
                    type="text"
                    placeholder="e.g. United States"
                    value={formData.country}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {/* =========================================
                SECTION 3: PIPELINE, STATUS, ASSIGNMENT & SERVICE
                (Distinct separate rows for Lead Stage & Status)
            ========================================= */}
            <div className="form-section">
              <div className="section-header">
                <span className="section-badge">3</span>
                <h3 className="section-title">
                  {isAddOpen ? "Stage, Status, Assignment & Service" : "Edit Stage, Status & Service"}
                </h3>
              </div>

              <div className="form-grid">
                {/* Separate Row 1: Lead Stage */}
                <div className="input-group full-width">
                  <label htmlFor="modal-lead-stage">
                    Lead Stage <span className="required-star">*</span>
                  </label>
                  <select
                    id="modal-lead-stage"
                    name="leadStage"
                    value={formData.leadStage || formData.pipelineStage}
                    onChange={handleChange}
                  >
                    <option value="New Lead">New Lead</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Qualified">Qualified</option>
                    <option value="Proposal Sent">Proposal Sent</option>
                    <option value="Negotiation">Negotiation</option>
                    <option value="Closed Won">Closed Won</option>
                    <option value="Lost">Lost</option>
                  </select>
                </div>

                {/* Separate Row 2: Lead Status */}
                <div className="input-group full-width">
                  <label htmlFor="modal-lead-status">
                    Lead Status <span className="required-star">*</span>
                  </label>
                  <select
                    id="modal-lead-status"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="Active">Active</option>
                    <option value="Pending">Pending</option>
                    <option value="On Hold">On Hold</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Converted">Converted</option>
                    <option value="Lost">Lost</option>
                  </select>
                </div>

                {/* Separate Row 3: Service / Fabric Interested In */}
                <div className="input-group full-width">
                  <label htmlFor="modal-lead-service">
                    Service / Fabric Interested In
                  </label>
                  <input
                    id="modal-lead-service"
                    name="serviceInterestedIn"
                    list="fabric-services-options-list"
                    type="text"
                    placeholder="e.g. 100% Pure Cotton Bulk Wholesale, Digital Textile Printing, Custom Dyeing..."
                    value={formData.serviceInterestedIn}
                    onChange={handleChange}
                  />
                  <datalist id="fabric-services-options-list">
                    {/* Natural & Pure Fabrics */}
                    <option value="100% Pure Cotton Fabric (Bulk Wholesale)" />
                    <option value="Cotton Cambric, Poplin & Voile" />
                    <option value="Rayon & Viscose Fabric (Liva Certified)" />
                    <option value="Pure Silk, Satin & Georgette Fabrics" />
                    <option value="Pure Linen & Linen-Cotton Blends" />
                    <option value="Denim & Chambray (Rigid & Stretch Mill Rolls)" />
                    
                    {/* Synthetic & Specialized Blends */}
                    <option value="Polyester, Chiffon & Crepe Fabrics" />
                    <option value="Knitted Fabrics (Single Jersey, Interlock, Fleece)" />
                    <option value="Suiting & Shirting Mill Fabrics" />
                    <option value="Home Textile, Curtain & Upholstery Fabrics" />

                    {/* Textile Processing, Printing & Dyeing */}
                    <option value="Custom Fabric Dyeing (Yarn & Piece Dyeing)" />
                    <option value="Digital Textile & Sublimation Printing" />
                    <option value="Rotary Screen & Mill Roll Printing" />
                    <option value="Fabric Bleaching, Mercerization & Pre-Treatment" />
                    <option value="Custom Fabric Weaving (Jacquard / Dobby)" />

                    {/* Raw Loom-State & Technical Finishes */}
                    <option value="Greige / Grey Fabric Wholesale (Loom State)" />
                    <option value="Custom GSM, Yarn Count & Width Development" />
                    <option value="Functional Coating (Waterproof / Flame Retardant)" />
                    <option value="GOTS Certified Organic Cotton & Eco-Fabrics" />
                    <option value="Fabric Swatch & Sample Yardage Development" />
                    <option value="Export Bulk Packaging & Container Shipping" />
                  </datalist>
                </div>

                {/* Row 4: Assign To (Admins, Team Leader, Sales Manager, Sales Executive) */}
                <div className="input-group">
                  <label htmlFor="modal-lead-assigned">
                    Assign To
                  </label>
                  <select
                    id="modal-lead-assigned"
                    name="assignedTo"
                    className="modal-assign-select"
                    value={formData.assignedTo || 'Unassigned'}
                    onChange={handleChange}
                  >
                    <option value="Unassigned">-- Select Assignee (Unassigned) --</option>
                    {assigneeSections.map((sec) => (
                      <optgroup key={sec.category} label={`${sec.icon} ${sec.category}`}>
                        {sec.members.map((member) => (
                          <option key={member} value={member}>
                            {member}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                    {formData.assignedTo &&
                      formData.assignedTo !== 'Unassigned' &&
                      !assigneeSections.some((sec) => sec.members.includes(formData.assignedTo)) && (
                        <optgroup label="📌 Custom / Current Assignment">
                          <option value={formData.assignedTo}>
                            {formData.assignedTo}
                          </option>
                        </optgroup>
                      )}
                  </select>
                </div>

                {/* Row 4: Estimated Deal Value ($) */}
                <div className="input-group">
                  <label htmlFor="modal-lead-deal-value">Estimated Deal Value ($)</label>
                  <input
                    id="modal-lead-deal-value"
                    name="dealValue"
                    type="number"
                    min="0"
                    step="any"
                    placeholder="e.g. 25000"
                    value={formData.dealValue}
                    onChange={handleChange}
                  />
                </div>

                {/* Row 5: Acquisition Source */}
                <div className="input-group full-width">
                  <label htmlFor="modal-lead-source">Acquisition Source</label>
                  <select
                    id="modal-lead-source"
                    name="acquisitionSource"
                    value={formData.acquisitionSource}
                    onChange={handleChange}
                  >
                    <option value="">Select Acquisition Source</option>
                    <option value="Website">Website</option>
                    <option value="Organic Search">Organic Search</option>
                    <option value="Social Media">Social Media</option>
                    <option value="Referral">Referral</option>
                    <option value="Email Campaign">Email Campaign</option>
                    <option value="Paid Ads">Paid Ads</option>
                    <option value="Cold Outreach">Cold Outreach</option>
                    <option value="Event">Event</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="button-group">
            <button
              type="button"
              className="staff-modal-btn staff-modal-btn-cancel"
              onClick={handleCancel}
            >
              Cancel
            </button>
            <button type="submit" className="staff-modal-btn staff-modal-btn-submit">
              {isAddOpen ? "Add Lead" : "Update Lead"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Leadmodal;
