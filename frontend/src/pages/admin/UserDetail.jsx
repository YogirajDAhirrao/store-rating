import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { get } from '../../api';

export default function UserDetail() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    get(`/admin/users/${id}`)
      .then(setUser)
      .catch((err) => setError(err.message));
  }, [id]);

  if (error) {
    return (
      <div className="container">
        <div className="card">
          <div className="error-msg">{error}</div>
          <button className="btn btn-primary" onClick={() => navigate('/admin/users')}>Back</button>
        </div>
      </div>
    );
  }

  if (!user) return <div className="container">Loading...</div>;

  return (
    <div className="container">
      <button className="btn btn-primary" onClick={() => navigate('/admin/users')} style={{ marginBottom: 16 }}>
        ← Back to Users
      </button>
      <div className="card">
        <h2>User Details</h2>
        <div className="detail-row">
          <strong>Name</strong>
          <span>{user.name}</span>
        </div>
        <div className="detail-row">
          <strong>Email</strong>
          <span>{user.email}</span>
        </div>
        <div className="detail-row">
          <strong>Address</strong>
          <span>{user.address}</span>
        </div>
        <div className="detail-row">
          <strong>Role</strong>
          <span>{user.role}</span>
        </div>
        {user.role === 'store_owner' && (
          <div className="detail-row">
            <strong>Rating</strong>
            <span>{user.rating !== null ? user.rating : 'No ratings yet'}</span>
          </div>
        )}
      </div>
    </div>
  );
}
