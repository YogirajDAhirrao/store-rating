import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { post } from '../api';

export default function Signup() {
  const [form, setForm] = useState({ name: '', email: '', password: '', address: '' });
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  function update(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function validate() {
    if (form.name.length < 20) return 'Name must be at least 20 characters';
    if (form.name.length > 60) return 'Name must not exceed 60 characters';
    if (form.address.length > 400) return 'Address must not exceed 400 characters';
    if (!/^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,16}$/.test(form.password)) {
      return 'Password: 8-16 chars, at least one uppercase and one special character';
    }
    return null;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const err = validate();
    if (err) { setError(err); return; }
    try {
      const data = await post('/auth/signup', form);
      login(data.user, data.token);
      navigate('/stores');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="auth-wrapper">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h2>Sign Up</h2>
        {error && <div className="error-msg">{error}</div>}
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
        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
          Sign Up
        </button>
        <p style={{ textAlign: 'center', marginTop: 16, fontSize: 14 }}>
          Already registered? <Link to="/login" className="link">Login</Link>
        </p>
      </form>
    </div>
  );
}
