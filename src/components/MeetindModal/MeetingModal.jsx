import React, { useState, useEffect } from 'react';
import './MeetingModal.css';

function MeetingModal({
    isOpen,
    selectedlead: lead,
    onSuccess,
    onClose,
}) {

    const intialData = {
        meetingHost: '',
        subject: '',
        scheduleAt: '',
        description: ''
    }

    const [formData, setFormdata] = useState(intialData);

    useEffect(() => {
        if (isOpen && lead) {
            setFormdata((prev) => ({
                ...prev,
                meetingHost: lead?.assignedTo || '',
            }));
        }
    }, [isOpen, lead]);

    function handleOnchange(e) {
        const { name, value } = e.target;
        setFormdata({
            ...formData,
            [name]: value,
        });
    }

    function handleClose() {
        onClose();
    }

    function handleSubmit(e) {
        e.preventDefault();

        const newdata = {
            id: Date.now(),
            leadId: lead?.id || '',
            leadName: lead?.name || '',
            status: 'Scheduled',
            ...formData,
            meetingHost: lead?.assignedTo || formData.meetingHost || 'Unassigned' ,
        }

        if (onSuccess) {
            console.log(newdata);
            onSuccess(newdata);
        }

        setFormdata(intialData);
        if (onClose) {
            onClose();
        }
    }

    if (!isOpen) return null;

    return (
        <div className="meeting-modal-backdrop" onClick={handleClose} role="dialog" aria-modal="true">
            <div className="meeting-modal-card" onClick={(e) => e.stopPropagation()}>
                {/* Modal Header */}
                <div className="meeting-modal-header">
                    <div>
                        <h2 className="meeting-modal-title">Schedule Meeting</h2>
                        {lead?.name && (
                            <p className="meeting-modal-subtitle">
                                Lead: <strong>{lead.name}</strong>
                            </p>
                        )}
                    </div>
                    <button
                        type="button"
                        className="meeting-modal-close"
                        onClick={handleClose}
                        aria-label="Close modal"
                    >
                        &times;
                    </button>
                </div>

                {/* Meeting Form */}
                <form className="meeting-modal-form" onSubmit={handleSubmit}>
                    <div className="meeting-modal-body">
                        {/* Meeting Host */}
                        <div className="meeting-modal-group">
                            <label className="meeting-modal-label">Meeting Host</label>
                            <input
                                type="text"
                                name="meetingHost"
                                className="meeting-modal-input"
                                placeholder="e.g. John Doe / Account Executive"
                                value={formData.meetingHost}
                                onChange={handleOnchange}
                            />
                        </div>

                        {/* Subject */}
                        <div className="meeting-modal-group">
                            <label className="meeting-modal-label">Subject</label>
                            <input
                                type="text"
                                name="subject"
                                className="meeting-modal-input"
                                placeholder="e.g. Product Demo & Discussion"
                                onChange={handleOnchange}
                                value={formData.subject}
                            />
                        </div>

                        {/* Schedule At with Date Picker */}
                        <div className="meeting-modal-group">
                            <label className="meeting-modal-label">Schedule At</label>
                            <input
                                type="datetime-local"
                                name="scheduleAt"
                                className="meeting-modal-input"
                                onChange={handleOnchange}
                                value={formData.scheduleAt}
                            />
                        </div>

                        {/* Description */}
                        <div className="meeting-modal-group">
                            <label className="meeting-modal-label">Description</label>
                            <textarea
                                name="description"
                                className="meeting-modal-textarea"
                                rows="4"
                                placeholder="Enter meeting agenda, discussion topics or notes..."
                                onChange={handleOnchange}
                                value={formData.description}
                            ></textarea>
                        </div>
                    </div>

                    {/* Modal Footer */}
                    <div className="meeting-modal-footer">
                        <button
                            type="button"
                            className="meeting-modal-btn meeting-modal-btn-cancel"
                            onClick={handleClose}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="meeting-modal-btn meeting-modal-btn-primary"
                        >
                            Schedule Meeting
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default MeetingModal;
