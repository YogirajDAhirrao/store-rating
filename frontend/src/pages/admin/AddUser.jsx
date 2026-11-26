import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { post } from '../../api';

export default function AddUser() {
  const [form, setForm] = useState({ name: '', email: '', password: '', address: '', role: 'user' });
  const [msg, setMsg] = useState({ text: '', type: '' });
  const navigate = useNavigate();

  function update(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function validate() {
    if (form.name.length < 20) return 'Name must be at least 20 characters';
    if (form.name.length > 60) return 'Name must not exceed 60 characters';
    if (form.address.length > 400) return 'Address must not exceed 400 characters';
    if (!/^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,16}$/.test(form.password)) {
      return 'Password: 8-16 chars, uppercase + special character';
    }
    return null;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMsg({ text: '', type: '' });
    const err = validate();
    if (err) { setMsg({ text: err, type: 'error' }); return; }

    try {
      await post('/admin/users', form);
      setMsg({ text: 'User created successfully', type: 'success' });
      setForm({ name: '', email: '', password: '', address: '', role: 'user' });
    } catch (err) {
      setMsg({ text: err.message, type: 'error' });
    }
  }

  return (
    <div className="container">
      <h1>Add User</h1>
      <div className="card" style={{ maxWidth: 500 }}>
        {msg.text && (
          <div className={msg.type === 'error' ? 'error-msg' : 'success-msg'}>{msg.text}</div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name <span className="hint">(20–60 characters)</span></label>
            <input name="name" value={form.name} onChange={update} required />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" name="email" value={form.email} onChange={update} required />
          </div>
          <div className="form-group">
            <label>Password <span className="hint">(8–16 chars, uppercase + special)</span></label>
            <input type="password" name="password" value={form.password} onChange={update} required />
          </div>
          <div className="form-group">
            <label>Address</label>
            <textarea name="address" value={form.address} onChange={update} rows={3} required />
          </div>
          <div className="form-group">
            <label>Role</label>
            <select name="role" value={form.role} onChange={update}>
              <option value="user">Normal User</option>
              <option value="admin">Admin</option>
              <option value="store_owner">Store Owner</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="submit" className="btn btn-primary">Create User</button>
            <button type="button" className="btn" onClick={() => navigate('/admin/users')}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
