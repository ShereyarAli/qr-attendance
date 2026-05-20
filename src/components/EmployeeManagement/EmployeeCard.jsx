import React from 'react';
import { ArrowLeft, Download } from 'lucide-react';
import companyLogo from '../../assets/company-logo.jpg';
import defaultQrCode from '../../assets/qr-code.png';
import { useRef } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { toast } from 'sonner';

const EmployeeCard = ({ setShowCard, employee }) => {
  const cardRef = useRef(null);

  const downloadEmployeeCard = async (cardRef, employeeName) => {
    if (!cardRef.current) return;
    const canvas = await html2canvas(cardRef.current, {
      scale: 3,
      useCORS: true,
      backgroundColor: null
    });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: [60, 95]
    });
    const pdfWidth = 95;
    const pdfHeight = 60;
    pdf.addImage(
      imgData,
      "PNG",
      0,
      0,
      pdfWidth,
      pdfHeight
    );
    pdf.save(`${employeeName}-QR-Code.pdf`);
    toast.success("Download Your Card")
  };

  return (
    <div className="emp-card-container animate-fade-in">
      <div className="emp-card-actions">
        <button className="btn-back" onClick={() => setShowCard(false)}>
          <ArrowLeft size={18} />
          Back to Directory
        </button>
        <button className="btn-download" onClick={() => downloadEmployeeCard(cardRef, employee.name)}>
          <Download size={18} />
          Download ID Card
        </button>
      </div>

      <div ref={cardRef} className="emp-card-main">
        {/* Top Accent */}
        <div className="emp-card-accent" />

        <div className="emp-card-body">
          {/* LEFT SIDE */}
          <div className="emp-card-left">
            {/* Profile Image */}
            <div className="emp-card-profile-wrapper">
              <img
                src={companyLogo}
                alt="employee"
                className="emp-card-profile-img"
              />
            </div>

            {/* Name */}
            <h1 className="emp-card-name">
              {employee.name}
            </h1>

            {/* Divider */}
            <div className="emp-card-divider" />

            {/* Employee Info */}
            <div className="emp-card-info-list">
              {/* Employee ID */}
              <div className="emp-card-info-item">
                <div className="emp-card-info-icon">🪪</div>
                <div>
                  <p className="emp-card-info-label">Employee ID</p>
                  <h2 className="emp-card-info-value">{employee.employee_id}</h2>
                </div>
              </div>

              {/* Department */}
              <div className="emp-card-info-item">
                <div className="emp-card-info-icon">💼</div>
                <div>
                  <p className="emp-card-info-label">Department</p>
                  <h2 className="emp-card-info-value dept">{employee.department}</h2>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE */}
          <div className="emp-card-right">
            <div className="emp-card-qr-box">
              {/* Heading */}
              <div className="emp-card-qr-header">
                <div className="emp-card-qr-icon">👤</div>
                <h2 className="emp-card-qr-title">EMPLOYEE ID</h2>
              </div>

              {/* QR IMAGE */}
              <div className="emp-card-qr-img-wrapper">
                <img
                  src={employee.qrCode || defaultQrCode}
                  alt="QR Code"
                  className="emp-card-qr-img"
                />
              </div>

              {/* Footer */}
              <div className="emp-card-qr-footer">
                SCAN TO VERIFY
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Accent */}
        <div className="emp-card-accent" />
      </div>
    </div>
  );
};


export default EmployeeCard;