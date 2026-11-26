import { useState, useEffect } from 'react';
import { get } from '../../api';

export default function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    get('/admin/dashboard').then(setStats).catch(console.error);
  }, []);

  if (!stats) return <div className="container">Loading...</div>;

  return (
    <div className="container">
      <h1>Admin Dashboard</h1>
      <div className="stats-grid">
        <div className="stat-card">
          <h3>{stats.totalUsers}</h3>
          <p>Total Users</p>
        </div>
        <div className="stat-card">
          <h3>{stats.totalStores}</h3>
          <p>Total Stores</p>
        </div>
        <div className="stat-card">
          <h3>{stats.totalRatings}</h3>
          <p>Total Ratings</p>
        </div>
      </div>
    </div>
  );
}
