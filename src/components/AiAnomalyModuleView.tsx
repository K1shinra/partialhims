import React, { useState } from 'react';
import { AuthUser, PayrollPeriod, AnomalyRecord, PayrollRecord } from '../types';

interface AiAnomalyModuleViewProps {
  currentUser: AuthUser | null;
  currentPeriod: PayrollPeriod;
  anomalies: AnomalyRecord[];
  records: PayrollRecord[];
  onResolveAnomaly: (anomalyId: string, status: string, notes?: string) => void;
  onAddToast?: (toast: any) => void;
}

export const AiAnomalyModuleView: React.FC<AiAnomalyModuleViewProps> = ({
  currentUser,
  currentPeriod,
  anomalies,
  records,
  onResolveAnomaly,
  onAddToast,
}) => {
  const [activeTab, setActiveTab] = useState<'run-check' | 'detected-anomalies' | 'review-finding' | 'resolve-anomaly'>('detected-anomalies');
  const [selectedAnomaly, setSelectedAnomaly] = useState<AnomalyRecord | null>(anomalies[0] || null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [severityFilter, setSeverityFilter] = useState('All');
  const [resolutionNotes, setResolutionNotes] = useState('');

  const handleRunScan = () => {
    setIsScanning(true);
    setScanProgress(10);
    const interval = setInterval(() => {
      setScanProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsScanning(false);
          setActiveTab('detected-anomalies');
          if (onAddToast) onAddToast({ title: 'AI Anomaly Scan Completed', description: 'Evaluated 12 records against Philippine statutory rules & RA 7305.', type: 'success' });
          return 100;
        }
        return prev + 25;
      });
    }, 400);
  };

  const handleResolveAction = (actionType: 'Override with Reason' | 'Adjust Computation' | 'Dismiss') => {
    if (!selectedAnomaly) return;
    onResolveAnomaly(selectedAnomaly.id, 'Resolved', `${actionType}: ${resolutionNotes || 'Processed via AI Review module'}`);
    setResolutionNotes('');
    setActiveTab('detected-anomalies');
    if (onAddToast) onAddToast({ title: 'Anomaly Resolved', description: `Finding for ${selectedAnomaly.employeeName} marked as Resolved (${actionType}).`, type: 'success' });
  };

  const filteredAnomalies = anomalies.filter((a) => {
    if (severityFilter === 'All') return true;
    return a.severity === severityFilter;
  });

  return (
    <div className="container-fluid p-4">
      {/* Module Title Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="h4 fw-bold text-dark mb-1">
            <i className="bi bi-robot text-danger me-2"></i> AI Payroll Anomaly Detection
          </h2>
          <p className="text-muted small mb-0">
            Assisted Anomaly Auditing • Public Health Worker RA 7305 Hazard Discrepancies, Overtime & Statutory Rules
          </p>
        </div>

        <button
          type="button"
          className="btn btn-danger btn-sm"
          onClick={() => {
            setActiveTab('run-check');
            handleRunScan();
          }}
          disabled={isScanning}
        >
          <i className="bi bi-cpu-fill me-1"></i> {isScanning ? 'Scanning...' : 'Run AI Payroll Audit'}
        </button>
      </div>

      {/* Bootstrap 5.3 Nav Tabs */}
      <div className="card border-0 shadow-sm rounded-3 mb-4">
        <div className="card-header bg-white border-bottom p-2">
          <ul className="nav nav-pills card-header-pills gap-1" style={{ fontSize: '0.85rem' }}>
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link py-2 px-3 rounded-2 fw-medium ${activeTab === 'run-check' ? 'active bg-danger text-white' : 'text-secondary'}`}
                onClick={() => setActiveTab('run-check')}
              >
                <i className="bi bi-play-circle me-1"></i> 1. Run AI Payroll Check
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link py-2 px-3 rounded-2 fw-medium ${activeTab === 'detected-anomalies' ? 'active bg-danger text-white' : 'text-secondary'}`}
                onClick={() => setActiveTab('detected-anomalies')}
              >
                <i className="bi bi-exclamation-triangle me-1"></i> 2. Detected Anomalies ({anomalies.length})
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link py-2 px-3 rounded-2 fw-medium ${activeTab === 'review-finding' ? 'active bg-danger text-white' : 'text-secondary'}`}
                onClick={() => setActiveTab('review-finding')}
                disabled={!selectedAnomaly}
              >
                <i className="bi bi-search me-1"></i> 3. Review Finding
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link py-2 px-3 rounded-2 fw-medium ${activeTab === 'resolve-anomaly' ? 'active bg-danger text-white' : 'text-secondary'}`}
                onClick={() => setActiveTab('resolve-anomaly')}
                disabled={!selectedAnomaly}
              >
                <i className="bi bi-check-circle me-1"></i> 4. Resolve Anomaly
              </button>
            </li>
          </ul>
        </div>

        {/* Tab 1: Run AI Payroll Check */}
        {activeTab === 'run-check' && (
          <div className="card-body p-4">
            <div className="row g-4 align-items-center">
              <div className="col-12 col-md-7">
                <h5 className="h6 fw-bold text-dark mb-2">Automated Machine Learning Audit Parameters</h5>
                <p className="text-muted small mb-3">
                  The AI Auditing Engine validates 5 core hospital payroll risk factors:
                </p>
                <ul className="list-unstyled small text-muted d-flex flex-column gap-2 mb-4">
                  <li><i className="bi bi-check-circle-fill text-success me-2"></i> <strong>Magna Carta RA 7305 Hazard Rate:</strong> Verifies clinical risk category vs 25% hazard rate.</li>
                  <li><i className="bi bi-check-circle-fill text-success me-2"></i> <strong>Overtime Threshold:</strong> Identifies shifts exceeding 40 hours per cut-off.</li>
                  <li><i className="bi bi-check-circle-fill text-success me-2"></i> <strong>GSIS / PhilHealth / BIR TRAIN:</strong> Recalculates mathematical tax tables and salary brackets.</li>
                  <li><i className="bi bi-check-circle-fill text-success me-2"></i> <strong>Duplicate Payroll:</strong> Identifies concurrent duplicate entries or bank account anomalies.</li>
                </ul>

                {isScanning && (
                  <div className="mb-3">
                    <div className="d-flex justify-content-between small text-muted mb-1">
                      <span>Scanning records against Philippine DOH rules...</span>
                      <span>{scanProgress}%</span>
                    </div>
                    <div className="progress" style={{ height: '10px' }}>
                      <div className="progress-bar progress-bar-striped progress-bar-animated bg-danger" role="progressbar" style={{ width: `${scanProgress}%` }}></div>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={handleRunScan}
                  disabled={isScanning}
                >
                  <i className="bi bi-play-circle me-1"></i> {isScanning ? 'Scanning in progress...' : 'Execute AI Payroll Scan'}
                </button>
              </div>

              <div className="col-12 col-md-5">
                <div className="card border bg-light p-3">
                  <h6 className="fw-bold mb-2 small text-uppercase text-secondary">AI Assistive Principle</h6>
                  <p className="small text-muted mb-0">
                    <strong className="text-dark">Human-in-the-Loop:</strong> The AI flags discrepancies and offers explanatory recommendations. It does not alter payroll records without explicit approval by Hospital HR.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Detected Anomalies */}
        {activeTab === 'detected-anomalies' && (
          <div className="card-body p-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="h6 fw-bold mb-0">Flagged Payroll Discrepancies</h5>
              <div className="d-flex align-items-center gap-2">
                <select
                  className="form-select form-select-sm"
                  value={severityFilter}
                  onChange={(e) => setSeverityFilter(e.target.value)}
                  style={{ width: '150px' }}
                >
                  <option value="All">All Severities</option>
                  <option value="High">High Severity</option>
                  <option value="Medium">Medium Severity</option>
                  <option value="Low">Low Severity</option>
                </select>
              </div>
            </div>

            <div className="row g-3">
              {filteredAnomalies.map((anom) => (
                <div key={anom.id} className="col-12 col-md-6">
                  <div
                    className={`card border p-3 cursor-pointer transition-all ${
                      selectedAnomaly?.id === anom.id ? 'border-danger border-2 shadow-sm bg-danger-subtle bg-opacity-10' : ''
                    }`}
                    onClick={() => {
                      setSelectedAnomaly(anom);
                      setActiveTab('review-finding');
                    }}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <div>
                        <h6 className="fw-bold text-dark mb-0">{anom.employeeName}</h6>
                        <span className="text-muted small">{anom.employeeId} • {anom.department}</span>
                      </div>
                      <span className={`badge ${anom.severity === 'High' ? 'bg-danger' : anom.severity === 'Medium' ? 'bg-warning text-dark' : 'bg-info text-dark'}`}>
                        {anom.severity} Risk
                      </span>
                    </div>

                    <div className="p-2 bg-light rounded-2 my-2 small">
                      <div className="fw-semibold text-dark">{anom.anomalyType}</div>
                      <div className="text-muted">{anom.description}</div>
                    </div>

                    <div className="small text-secondary mb-2">
                      <i className="bi bi-stars text-danger me-1"></i>
                      <strong>AI Suggestion:</strong> {anom.aiRecommendation}
                    </div>

                    <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                      <span className={`badge ${anom.reviewStatus === 'Resolved' ? 'bg-success' : 'bg-secondary'}`}>
                        {anom.reviewStatus}
                      </span>
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm py-0 px-2"
                        style={{ fontSize: '0.75rem' }}
                      >
                        Inspect & Resolve <i className="bi bi-arrow-right"></i>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Review Finding */}
        {activeTab === 'review-finding' && selectedAnomaly && (
          <div className="card-body p-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="h6 fw-bold mb-0">Detailed Anomaly Explanation</h5>
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={() => setActiveTab('detected-anomalies')}
              >
                <i className="bi bi-arrow-left me-1"></i> Back to List
              </button>
            </div>

            <div className="card border p-3 mb-3 bg-light">
              <div className="row g-3">
                <div className="col-12 col-md-4">
                  <span className="text-muted small">Employee:</span>
                  <div className="fw-bold text-dark">{selectedAnomaly.employeeName} ({selectedAnomaly.employeeId})</div>
                </div>
                <div className="col-12 col-md-4">
                  <span className="text-muted small">Department & Position:</span>
                  <div className="fw-bold text-dark">{selectedAnomaly.department} • {selectedAnomaly.position}</div>
                </div>
                <div className="col-12 col-md-4">
                  <span className="text-muted small">Risk Severity:</span>
                  <div>
                    <span className={`badge ${selectedAnomaly.severity === 'High' ? 'bg-danger' : 'bg-warning text-dark'}`}>
                      {selectedAnomaly.severity} Severity
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="row g-3 mb-4">
              <div className="col-12 col-md-6">
                <div className="p-3 border rounded-3 bg-danger-subtle bg-opacity-25 h-100">
                  <h6 className="fw-bold text-danger mb-2"><i className="bi bi-exclamation-octagon me-1"></i> Detected Value in Current Draft</h6>
                  <p className="mb-0 text-dark fw-semibold">{selectedAnomaly.detectedValue}</p>
                </div>
              </div>

              <div className="col-12 col-md-6">
                <div className="p-3 border rounded-3 bg-success-subtle bg-opacity-25 h-100">
                  <h6 className="fw-bold text-success mb-2"><i className="bi bi-check-circle me-1"></i> Expected Standard Value (DOH Rules)</h6>
                  <p className="mb-0 text-dark fw-semibold">{selectedAnomaly.expectedValue}</p>
                </div>
              </div>
            </div>

            <div className="p-3 border rounded-3 mb-4">
              <h6 className="fw-bold text-dark mb-1"><i className="bi bi-robot text-danger me-2"></i>AI Explanatory Analysis</h6>
              <p className="text-muted small mb-2">{selectedAnomaly.description}</p>
              <div className="p-2 bg-light rounded-2 small text-dark fw-medium">
                <strong>Recommended Next Action:</strong> {selectedAnomaly.aiRecommendation}
              </div>
            </div>

            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => setActiveTab('resolve-anomaly')}
            >
              Proceed to Resolve Anomaly <i className="bi bi-arrow-right ms-1"></i>
            </button>
          </div>
        )}

        {/* Tab 4: Resolve Anomaly */}
        {activeTab === 'resolve-anomaly' && selectedAnomaly && (
          <div className="card-body p-4">
            <h5 className="h6 fw-bold mb-3">Resolve Finding for {selectedAnomaly.employeeName}</h5>

            <div className="mb-3">
              <label className="form-label small fw-semibold text-dark">Resolution / Justification Notes</label>
              <textarea
                rows={3}
                className="form-control form-control-sm"
                placeholder="Enter official explanation or audit notes for this adjustment..."
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
              />
            </div>

            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-success btn-sm"
                onClick={() => handleResolveAction('Adjust Computation')}
              >
                <i className="bi bi-pencil-square me-1"></i> Apply Suggested Correction
              </button>
              <button
                type="button"
                className="btn btn-warning btn-sm"
                onClick={() => handleResolveAction('Override with Reason')}
              >
                <i className="bi bi-shield-check me-1"></i> Override with Hospital Exemption
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={() => handleResolveAction('Dismiss')}
              >
                <i className="bi bi-x-circle me-1"></i> Dismiss Finding
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
