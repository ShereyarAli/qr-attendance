import React, { useState } from 'react';
import { Plus, Edit2, Trash2, X, Search, Eye, CheckCircle, BarChart3 } from 'lucide-react';
import { updateDBPost } from '../../../hooks/hook';
import { toast } from 'sonner';
import EmployeeCard from './EmployeeCard';

const ManageEmployee = ({ employees, setEmployees }) => {
  const [showModal, setShowModal] = useState(false);
  const [isUpdateMode, setIsUpdateMode] = useState(false);

  const [emp, setEmp] = useState();
  const token = localStorage.getItem('jwtToken');
  const [showCard, setShowCard] = useState(false);

  const initialFormState = {
    method: 'add_employee',
    name: '',
    department: 'IT',
    shiftStart: '09:00',
    shiftEnd: '17:00',
    status: 'Active',
    present: 0,
    absent: 0,
    late: 0
  };

  const [formData, setFormData] = useState(initialFormState);
  const [isLoading, setIsLoading] = useState(false);
  const departments = ['HR', 'IT', 'FINANCE', 'OPERATIONS', 'MARKETING', 'SALES'];

  const handleInputChange = (e) => {
    const { name, value, type } = e.target;
    // Parse numeric values for attendance fields
    const finalValue = type === 'number' ? parseInt(value) || 0 : value;
    setFormData(prev => ({ ...prev, [name]: finalValue }));
  };

  const openAddModal = () => {
    setIsUpdateMode(false);
    setFormData(initialFormState);
    setShowModal(true);
  };

  const handleUpdateClick = (employee) => {
    setIsUpdateMode(true);
    setFormData({
      method: 'update_employee',
      employee_id: employee.employee_id,
      name: employee.name,
      department: employee.department,
      shiftStart: employee.shiftStart || '09:00',
      shiftEnd: employee.shiftEnd || '17:00',
      status: employee.status || 'Active',
      present: employee.present || 0,
      absent: employee.absent || 0,
      late: employee.late || 0
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await updateDBPost(formData, token);

      if (res.message === 'Invalid Token') {
        toast.error('Session expired. Please login again.');
        return;
      }

      if (isUpdateMode) {
        // Handle Update Success
        if (res.success || (res[0] && res[0].employee_id)) {
          const updatedData = res[0] || formData;
          setEmployees(prev => prev.map(item =>
            item.employee_id === formData.employee_id
              ? { ...item, ...updatedData }
              : item
          ));
          toast.success('Employee updated successfully');
          setShowModal(false);
        } else {
          toast.error(res.message || 'Failed to update employee');
        }
      } else {
        // Handle Add Success
        toast.success('Employee added successfully');
        const newEmployee = {
          employee_id: res[0].employee_id,
          name: res[0].name,
          department: res[0].department,
          present: formData.present || 0,
          absent: formData.absent || 0,
          late: formData.late || 0,
          shiftStart: res[0].shiftStart,
          shiftEnd: res[0].shiftEnd,
          status: res[0].status,
          qrCode: res[0].qrCode,
        };
        setEmp(newEmployee);
        setEmployees(prev => ([...prev, newEmployee]));
        setShowModal(false);
        setShowCard(true);
      }
    }
    catch (error) {
      console.error(error);
      toast.error(error.message || "An error occurred");
    }
    finally {
      setIsLoading(false);
    }
  };

  const deleteEmployee = async (id) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this employee?');
    if (!confirmDelete) return;
    try {
      const res = await updateDBPost({ method: 'delete_employee', employee_id: id }, token);
      if (res.success) {
        toast.success('Employee deleted successfully');
        setEmployees((prev) => prev.filter((emp) => emp.employee_id !== id));
      } else {
        toast.error(res.message || 'Failed to delete employee');
      }
    } catch (error) {
      console.error(error);
      toast.error(error.message || 'Something went wrong');
    }
  };

  return (
    showCard ? <EmployeeCard setShowCard={setShowCard} employee={emp} /> :
      <div className="animate-fade-in" style={{ padding: '0.5rem' }}>
        <div className="management-header">
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Employees Directory</h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Manage your workforce and view attendance summaries.</p>
          </div>
          <button className="btn-add" onClick={openAddModal}>
            <Plus size={18} />
            Add Employee
          </button>
        </div>

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Employee Name</th>
                <th>Department</th>
                <th>Presents</th>
                <th>Absents</th>
                <th>Late</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp.employee_id}>
                  <td>
                    <div style={{ fontWeight: 500 }}>{emp.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID: {emp.employee_id}</div>
                  </td>
                  <td>{emp.department}</td>
                  <td><span className="badge badge-success">{emp.present}</span></td>
                  <td><span className="badge badge-danger">{emp.absent}</span></td>
                  <td><span className="badge badge-warning">{emp.late}</span></td>
                  <td>
                    <span className={`badge ${emp.status === 'Active' ? 'badge-success' : 'badge-danger'}`} style={{ opacity: 0.8 }}>
                      {emp.status}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                      <button className="action-btn" title="Update Employee" onClick={() => handleUpdateClick(emp)}>
                        <Edit2 size={16} />
                      </button>
                      <button className="action-btn delete" title="Delete Employee" onClick={() => deleteEmployee(emp.employee_id)}>
                        <Trash2 size={16} />
                      </button>
                      <button className="action-btn" title="View Employee Card" onClick={() => { setShowCard(true); setEmp(emp); }}>
                        <Eye size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Modal */}
        {showModal && (
          <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: '600px' }}>
              <div className="modal-header">
                <h2>{isUpdateMode ? 'Update Employee' : 'Add New Employee'}</h2>
                <button className="close-btn" onClick={() => setShowModal(false)}>
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="form-group">
                    <label>Full Name</label>
                    <input
                      type="text"
                      name="name"
                      className="form-control"
                      placeholder="Enter employee name"
                      style={{ paddingLeft: '1rem' }}
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Department</label>
                    <select
                      name="department"
                      className="form-control"
                      style={{ paddingLeft: '1rem' }}
                      value={formData.department}
                      onChange={handleInputChange}
                    >
                      {departments.map(dept => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                      <label>Shift Start</label>
                      <input
                        type="time"
                        name="shiftStart"
                        className="form-control"
                        style={{ paddingLeft: '1rem' }}
                        value={formData.shiftStart}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Shift End</label>
                      <input
                        type="time"
                        name="shiftEnd"
                        className="form-control"
                        style={{ paddingLeft: '1rem' }}
                        value={formData.shiftEnd}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>

                  {/* Attendance Section (Always visible, but pre-filled during update) */}
                  <div style={{ margin: '1.5rem 0', padding: '1rem', background: '#f8fafc', borderRadius: 'var(--radius-md)', border: '1px solid #e2e8f0' }}>
                    <h3 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <BarChart3 size={16} color="var(--primary-color)" />
                      Attendance Metrics
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label style={{ fontSize: '0.75rem' }}>Presents</label>
                        <input
                          type="number"
                          name="present"
                          className="form-control"
                          min="0"
                          style={{ paddingLeft: '1rem' }}
                          value={formData.present}
                          onChange={handleInputChange}
                        />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label style={{ fontSize: '0.75rem' }}>Absents</label>
                        <input
                          type="number"
                          name="absent"
                          className="form-control"
                          min="0"
                          style={{ paddingLeft: '1rem' }}
                          value={formData.absent}
                          onChange={handleInputChange}
                        />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label style={{ fontSize: '0.75rem' }}>Late</label>
                        <input
                          type="number"
                          name="late"
                          className="form-control"
                          min="0"
                          style={{ paddingLeft: '1rem' }}
                          value={formData.late}
                          onChange={handleInputChange}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Status</label>
                    <select
                      name="status"
                      className="form-control"
                      style={{ paddingLeft: '1rem' }}
                      value={formData.status}
                      onChange={handleInputChange}
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary" disabled={isLoading}>
                    {isLoading ? (
                      <span className="flex-center gap-2">
                        <svg className="animate-spin" viewBox="0 0 24 24" style={{ width: '18px', height: '18px' }}>
                          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" strokeDasharray="31.4 31.4" strokeLinecap="round" />
                        </svg>
                        Saving...
                      </span>
                    ) : (
                      <>
                        {isUpdateMode ? 'Update Changes' : 'Save Employee'}
                        {isUpdateMode ? <CheckCircle size={18} /> : <Plus size={18} />}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
  );
};

export default ManageEmployee;