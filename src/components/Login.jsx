import React, { useEffect, useState } from 'react';
import { User, Lock, ArrowRight, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { updateDBPost } from '../../hooks/hook';
import { toast } from 'sonner';

const Login = () => {
  const navigate = useNavigate();
  useEffect(() => {
    const token = localStorage.getItem("jwtToken")
    if (token) {
      navigate("/admin-dashboard", { replace: true })
      return
    }
  }, [navigate])


  const [formData, setFormData] = useState({
    method: 'login',
    email: "",
    password: ""
  })
  const [isLoading, setIsLoading] = useState(false);
  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      console.log(formData)
      const res = await updateDBPost(formData)
      console.log(res)
      if (res.success) {
        setFormData({
          email: "",
          password: ""
        })
        toast.success(res.message)
        localStorage.setItem('jwtToken', res.payload.jwtToken)
        localStorage.setItem('email', res.payload.email)
        navigate("/admin-dashboard", { replace: true })
      }
      else {

        toast.error(res.message)
      }
    } catch (err) {
      console.log(err)
      toast.error(err.message)
    }
    finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card animate-fade-in">
        <div className="login-header">
          <div className="flex-center" style={{ marginBottom: '1rem' }}>
            <div style={{
              background: 'rgba(37, 99, 235, 0.1)',
              padding: '0.75rem',
              borderRadius: '1rem',
              color: 'var(--primary-color)'
            }}>
              <ShieldCheck size={32} />
            </div>
          </div>
          <h1>Attendance System</h1>
          <p>Sign in to manage your workspace</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <div className="input-wrapper">
              <User />
              <input
                type="email"
                id="email"
                name="email"
                className="form-control"
                placeholder="name@example.com"
                value={formData.email}
                onChange={handleInputChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="input-wrapper">
              <Lock />
              <input
                type="password"
                id="password"
                name='password'
                className="form-control"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleInputChange}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={isLoading}>
            {isLoading ? (
              <span className="flex-center gap-2">
                <svg className="animate-spin" viewBox="0 0 24 24" style={{ width: '18px', height: '18px' }}>
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" strokeDasharray="31.4 31.4" strokeLinecap="round" />
                </svg>
                Signing in...
              </span>
            ) : (
              <>
                Sign In
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>
      </div>

    </div>
  );
};

export default Login;
