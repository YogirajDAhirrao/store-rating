import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { post } from '../../api';

export default function AddStore() {
  const [form, setForm] = useState({ name: '', email: '', address: '' });
  const [msg, setMsg] = useState({ text: '', type: '' });
  const navigate = useNavigate();

  function update(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function validate() {
    if (form.name.length < 20) return 'Name must be at least 20 characters';
    if (form.name.length > 60) return 'Name must not exceed 60 characters';
    if (form.address.length > 400) return 'Address must not exceed 400 characters';
    return null;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMsg({ text: '', type: '' });
    const err = validate();
    if (err) { setMsg({ text: err, type: 'error' }); return; }

    try {
      await post('/admin/stores', form);
      setMsg({ text: 'Store created successfully', type: 'success' });
      setForm({ name: '', email: '', address: '' });
    } catch (err) {
      setMsg({ text: err.message, type: 'error' });
    }
  }

  return (
    <div className="container">
      <h1>Add Store</h1>
      <div className="card" style={{ maxWidth: 500 }}>
        {msg.text && (
          <div className={msg.type === 'error' ? 'error-msg' : 'success-msg'}>{msg.text}</div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Store Name <span className="hint">(20–60 characters)</span></label>
            <input name="name" value={form.name} onChange={update} required />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" name="email" value={form.email} onChange={update} required />
          </div>
          <div className="form-group">
            <label>Address</label>
            <textarea name="address" value={form.address} onChange={update} rows={3} required />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="submit" className="btn btn-primary">Create Store</button>
            <button type="button" className="btn" onClick={() => navigate('/admin/stores')}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
