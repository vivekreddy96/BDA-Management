import { useState, useEffect } from 'react';

const defaultForm = {
  name: '',
  email: '',
  phone: '',
  department: 'Business Development',
  position: 'BDA Executive',
  status: 'active',
};

const EmployeeForm = ({ initialData, onSubmit, onCancel, loading }) => {
  const [form, setForm] = useState(defaultForm);

  useEffect(() => {
    if (initialData) setForm({ ...defaultForm, ...initialData });
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Full Name *</label>
          <input name="name" required className="input-field" value={form.name} onChange={handleChange} />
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
          <label className="label">Department</label>
          <input name="department" className="input-field" value={form.department} onChange={handleChange} />
        </div>
        <div>
          <label className="label">Position</label>
          <input name="position" className="input-field" value={form.position} onChange={handleChange} />
        </div>
        <div>
          <label className="label">Status</label>
          <select name="status" className="input-field" value={form.status} onChange={handleChange}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Saving...' : initialData ? 'Update Employee' : 'Add Employee'}
        </button>
      </div>
    </form>
  );
};

export default EmployeeForm;
