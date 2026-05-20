import React, { useState, useEffect, useMemo, useRef } from 'react';
import { CalendarDays, TrendingUp, Users, PieChart, User, Briefcase, Filter, Loader2, X, ShieldCheck } from 'lucide-react';
import { updateDBPost } from '../../../hooks/hook';
import { toast } from 'sonner';

const MonthlyAttendance = () => {
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState('Present');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const fetchedMonths = useRef(new Set());

  const token = localStorage.getItem("jwtToken");

  const months = useMemo(() => Array.from({ length: 6 }).map((_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleString('default', { month: 'long', year: 'numeric' });
    return { value, label };
  }), []);

  const parseMonthlySet = (set, status) => {
    if (!set || !Array.isArray(set)) return [];
    const parsed = [];
    for (let i = 0; i < set.length; i += 3) {
      if (set[i]) {
        parsed.push({
          id: `${status}-${i}`,
          employee_id: set[i],
          name: set[i + 1] || 'Unknown',
          department: set[i + 2] || 'N/A',
          status: status
        });
      }
    }
    return parsed;
  };

  const [allRecords, setAllRecords] = useState([]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const res = await updateDBPost({ method: 'get_dashboard_data_monthly', month: selectedMonth }, token);
      if (res && res.success && res.monthlySummary) {
        setData(res.monthlySummary);
        const present = parseMonthlySet(res.monthlySummary.presentSet, 'Present');
        const late = parseMonthlySet(res.monthlySummary.lateSet, 'Late');
        const absent = parseMonthlySet(res.monthlySummary.absentSet, 'Absent');
        setAllRecords([...present, ...late, ...absent]);
      } else {
        toast.error("Failed to load monthly summary");
      }
    } catch (error) {
      console.error("Error fetching monthly report:", error);
      toast.error("An error occurred while fetching data");
    } finally {
      setIsLoading(false);
    }
  };


  useEffect(() => {
    fetchData();
  }, [selectedMonth]);

  // Analytics
  const analytics = useMemo(() => {
    if (!data) return { presentPct: 0, latePct: 0, absentPct: 0, departments: {} };
    const total = data.totalEmployees || 1;
    const depts = {};
    allRecords.forEach(r => {
      depts[r.department] = (depts[r.department] || 0) + 1;
    });
    return {
      presentPct: (data.present / total) * 100,
      latePct: (data.late / total) * 100,
      absentPct: (data.absent / total) * 100,
      departments: depts
    };
  }, [data, allRecords]);

  const filteredRecords = allRecords.filter(r =>
    r.status === activeTab &&
    (r.name.toLowerCase().includes(searchTerm.toLowerCase()) || r.employee_id.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="report-container">
      {/* Header & Month Selector */}
      <div className="report-controls">
        <div className="filter-group">
          <CalendarDays size={18} color="var(--primary-color)" />
          <label>Select Month:</label>
          <select
            className="month-select"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            disabled={isLoading}
          >
            {months.map(m => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
        </div>

        <div className="input-wrapper" style={{ minWidth: '300px' }}>
          <Filter size={18} style={{ left: '1rem', position: 'absolute', color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="form-control"
            placeholder="Search by name or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingLeft: '2.75rem' }}
          />
        </div>
      </div>

      {/* Monthly Health Bar */}
      <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
        <div className="flex-center" style={{ justifyContent: 'space-between', marginBottom: '0.5rem' }}>
          <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <PieChart size={18} color="var(--primary-color)" />
            Attendance Health Breakdown
          </h4>
          <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            Total Employees: <strong>{data?.totalEmployees || 0}</strong>
          </span>
        </div>
        <div className="monthly-health-bar">
          <div className="health-segment present" style={{ width: `${analytics.presentPct}%` }} title={`Present: ${analytics.presentPct.toFixed(1)}%`}></div>
          <div className="health-segment late" style={{ width: `${analytics.latePct}%` }} title={`Late: ${analytics.latePct.toFixed(1)}%`}></div>
          <div className="health-segment absent" style={{ width: `${analytics.absentPct}%` }} title={`Absent: ${analytics.absentPct.toFixed(1)}%`}></div>
        </div>
        <div className="flex-center" style={{ gap: '2rem', justifyContent: 'flex-start' }}>
          <div className="flex-center gap-2">
            <div style={{ width: 12, height: 12, borderRadius: 3, background: '#22c55e' }}></div>
            <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Present ({data?.present || 0})</span>
          </div>
          <div className="flex-center gap-2">
            <div style={{ width: 12, height: 12, borderRadius: 3, background: '#f59e0b' }}></div>
            <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Late ({data?.late || 0})</span>
          </div>
          <div className="flex-center gap-2">
            <div style={{ width: 12, height: 12, borderRadius: 3, background: '#ef4444' }}></div>
            <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Absent ({data?.absent || 0})</span>
          </div>
        </div>
      </div>

      <div className="monthly-stats-section">
        {/* Main Content: Category Tabs & Employee Grid */}
        <div className="main-report-content">
          <div className="category-tabs">
            {['Present', 'Late', 'Absent'].map(tab => (
              <div
                key={tab}
                className={`category-tab ${activeTab === tab ? 'active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
                <span style={{
                  marginLeft: '0.5rem',
                  opacity: 0.7,
                  fontSize: '0.75rem',
                  background: activeTab === tab ? 'rgba(255,255,255,0.2)' : '#e2e8f0',
                  padding: '1px 6px',
                  borderRadius: '10px'
                }}>
                  {tab === 'Present' ? data?.present : tab === 'Late' ? data?.late : data?.absent}
                </span>
              </div>
            ))}
          </div>

          <div style={{ position: 'relative', minHeight: '400px' }}>
            {isLoading ? (
              <div className="flex-center" style={{ padding: '4rem', flexDirection: 'column', gap: '1rem' }}>
                <Loader2 size={40} className="animate-spin" color="var(--primary-color)" />
                <p style={{ color: 'var(--text-muted)' }}>Loading monthly details...</p>
              </div>
            ) : filteredRecords.length === 0 ? (
              <div className="flex-center" style={{ padding: '4rem', flexDirection: 'column', color: 'var(--text-muted)' }}>
                <Users size={48} opacity={0.2} style={{ marginBottom: '1rem' }} />
                <p>No employees found in this category.</p>
              </div>
            ) : (
              <div className="employee-grid animate-fade-in">
                {filteredRecords.map(record => (
                  <div
                    key={record.id}
                    className="employee-insight-card"
                    onClick={() => setSelectedEmployee(record)}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="flex-center" style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '50%',
                      background: 'var(--bg-color)',
                      color: 'var(--text-muted)',
                      border: '1px solid var(--border-color)'
                    }}>
                      <User size={24} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <h5 style={{ margin: 0, fontSize: '0.9375rem' }}>{record.name}</h5>
                      <div className="flex-center" style={{ justifyContent: 'flex-start', gap: '0.5rem', marginTop: '0.25rem' }}>
                        <code style={{ fontSize: '0.75rem', opacity: 0.7 }}>{record.employee_id}</code>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>•</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{record.department}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar: Departmental Breakdown */}
        <div className="dept-breakdown-card">
          <h5 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <Briefcase size={18} color="var(--primary-color)" />
            By Department
          </h5>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {Object.entries(analytics.departments).length === 0 ? (
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', textAlign: 'center' }}>No departmental data</p>
            ) : (
              Object.entries(analytics.departments).map(([dept, count]) => (
                <div key={dept}>
                  <div className="flex-center" style={{ justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{dept}</span>
                    <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{count} staff</span>
                  </div>
                  <div style={{ width: '100%', height: '6px', background: '#e2e8f0', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{
                      width: `${(count / data.totalEmployees) * 100}%`,
                      height: '100%',
                      background: 'var(--primary-color)',
                      borderRadius: '3px'
                    }}></div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div style={{ marginTop: '2rem', padding: '1rem', background: '#f8fafc', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Quick Tip:</p>
            <p style={{ fontSize: '0.75rem', lineHeight: 1.4 }}>
              Click on an employee card to view their monthly attendance summary.
            </p>
          </div>
        </div>
      </div>

      {/* Employee Details Modal */}
      {selectedEmployee && (
        <div className="modal-backdrop" onClick={() => setSelectedEmployee(null)}>
          <div className="details-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header-banner">
              <button
                onClick={() => setSelectedEmployee(null)}
                style={{
                  position: 'absolute',
                  right: '1rem',
                  top: '1rem',
                  background: 'rgba(255,255,255,0.2)',
                  border: 'none',
                  borderRadius: '50%',
                  color: 'white',
                  cursor: 'pointer',
                  padding: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <X size={20} />
              </button>
              <div className="modal-avatar-wrapper">
                <User size={40} />
              </div>
            </div>

            <div className="modal-body">
              <div className="modal-title-group">
                <h3>{selectedEmployee.name}</h3>
                <p>{selectedEmployee.employee_id} • {selectedEmployee.department}</p>
              </div>

              <div className="detail-list">
                <div className="detail-row">
                  <span className="detail-label">Status Category</span>
                  <span className={`badge ${selectedEmployee.status === 'Present' ? 'badge-success' :
                    selectedEmployee.status === 'Late' ? 'badge-warning' : 'badge-danger'
                    }`}>
                    {selectedEmployee.status}
                  </span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Department</span>
                  <span className="detail-value">{selectedEmployee.department}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Verification Status</span>
                  <span className="detail-value" style={{ color: '#22c55e', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <ShieldCheck size={14} /> System Verified
                  </span>
                </div>
                <div className="detail-row" style={{ marginTop: '0.5rem', paddingTop: '1rem', borderTop: '2px dashed #f1f5f9', borderBottom: 'none' }}>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', width: '100%' }}>
                    Employee was recorded as <strong>{selectedEmployee.status.toLowerCase()}</strong> for the selected month.
                  </p>
                </div>
              </div>

              <div style={{ marginTop: '2rem' }}>
                <button
                  className="btn-primary"
                  style={{ width: '100%' }}
                  onClick={() => setSelectedEmployee(null)}
                >
                  Close Profile
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MonthlyAttendance;
