import React, { useEffect, useState } from 'react';
import { Calendar, UserCheck, Clock, AlertCircle, Search, Loader2 } from 'lucide-react';
import { updateDBPost } from '../../../hooks/hook';
import { toast } from 'sonner';

const DailyAttendance = () => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState(null);
  const [records, setRecords] = useState([]);
  
  const token = localStorage.getItem('jwtToken');

  // Helper to parse the flat array sets from API
  const parseAttendanceSet = (set, status) => {
    if (!set || !Array.isArray(set)) return [];
    const parsed = [];
    for (let i = 0; i < set.length; i += 4) {
      if (set[i]) { // Ensure ID exists
        parsed.push({
          id: `${status}-${i}`,
          employee_id: set[i],
          name: set[i + 1] || 'Unknown',
          department: set[i + 2] || 'N/A',
          checkIn: set[i + 3] === 'Invalid Date' ? 'N/A' : (set[i + 3] || 'N/A'),
          status: status
        });
      }
    }
    return parsed;
  };

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const res = await updateDBPost({ method: 'get_dashboard_data_daily', date: selectedDate }, token);
      if (res && res.dailySummary) {
        setData(res.dailySummary);
        
        // Combine all sets into a unified records list
        const present = parseAttendanceSet(res.dailySummary.presentSet, 'Present');
        const late = parseAttendanceSet(res.dailySummary.lateSet, 'Late');
        const absent = parseAttendanceSet(res.dailySummary.absentSet, 'Absent');
        
        // Use a map to avoid duplicates (e.g. if someone is in both late and present sets)
        // Though based on API, they should be distinct categories
        const combined = [...present, ...late, ...absent];
        setRecords(combined);
      } else {
        toast.error("Failed to load attendance data");
      }
    } catch (error) {
      console.error("Error fetching daily report:", error);
      toast.error("An error occurred while fetching data");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedDate]);

  const filteredRecords = records.filter(record =>
    record.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    record.employee_id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="report-container">
      {/* Controls */}
      <div className="report-controls">
        <div className="report-filters">
          <div className="filter-group">
            <Calendar size={18} color="var(--primary-color)" />
            <label>Select Date:</label>
            <input 
              type="date" 
              className="date-input" 
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              disabled={isLoading}
              style={{ opacity: isLoading ? 0.6 : 1, cursor: isLoading ? 'not-allowed' : 'auto' }}
            />
          </div>
          <div className="input-wrapper" style={{ minWidth: '250px' }}>
            <Search size={18} style={{ left: '1rem', position: 'absolute', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              className="form-control" 
              placeholder="Search employee..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ paddingLeft: '2.75rem' }}
            />
          </div>
        </div>
        <div className="flex-center gap-2">
          {isLoading && <Loader2 size={18} className="animate-spin" color="var(--primary-color)" />}
          <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            Records Found: <strong>{filteredRecords.length}</strong>
          </span>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="report-summary-grid">
        <div className="summary-card">
          <div className="summary-card-header">
            <div className="summary-card-icon">
              <UserCheck size={20} />
            </div>
            {data && <span className="summary-card-trend trend-up">{( (data.present / data.totalEmployees) * 100 ).toFixed(1)}%</span>}
          </div>
          <span className="summary-card-label">Total Present</span>
          <span className="summary-card-value">{isLoading ? '...' : (data?.present || 0)}</span>
          <span className="summary-card-footer">Total Staff: {data?.totalEmployees || 0}</span>
        </div>

        <div className="summary-card">
          <div className="summary-card-header">
            <div className="summary-card-icon" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}>
              <Clock size={20} />
            </div>
          </div>
          <span className="summary-card-label">Late Arrivals</span>
          <span className="summary-card-value">{isLoading ? '...' : (data?.late || 0)}</span>
          <span className="summary-card-footer">Recorded after shift start</span>
        </div>

        <div className="summary-card">
          <div className="summary-card-header">
            <div className="summary-card-icon" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}>
              <AlertCircle size={20} />
            </div>
          </div>
          <span className="summary-card-label">Total Absents</span>
          <span className="summary-card-value">{isLoading ? '...' : (data?.absent || 0)}</span>
          <span className="summary-card-footer">No activity recorded</span>
        </div>
      </div>

      {/* Table Area */}
      <div className="table-container" style={{ position: 'relative', minHeight: '300px' }}>
        {isLoading && (
          <div className="flex-center" style={{ 
            position: 'absolute', 
            inset: 0, 
            background: 'rgba(255,255,255,0.7)', 
            zIndex: 10,
            borderRadius: 'var(--radius-lg)'
          }}>
            <div className="flex-center" style={{ flexDirection: 'column', gap: '1rem' }}>
              <Loader2 size={40} className="animate-spin" color="var(--primary-color)" />
              <p style={{ fontWeight: 500, color: 'var(--text-muted)' }}>Fetching attendance data...</p>
            </div>
          </div>
        )}
        
        <table className="data-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>ID</th>
              <th>Department</th>
              <th>Check-in Time</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {!isLoading && filteredRecords.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                  No attendance records found for this date.
                </td>
              </tr>
            ) : (
              filteredRecords.map(record => (
                <tr key={record.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{record.name}</div>
                  </td>
                  <td><code style={{ background: '#f1f5f9', padding: '0.2rem 0.4rem', borderRadius: '4px' }}>{record.employee_id}</code></td>
                  <td>{record.department}</td>
                  <td>
                    <div className="flex-center" style={{ justifyContent: 'flex-start', gap: '0.5rem' }}>
                      <Clock size={14} color="var(--text-muted)" />
                      {record.checkIn}
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${
                      record.status === 'Present' ? 'badge-success' : 
                      record.status === 'Late' ? 'badge-warning' : 'badge-danger'
                    }`}>
                      {record.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DailyAttendance;
