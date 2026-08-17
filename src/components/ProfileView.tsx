import React from 'react';
import { AuthUser } from '../types';
import { HOSPITAL_INFO } from '../mockData';

interface ProfileViewProps {
  currentUser: AuthUser | null;
  onAddToast?: (toast: any) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ currentUser, onAddToast }) => {
  return (
    <div className="container-fluid p-4">
      {/* Module Title Header */}
      <div className="mb-4">
        <h2 className="h4 fw-bold text-dark mb-1">
          <i className="bi bi-person-circle text-success me-2"></i> User Profile & Account
        </h2>
        <p className="text-muted small mb-0">
          Dr. Jose N. Rodriguez Memorial Hospital and Sanitarium • Staff Credentials
        </p>
      </div>

      <div className="row g-4">
        {/* Left Card: Profile Overview */}
        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm rounded-3 text-center p-4">
            <div
              className="rounded-circle bg-success text-white fw-bold d-flex align-items-center justify-content-center mx-auto mb-3"
              style={{ width: '80px', height: '80px', fontSize: '2rem' }}
            >
              {currentUser?.name?.charAt(0) || 'U'}
            </div>
            <h5 className="fw-bold text-dark mb-1">{currentUser?.name}</h5>
            <span className="badge bg-success-subtle text-success border border-success-subtle mb-2">
              {currentUser?.role}
            </span>
            <p className="text-muted small mb-3">{currentUser?.email}</p>
            <div className="p-3 bg-light rounded-3 text-start small">
              <div className="d-flex justify-content-between mb-1">
                <span className="text-muted">Hospital Entity:</span>
                <strong className="text-dark">DJNRMHS Tala</strong>
              </div>
              <div className="d-flex justify-content-between mb-1">
                <span className="text-muted">Username:</span>
                <strong className="text-dark">{currentUser?.username}</strong>
              </div>
              <div className="d-flex justify-content-between">
                <span className="text-muted">Account Status:</span>
                <span className="text-success fw-bold">Active Plantilla</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Card: Security & Credentials */}
        <div className="col-12 col-md-8">
          <div className="card border-0 shadow-sm rounded-3 p-4">
            <h5 className="h6 fw-bold text-dark mb-3">Institutional Access & Security</h5>
            <div className="row g-3 mb-4">
              <div className="col-12 col-md-6">
                <label className="form-label small text-muted">Full Name</label>
                <input type="text" className="form-control form-control-sm" value={currentUser?.name || ''} readOnly />
              </div>
              <div className="col-12 col-md-6">
                <label className="form-label small text-muted">Email Address</label>
                <input type="text" className="form-control form-control-sm" value={currentUser?.email || ''} readOnly />
              </div>
              <div className="col-12 col-md-6">
                <label className="form-label small text-muted">Assigned System Role</label>
                <input type="text" className="form-control form-control-sm" value={currentUser?.role || ''} readOnly />
              </div>
              <div className="col-12 col-md-6">
                <label className="form-label small text-muted">Operating Station</label>
                <input type="text" className="form-control form-control-sm" value="DJNRMHS Main Building, Caloocan City" readOnly />
              </div>
            </div>

            <div className="p-3 bg-light rounded-3 border">
              <h6 className="fw-bold text-dark mb-2 small"><i className="bi bi-shield-lock text-success me-2"></i>Security Policy</h6>
              <p className="text-muted small mb-0">
                All payroll operations and anomaly resolutions are logged with timestamp, user role, and station IP address in accordance with Republic Act No. 10173 (Data Privacy Act of 2012).
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
