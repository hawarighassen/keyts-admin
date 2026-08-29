import { useState, useEffect } from 'react';
import {
  fetchWorkshopRequests,
  fetchWorkshopStats,
  updateWorkshopStatus,
  deleteWorkshopRequest,
} from '../services/workshopsApi.js';

function WorkshopRequests() {
  const [requests, setRequests] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, contacted: 0, completed: 0 });
  const [activeTab, setActiveTab] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [reqData, statsData] = await Promise.all([
        fetchWorkshopRequests(activeTab),
        fetchWorkshopStats(),
      ]);
      setRequests(reqData);
      setStats(statsData);
    } catch (err) {
      setError(err.message || 'Failed to load workshop requests');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateWorkshopStatus(id, newStatus);
      setSuccess('Status updated successfully');
      setTimeout(() => setSuccess(''), 3000);
      loadData();
    } catch (err) {
      setError(err.message || 'Failed to update status');
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete workshop request from "${name}"?`)) return;
    try {
      await deleteWorkshopRequest(id);
      setSuccess('Request deleted successfully');
      setTimeout(() => setSuccess(''), 3000);
      loadData();
    } catch (err) {
      setError(err.message || 'Failed to delete request');
    }
  };

  const statusBadges = {
    pending: { label: 'Pending', bg: '#fef3c7', color: '#b45309', border: '#fde68a' },
    contacted: { label: 'Contacted', bg: '#e0f2fe', color: '#0369a1', border: '#bae6fd' },
    completed: { label: 'Completed', bg: '#dcfce7', color: '#15803d', border: '#bbf7d0' },
    cancelled: { label: 'Cancelled', bg: '#fee2e2', color: '#b91c1c', border: '#fecaca' },
  };

  return (
    <div className="workshop-requests-page">
      <div className="page-header">
        <h1>Workshop Requests</h1>
        <p>Review and manage incoming workshop quotes and school bookings.</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Stats Summary Cards */}
      <div className="ws-stats-row">
        <div className="ws-stat-card">
          <span className="ws-stat-label">TOTAL REQUESTS</span>
          <span className="ws-stat-value">{stats.total}</span>
        </div>
        <div className="ws-stat-card pending">
          <span className="ws-stat-label">PENDING</span>
          <span className="ws-stat-value">{stats.pending}</span>
        </div>
        <div className="ws-stat-card contacted">
          <span className="ws-stat-label">CONTACTED</span>
          <span className="ws-stat-value">{stats.contacted}</span>
        </div>
        <div className="ws-stat-card completed">
          <span className="ws-stat-label">COMPLETED</span>
          <span className="ws-stat-value">{stats.completed}</span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="ws-filter-tabs">
        {[
          { id: 'all', label: 'All', count: stats.total },
          { id: 'pending', label: 'Pending', count: stats.pending },
          { id: 'contacted', label: 'Contacted', count: stats.contacted },
          { id: 'completed', label: 'Completed', count: stats.completed },
          { id: 'cancelled', label: 'Cancelled', count: stats.total - stats.pending - stats.contacted - stats.completed },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`ws-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span>{tab.label}</span>
            {tab.count !== undefined && <span className="ws-tab-count">{tab.count}</span>}
          </button>
        ))}
      </div>

      {/* Requests List */}
      {loading ? (
        <div className="loading">Loading workshop requests...</div>
      ) : requests.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📬</div>
          <h3>No workshop requests found</h3>
          <p>
            {activeTab === 'all'
              ? 'New workshop booking requests will appear here when submitted from the site.'
              : `No requests with status "${activeTab}".`}
          </p>
        </div>
      ) : (
        <div className="ws-requests-grid">
          {requests.map((req) => {
            const badge = statusBadges[req.status] || statusBadges.pending;
            return (
              <div key={req.id} className="ws-request-card">
                <div className="ws-request-header">
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <h3 className="ws-contact-name">{req.contactName}</h3>
                      {req.organizationType && (
                        <span className="ws-org-tag">🏫 {req.organizationType}</span>
                      )}
                    </div>
                    <span className="ws-date">
                      Submitted on {new Date(req.createdAt).toLocaleDateString('fr-FR', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  <div className="ws-status-select-wrap">
                    <select
                      value={req.status}
                      onChange={(e) => handleStatusChange(req.id, e.target.value)}
                      className={`ws-status-badge status-${req.status}`}
                      style={{
                        background: badge.bg,
                        color: badge.color,
                        borderColor: badge.border,
                      }}
                    >
                      <option value="pending">⏳ Pending</option>
                      <option value="contacted">📞 Contacted</option>
                      <option value="completed">✅ Completed</option>
                      <option value="cancelled">❌ Cancelled</option>
                    </select>
                  </div>
                </div>

                {/* Contact Quick Info */}
                <div className="ws-contact-bar">
                  <a href={`mailto:${req.email}`} className="ws-contact-link">
                    ✉️ {req.email}
                  </a>
                  {req.phone && (
                    <a href={`tel:${req.phone}`} className="ws-contact-link">
                      📞 {req.phone}
                    </a>
                  )}
                  {req.location && (
                    <span className="ws-contact-link location">
                      📍 {req.location}
                    </span>
                  )}
                </div>

                {/* Details Grid */}
                <div className="ws-details-grid">
                  <div>
                    <span className="ws-detail-label">EST. GROUP &amp; AGE</span>
                    <p className="ws-detail-val">👥 {req.groupSizeAge}</p>
                  </div>
                  <div>
                    <span className="ws-detail-label">PREFERRED DATE</span>
                    <p className="ws-detail-val">
                      🗓️ {req.preferredDate || 'Flexible / To be decided'}
                    </p>
                  </div>
                </div>

                {/* Interested In Tags */}
                {req.interestedIn?.length > 0 && (
                  <div className="ws-interested-section">
                    <span className="ws-detail-label">INTERESTED IN</span>
                    <div className="ws-chips-list">
                      {req.interestedIn.map((item, idx) => (
                        <span key={idx} className="ws-chip">
                          ✨ {item}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Additional Notes */}
                {req.notes && (
                  <div className="ws-notes-box">
                    <span className="ws-detail-label">ADDITIONAL NOTES</span>
                    <p>{req.notes}</p>
                  </div>
                )}

                {/* Actions Footer */}
                <div className="ws-card-footer">
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <a
                      href={`mailto:${req.email}?subject=Your Workshop Request with YuboKits&body=Hello ${req.contactName},%0D%0A%0D%0AThank you for reaching out regarding the workshop for ${req.groupSizeAge}...`}
                      className="btn-ws-email"
                    >
                      Reply via Email ✉️
                    </a>
                    {req.phone && (
                      <a href={`tel:${req.phone}`} className="btn-ws-call">
                        Call 📞
                      </a>
                    )}
                  </div>
                  <button
                    type="button"
                    className="btn-delete"
                    onClick={() => handleDelete(req.id, req.contactName)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default WorkshopRequests;
