import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users, QrCode, FileText, BarChart3, LogOut, ShieldCheck, Menu, Plus, Loader2 } from 'lucide-react'
import ManageEmployee from './EmployeeManagement/ManageEmployee'
import QRScanner from './QRscanner/QRScanner'
import DailyAttendance from './Reports/DailyAttendance'
import MonthlyAttendance from './Reports/MonthlyAttendance'
import { updateDbGet } from '../../hooks/hook'
import { toast } from 'sonner'

const AdminDashboard = () => {
  const navigate = useNavigate()
  const token = localStorage.getItem("jwtToken")
  const [activeTab, setActiveTab] = useState('employees')
  const userEmail = localStorage.getItem('email')
  const currentDateRef = useRef(new Date().toDateString());
  const [isLoading, setIsLoading] = useState(true);
  const [employees, setEmployees] = useState([
    { employee_id: 'EMP_89420iwje1', name: 'Ahmad Khan', department: 'IT', presents: 22, absents: 2, late: 1, status: 'Active' },
    { employee_id: 'EMP_89420iwje2', name: 'Sara Ahmed', department: 'HR', presents: 24, absents: 0, late: 0, status: 'Active' },
    { employee_id: 'EMP_89420iwje3', name: 'Zohaib Ali', department: 'FINANCE', presents: 20, absents: 4, late: 2, status: 'Active' },
    { employee_id: 'EMP_89420iwje4', name: 'Mariam Noor', department: 'IT', presents: 18, absents: 6, late: 5, status: 'Inactive' },
    { employee_id: 'EMP_89420iwje5', name: 'Usman Sheikh', department: 'OPERATIONS', presents: 23, absents: 1, late: 0, status: 'Active' },
  ]);

  const fetchData = async () => {
    try {
      const res = await updateDbGet(token);
      if (res.message === 'Invalid Token') {
        toast.error('Invalid token');
        localStorage.removeItem('jwtToken');
        localStorage.removeItem('user');
        navigate('/');
        return;
      }
      console.log(res)
      setEmployees(res.slice(1, res.length));
    }
    catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    console.log(token)
    if (!token || token === "undefined") {
      navigate("/", { replace: true })
      return
    }
  }, [token, navigate])

  const handleLogout = () => {
    localStorage.removeItem("jwtToken")
    navigate("/", { replace: true })
  }

  const navItems = [
    { id: 'employees', label: 'Employee Management', icon: <Users size={20} /> },
    { id: 'qr-scanner', label: 'QR Scanner', icon: <QrCode size={20} /> },
    { id: 'daily-report', label: 'Daily Report', icon: <FileText size={20} /> },
    { id: 'monthly-report', label: 'Monthly Report', icon: <BarChart3 size={20} /> },
  ]

  return (
    <div className="dashboard-layout animate-fade-in">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div style={{
            background: 'var(--primary-color)',
            color: 'white',
            padding: '0.4rem',
            borderRadius: '0.5rem',
            display: 'flex'
          }}>
            <ShieldCheck size={24} />
          </div>
          <h2>Admin Panel</h2>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button onClick={handleLogout} className="logout-btn">
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        <header className="page-header">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <h1>
                {navItems.find(item => item.id === activeTab)?.label || 'Dashboard'}
              </h1>
              <p>Welcome back, Admin. Manage your attendance system here.</p>
            </div>

            {/* Minimal profile/info area */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>System Administrator</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{userEmail}</div>
              </div>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: '#e2e8f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 600,
                color: '#64748b'
              }}>
                AD
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Content Area */}
        <div className="content-container">
          {isLoading ? (
            <div className="flex-center" style={{ flex: 1, flexDirection: 'column', gap: '1rem', padding: '4rem' }}>
              <Loader2 size={40} className="animate-spin" color="var(--primary-color)" />
              <p style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Fetching dashboard data...</p>
            </div>
          ) : activeTab === 'employees' ? (
            <ManageEmployee employees={employees} setEmployees={setEmployees} />
          ) : activeTab === 'qr-scanner' ? (
            <QRScanner />
          ) : activeTab === 'daily-report' ? (
            <DailyAttendance />
          ) : activeTab === 'monthly-report' ? (
            <MonthlyAttendance />
          ) : (
            <div className="placeholder-content">
              <div style={{ marginBottom: '1rem', opacity: 0.5 }}>
                {navItems.find(item => item.id === activeTab)?.icon}
              </div>
              <p>The <strong>{navItems.find(item => item.id === activeTab)?.label}</strong> component will be implemented here.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default AdminDashboard