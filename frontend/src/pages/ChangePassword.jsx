import { useState } from 'react';
import { put } from '../api';

export default function ChangePassword() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [msg, setMsg] = useState({ text: '', type: '' });

  async function handleSubmit(e) {
    e.preventDefault();
    setMsg({ text: '', type: '' });

    if (!/^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,16}$/.test(newPassword)) {
      setMsg({ text: 'New password: 8-16 chars, uppercase + special character', type: 'error' });
      return;
    }

    try {
      await put('/auth/password', { currentPassword, newPassword });
      setMsg({ text: 'Password updated successfully', type: 'success' });
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setMsg({ text: err.message, type: 'error' });
    }
  }

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: 450 }}>
        <h2>Change Password</h2>
        {msg.text && (
          <div className={msg.type === 'error' ? 'error-msg' : 'success-msg'}>{msg.text}</div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Current Password</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary">Update Password</button>
        </form>
      </div>
    </div>
  );
}
