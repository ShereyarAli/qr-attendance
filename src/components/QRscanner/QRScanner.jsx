import React, { useState, useEffect, useRef } from "react";
import { RefreshCcw, CheckCircle2, History, User, QrCode, Camera, CameraOff, Settings } from "lucide-react";
import { Html5Qrcode } from "html5-qrcode";
import { toast } from "sonner";
import axios from "axios";
import { updateDBPost } from "../../../hooks/hook";

const QRScanner = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [status, setStatus] = useState("ready"); // 'ready', 'active', 'success'
  const [recentScans, setRecentScans] = useState([]);
  const [cameras, setCameras] = useState([]);
  const [selectedCamera, setSelectedCamera] = useState("");
  const token = localStorage.getItem("jwtToken");
  const [attendance, setAttendance] = useState(JSON.parse(localStorage.getItem("attendance")) || []);

  const scannerRef = useRef(null);
  const scannedCodesRef = useRef(new Set());

  // Fetch available cameras on mount
  useEffect(() => {
    Html5Qrcode.getCameras()
      .then((devices) => {
        if (devices && devices.length > 0) {
          setCameras(devices);
          setSelectedCamera(devices[0].id);
        }
      })
      .catch((err) => {
        console.error("Error getting cameras:", err);
        toast.error("No cameras detected");
      });
  }, []);

  // Shared success handler
  const handleScanSuccess = async (decodedText) => {
    try {
      if (scannedCodesRef.current.has(decodedText)) {
        toast.error("Already scanned");
        return;
      }

      scannedCodesRef.current.add(decodedText);
      setStatus("processing");
      toast.info("Scanned, Processing...");

      // Provide visual feedback
      const res = await updateDBPost({ method: 'qrScan', employee_id: decodedText }, token)
      console.log(res)
      toast.success(res.message);
      setStatus("success");
      const newScan = {
        id: Date.now(),
        name: decodedText,
        department: "Verified",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setRecentScans(prev => [newScan, ...prev]);
      localStorage.setItem("attendance", JSON.stringify([newScan, ...recentScans]));

      // Reset status after a delay
      setTimeout(() => {
        setStatus(isScanning ? "active" : "ready");
      }, 2000);
    }
    catch (error) {
      toast.error(error.message);
    }
  };

  const startScanner = async () => {
    if (!selectedCamera) {
      toast.error("Please select a camera first");
      return;
    }

    try {
      if (scannerRef.current) {
        try { await scannerRef.current.stop(); } catch (e) { }
      }

      const html5QrCode = new Html5Qrcode("reader");
      scannerRef.current = html5QrCode;

      const config = {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0
      };

      await html5QrCode.start(
        selectedCamera,
        config,
        handleScanSuccess,
        () => { }
      );

      setIsScanning(true);
      setStatus("active");
    } catch (err) {
      console.error("Error starting scanner:", err);
      toast.error("Could not access the selected camera. Please check permissions.");
    }
  };

  const stopScanner = async () => {
    if (!scannerRef.current) return;

    try {
      await scannerRef.current.stop();
    } catch (err) {
      console.log("Stop ignored:", err.message);
    }

    scannerRef.current = null;
    setIsScanning(false);
    setStatus("ready");
  };

  const handleReset = async () => {
    await stopScanner();
    scannedCodesRef.current.clear();
    setRecentScans([]);
    setStatus("ready");
  };

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => { });
      }
    };
  }, []);

  return (
    <div className="scanner-container animate-fade-in">
      {/* Header Section */}
      <div className="scanner-info">
        <div className="flex-center" style={{ marginBottom: '1rem' }}>
          <div style={{
            padding: '1rem',
            background: 'var(--primary-color)',
            borderRadius: '1rem',
            color: 'white',
            boxShadow: '0 8px 16px rgba(37, 99, 235, 0.2)'
          }}>
            <QrCode size={32} />
          </div>
        </div>
        <h3>QR Attendance Scanner</h3>
        <p>Choose your camera and position the QR code within the frame to record attendance.</p>
      </div>

      {/* Camera Selection Dropdown */}
      <div className="flex-center" style={{ width: '100%', marginBottom: '1.5rem' }}>
        <div className="input-wrapper" style={{ width: '100%', maxWidth: '450px' }}>
          <Settings size={18} style={{ left: '1rem', position: 'absolute', color: 'var(--text-muted)' }} />
          <select
            className="form-control"
            value={selectedCamera}
            onChange={(e) => setSelectedCamera(e.target.value)}
            disabled={isScanning}
            style={{
              paddingLeft: '2.75rem',
              cursor: isScanning ? 'not-allowed' : 'pointer',
              appearance: 'none',
              backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%2364748b\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\'%3E%3C/path%3E%3C/svg%3E")',
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'right 1rem center',
              backgroundSize: '1.25rem'
            }}
          >
            {cameras.length === 0 ? (
              <option value="">Searching for cameras...</option>
            ) : (
              cameras.map(camera => (
                <option key={camera.id} value={camera.id}>
                  {camera.label || `Camera ${camera.id}`}
                </option>
              ))
            )}
          </select>
        </div>
      </div>

      {/* Main Scanner Viewport */}
      <div className="scanner-viewport-wrapper">
        <div id="reader" style={{ width: '100%', height: '100%', background: '#000' }}>
          {/* html5-qrcode will inject video here */}
        </div>

        {!isScanning && (
          <div className="scanner-video-placeholder" style={{ position: 'absolute', top: 0, left: 0, zIndex: 2 }}>
            <CameraOff size={48} opacity={0.2} />
            <p style={{ fontSize: '0.875rem', opacity: 0.5 }}>Scanner Offline</p>
          </div>
        )}

        {/* Overlay Guides */}
        <div className="scanner-overlay" style={{ zIndex: 10 }}>
          <div className="scanner-guide">
            <div className="scanner-corner scanner-corner-tl"></div>
            <div className="scanner-corner scanner-corner-tr"></div>
            <div className="scanner-corner scanner-corner-bl"></div>
            <div className="scanner-corner scanner-corner-br"></div>

            {status === 'active' && <div className="scanner-line"></div>}

            {status === 'success' && (
              <div className="flex-center" style={{
                height: '100%',
                background: 'rgba(22, 101, 52, 0.2)',
                borderRadius: '1.5rem',
                animation: 'fadeIn 0.3s ease-out'
              }}>
                <CheckCircle2 size={80} color="#22c55e" strokeWidth={3} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Status and Controls */}
      <div className="flex-center" style={{ width: '100%', flexDirection: 'column', gap: '1.5rem' }}>
        <div className={`scanner-status-pill status-${status === 'ready' ? 'waiting' : status}`}>
          {status === 'ready' && <><CameraOff size={16} /> Scanner Offline</>}
          {status === 'active' && <><div className="animate-spin" style={{ width: 8, height: 8, borderRadius: '50%', border: '2px solid currentColor', borderTopColor: 'transparent' }}></div> Scanning...</>}
          {status === 'success' && <><CheckCircle2 size={16} /> Scan Successful!</>}
        </div>

        <div className="scanner-controls">
          <button
            className="btn-secondary"
            onClick={handleReset}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <RefreshCcw size={18} /> Reset
          </button>

          {!isScanning ? (
            <button className="btn-primary" onClick={startScanner} style={{ minWidth: '160px' }}>
              <Camera size={18} /> Start Camera
            </button>
          ) : (
            <button className="btn-primary" onClick={stopScanner} style={{ minWidth: '160px', background: 'var(--error-color)' }}>
              <CameraOff size={18} /> Stop Camera
            </button>
          )}
        </div>
      </div>

      {/* Recent Scans History */}
      <div className="scanner-history">
        <div className="history-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <History size={18} color="var(--primary-color)" />
            <h4>Recent Attendance</h4>
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Session History</span>
        </div>

        <div className="history-list">
          {attendance.length === 0 ? (
            <p style={{ textAlign: 'center', padding: '1rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              No scans recorded yet in this session.
            </p>
          ) : (
            attendance.map(scan => (
              <div key={scan.id} className="history-item">
                <div className="history-item-info">
                  <div className="history-item-avatar flex-center">
                    <User size={20} color="#94a3b8" />
                  </div>
                  <div className="history-item-details">
                    <h5>{scan.name}</h5>
                    <p>{scan.department}</p>
                  </div>
                </div>
                <div className="history-item-time">
                  {scan.time}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default QRScanner;