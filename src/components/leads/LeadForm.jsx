import { useState, useEffect } from 'react';
import { LEAD_STATUSES, LEAD_SOURCES } from '../../utils/constants';

const defaultForm = {
  companyName: '',
  contactPerson: '',
  email: '',
  phone: '',
  industry: 'Manufacturing',
  source: 'Other',
  status: 'New',
  value: 0,
  description: '',
  assignedTo: '',
  followUpDate: '',
};

const LeadForm = ({ initialData, employees, onSubmit, onCancel, loading }) => {
  const [form, setForm] = useState(defaultForm);

  useEffect(() => {
    if (initialData) {
      setForm({
        ...defaultForm,
        ...initialData,
        assignedTo: initialData.assignedTo?._id || initialData.assignedTo || '',
        followUpDate: initialData.followUpDate
          ? new Date(initialData.followUpDate).toISOString().split('T')[0]
          : '',
        value: initialData.value || 0,
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      value: Number(form.value),
      assignedTo: form.assignedTo || undefined,
      followUpDate: form.followUpDate || undefined,
    };
    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Company Name *</label>
          <input name="companyName" required className="input-field" value={form.companyName} onChange={handleChange} />
        </div>
        <div>
          <label className="label">Contact Person *</label>
          <input name="contactPerson" required className="input-field" value={form.contactPerson} onChange={handleChange} />
        </div>
        <div>
          <label className="label">Email *</label>
          <input name="email" type="email" required className="input-field" value={form.email} onChange={handleChange} />
        </div>
        <div>
          <label className="label">Phone</label>
          <input name="phone" className="input-field" value={form.phone} onChange={handleChange} />
        </div>
        <div>
          <label className="label">Industry</label>
          <input name="industry" className="input-field" value={form.industry} onChange={handleChange} />
        </div>
        <div>
          <label className="label">Source</label>
          <select name="source" className="input-field" value={form.source} onChange={handleChange}>
            {LEAD_SOURCES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Status</label>
          <select name="status" className="input-field" value={form.status} onChange={handleChange}>
            {LEAD_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Deal Value (₹)</label>
          <input name="value" type="number" min="0" className="input-field" value={form.value} onChange={handleChange} />
        </div>
        <div>
          <label className="label">Assign To</label>
          <select name="assignedTo" className="input-field" value={form.assignedTo} onChange={handleChange}>
            <option value="">Unassigned</option>
            {employees?.map((emp) => (
              <option key={emp._id} value={emp._id}>{emp.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Follow-up Date</label>
          <input name="followUpDate" type="date" className="input-field" value={form.followUpDate} onChange={handleChange} />
        </div>
      </div>
      <div>
        <label className="label">Description</label>
        <textarea name="description" rows={3} className="input-field" value={form.description} onChange={handleChange} />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Saving...' : initialData ? 'Update Lead' : 'Create Lead'}
        </button>
      </div>
    </form>
  );
};

export default LeadForm;
