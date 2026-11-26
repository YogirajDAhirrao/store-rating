import { useState, useEffect } from 'react';
import { get } from '../../api';

export default function OwnerDashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    get('/store-owner/dashboard').then(setData).catch(console.error);
  }, []);

  if (!data) return <div className="container">Loading...</div>;

  return (
    <div className="container">
      <h1>Store Owner Dashboard</h1>

      <div className="stats-grid" style={{ gridTemplateColumns: '1fr' }}>
        <div className="stat-card">
          <h3>{data.averageRating}</h3>
          <p>Average Rating</p>
        </div>
      </div>

      {data.stores.length > 0 && (
        <div className="card" style={{ marginBottom: 20 }}>
          <h2>Your Stores</h2>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Address</th>
              </tr>
            </thead>
            <tbody>
              {data.stores.map((s) => (
                <tr key={s.id}>
                  <td>{s.name}</td>
                  <td>{s.email}</td>
                  <td>{s.address}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="card">
        <h2>Ratings Received</h2>
        {data.ratings.length === 0 ? (
          <p style={{ color: '#999' }}>No ratings yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Store</th>
                <th>Rating</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {data.ratings.map((r, i) => (
                <tr key={i}>
                  <td>{r.user_name}</td>
                  <td>{r.user_email}</td>
                  <td>{r.store_name}</td>
                  <td>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</td>
                  <td>{new Date(r.updated_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
