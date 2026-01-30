import React, { useEffect, useState } from "react";
import { signOut, User } from "firebase/auth";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../../firebaseConfig"; // Your Firebase config
import logo from "../../assets/images/logo-1.png";
import { Timestamp } from "firebase/firestore";

interface Staff {
  id: string;
  department: string;
}


interface StaffAssignment {
  id: string;
  staffName: string;
  department: string;
  shift: string;
  date: string;
}

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [staffAssignments, setStaffAssignments] = useState<StaffAssignment[]>([]);
  const [stats, setStats] = useState({
    totalStaff: 0,
    activeShifts: 0,
    weeklyAssignments: 0,
    departments: 0,
  });
  const [loading, setLoading] = useState(true);
  const [activeNav, setActiveNav] = useState('dashboard');
  const [staff, setStaff] = useState<Staff[]>([]);


  // Determine current shift based on time
  const getCurrentShift = (): string => {
    const hour = new Date().getHours();
    return hour >= 8 && hour < 20 ? "Day" : "Night";
  };

  useEffect(() => {
    // Attach Firestore listeners unconditionally (no firebase auth check)
    let unsubscribeAssignments: (() => void) | null = null;
    let unsubscribeStaff: (() => void) | null = null;

    try {
      const assignmentsQuery = query(collection(db, "assignments"));
      unsubscribeAssignments = onSnapshot(
        assignmentsQuery,
        (snapshot) => {
          const assignments: StaffAssignment[] = snapshot.docs.map((doc) => ({
            id: doc.id,
            staffName: doc.data().staffName,
            department: doc.data().department,
            shift: doc.data().shift,
            date: doc.data().date,
          }));
          setStaffAssignments(assignments);

          // Update stats dynamically
          const currentShift = getCurrentShift();

          const startOfWeek = new Date();
          startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
          startOfWeek.setHours(0, 0, 0, 0);

          const activeShifts = assignments.filter(
            a => a.shift === currentShift
          ).length;

          const weeklyAssignments = assignments.filter(
            a => new Date(a.date) >= startOfWeek
          ).length;

          const departments = new Set(assignments.map(a => a.department)).size;

          setStats({ totalStaff: staff.length, activeShifts, weeklyAssignments, departments });
        },
        (error) => {
          console.error('Error fetching assignments:', error);
          if ((error as any)?.code === 'permission-denied') {
            alert('You do not have permission to view assignments.');
          }
        }
      );

      const staffQuery = query(
        collection(db, "users"),
        where("role", "==", "staff"),
        where("active", "==", true)
      );

      unsubscribeStaff = onSnapshot(
        staffQuery,
        (snapshot) => {
          const staffData: Staff[] = snapshot.docs.map((doc) => ({
            id: doc.id,
            department: doc.data().department,
          }));

          setStaff(staffData);

          const departments = new Set(
            staffData.map((s) => s.department)
          ).size;

          setStats((prev) => ({
            ...prev,
            totalStaff: staffData.length,
            departments,
          }));
        },
        (error) => {
          console.error('Error fetching staff:', error);
          if ((error as any)?.code === 'permission-denied') {
            alert('You do not have permission to view staff data.');
          }
        }
      );
    } catch (err) {
      console.error('Failed to attach listeners:', err);
    }

    setLoading(false);

    return () => {
      if (unsubscribeAssignments) unsubscribeAssignments();
      if (unsubscribeStaff) unsubscribeStaff();
    };
  }, [navigate, staff]);

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '20px'
        }}>
          <div className="loader"></div>
          <p style={{color: '#fff', fontSize: '18px', fontWeight: '500'}}>Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');
        
        * { 
          margin: 0; 
          padding: 0; 
          box-sizing: border-box; 
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        }
        
        body { 
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: #1a202c;
          overflow-x: hidden;
        }

        /* Loader Animation */
        .loader {
          width: 50px;
          height: 50px;
          border: 4px solid rgba(255,255,255,0.3);
          border-top: 4px solid #fff;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        /* Sidebar Styling */
        .sidebar { 
          width: 280px;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          height: 100vh;
          position: fixed;
          padding: 30px 20px;
          box-shadow: 4px 0 30px rgba(0, 0, 0, 0.1);
          z-index: 1000;
          animation: slideIn 0.5s ease-out;
        }

        .sidebar .logo { 
          font-size: 24px;
          font-weight: 800;
          margin-bottom: 50px;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 0 10px;
          color: #1a202c;
        }

        .sidebar .logo img {
          height: 45px;
          filter: drop-shadow(0 2px 8px rgba(102, 126, 234, 0.3));
        }

        .sidebar nav {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .sidebar nav a { 
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px 16px;
          color: #64748b;
          text-decoration: none;
          border-radius: 12px;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          font-weight: 500;
          font-size: 15px;
          position: relative;
          overflow: hidden;
        }

        .sidebar nav a::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          height: 100%;
          width: 4px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          transform: scaleY(0);
          transition: transform 0.3s ease;
        }

        .sidebar nav a:hover {
          background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
          color: #667eea;
          transform: translateX(4px);
        }

        .sidebar nav a.active { 
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: #fff;
          box-shadow: 0 8px 20px rgba(102, 126, 234, 0.3);
        }

        .sidebar nav a.active::before {
          transform: scaleY(1);
        }

        .nav-icon {
          font-size: 20px;
          min-width: 20px;
        }

        /* Main Content */
        .main { 
          margin-left: 280px;
          padding: 30px 40px;
          min-height: 100vh;
          animation: fadeIn 0.6s ease-out;
        }

        /* Top Bar */
        .topbar { 
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 35px;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          padding: 20px 30px;
          border-radius: 20px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
          animation: slideIn 0.5s ease-out 0.1s both;
        }

        .topbar-left h1 { 
          font-size: 32px;
          font-weight: 800;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 4px;
        }

        .topbar-left p {
          color: #64748b;
          font-size: 14px;
          font-weight: 500;
        }

        .top-actions {
          display: flex;
          gap: 12px;
          align-items: center;
        }

        .user-profile {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 8px 16px 8px 8px;
          background: rgba(102, 126, 234, 0.1);
          border-radius: 50px;
          margin-right: 12px;
        }

        .user-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          font-weight: 700;
          font-size: 16px;
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
        }

        .user-info {
          display: flex;
          flex-direction: column;
        }

        .user-name {
          font-weight: 600;
          font-size: 14px;
          color: #1a202c;
        }

        .user-role {
          font-size: 12px;
          color: #64748b;
        }

        .top-actions button { 
          padding: 12px 24px;
          border-radius: 12px;
          cursor: pointer;
          border: none;
          font-weight: 600;
          font-size: 14px;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .btn.primary { 
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: #fff;
          box-shadow: 0 8px 20px rgba(102, 126, 234, 0.3);
        }

        .btn.primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 28px rgba(102, 126, 234, 0.4);
        }

        .btn.ghost { 
          background: rgba(100, 116, 139, 0.1);
          color: #475569;
        }

        .btn.ghost:hover {
          background: rgba(100, 116, 139, 0.15);
          transform: translateY(-2px);
        }

        /* Stats Cards */
        .stats { 
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 24px;
          margin-bottom: 35px;
        }

        .stats .card { 
          padding: 28px;
          border-radius: 20px;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
          position: relative;
          overflow: hidden;
          transition: all 0.3s ease;
          animation: scaleIn 0.5s ease-out backwards;
        }

        .stats .card:nth-child(1) { animation-delay: 0.1s; }
        .stats .card:nth-child(2) { animation-delay: 0.2s; }
        .stats .card:nth-child(3) { animation-delay: 0.3s; }
        .stats .card:nth-child(4) { animation-delay: 0.4s; }

        .stats .card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 4px;
          background: linear-gradient(90deg, var(--gradient-start), var(--gradient-end));
        }

        .stats .card:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.12);
        }

        .stat-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 16px;
        }

        .stat-icon {
          width: 52px;
          height: 52px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          background: linear-gradient(135deg, var(--gradient-start), var(--gradient-end));
          color: #fff;
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
        }

        .stats .card h3 { 
          font-size: 14px;
          font-weight: 600;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 12px;
        }

        .stats .card p { 
          font-size: 36px;
          font-weight: 800;
          margin-bottom: 8px;
          background: linear-gradient(135deg, var(--gradient-start), var(--gradient-end));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .stats .card span { 
          font-size: 13px;
          color: #64748b;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .trend-up {
          color: #10b981;
          font-weight: 600;
        }

        .stat.blue { 
          --gradient-start: #3b82f6;
          --gradient-end: #2563eb;
        }

        .stat.green { 
          --gradient-start: #10b981;
          --gradient-end: #059669;
        }

        .stat.purple { 
          --gradient-start: #8b5cf6;
          --gradient-end: #7c3aed;
        }

        .stat.orange { 
          --gradient-start: #f59e0b;
          --gradient-end: #d97706;
        }

        /* Grid Layout */
        .grid { 
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 24px;
          animation: fadeIn 0.6s ease-out 0.3s both;
        }

        .card.table-card, .card.shifts-card { 
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border-radius: 20px;
          padding: 28px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
          transition: all 0.3s ease;
        }

        .card.table-card:hover, .card.shifts-card:hover {
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.12);
        }

        .card h2 {
          font-size: 20px;
          font-weight: 700;
          margin-bottom: 24px;
          color: #1a202c;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .card h2::before {
          content: '';
          width: 4px;
          height: 24px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-radius: 2px;
        }

        /* Table Styling */
        table { 
          width: 100%;
          border-collapse: separate;
          border-spacing: 0 8px;
        }

        table th { 
          text-align: left;
          padding: 12px 16px;
          background: transparent;
          color: #64748b;
          font-weight: 600;
          font-size: 13px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          border: none;
        }

        table td { 
          text-align: left;
          padding: 16px;
          border: none;
          background: rgba(248, 250, 252, 0.8);
          font-weight: 500;
          color: #334155;
        }

        table tr {
          transition: all 0.2s ease;
        }

        table tbody tr:hover td {
          background: rgba(102, 126, 234, 0.08);
          transform: scale(1.01);
        }

        table tbody tr td:first-child {
          border-radius: 12px 0 0 12px;
        }

        table tbody tr td:last-child {
          border-radius: 0 12px 12px 0;
        }

        /* Badge Styling */
        .badge { 
          padding: 6px 14px;
          border-radius: 20px;
          color: #fff;
          font-size: 12px;
          font-weight: 600;
          display: inline-block;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        .badge.blue { 
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
        }

        .badge.purple { 
          background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
        }

        .badge.amber { 
          background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
        }

        /* Shift Cards */
        .shifts-card {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .shift { 
          display: flex;
          align-items: center;
          padding: 20px;
          background: rgba(248, 250, 252, 0.8);
          border-radius: 16px;
          transition: all 0.3s ease;
          border: 2px solid transparent;
        }

        .shift:hover {
          background: rgba(102, 126, 234, 0.08);
          border-color: rgba(102, 126, 234, 0.2);
          transform: translateX(4px);
        }

        .shift .dot { 
          width: 16px;
          height: 16px;
          border-radius: 50%;
          margin-right: 16px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
          flex-shrink: 0;
        }

        .shift .dot.blue { 
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
        }

        .shift .dot.purple { 
          background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
        }

        .shift-info {
          flex: 1;
        }

        .shift-info strong {
          display: block;
          font-size: 16px;
          font-weight: 700;
          color: #1a202c;
          margin-bottom: 4px;
        }

        .shift-info small {
          display: block;
          font-size: 13px;
          color: #64748b;
          font-weight: 500;
        }

        /* Empty State */
        .empty-state {
          text-align: center;
          padding: 60px 20px;
          color: #94a3b8;
        }

        .empty-state-icon {
          font-size: 64px;
          margin-bottom: 16px;
          opacity: 0.5;
        }

        /* Responsive Design */
        @media(max-width: 1200px) {
          .grid {
            grid-template-columns: 1fr;
          }
        }

        @media(max-width: 768px) {
          .sidebar { 
            width: 100%;
            height: auto;
            position: relative;
            padding: 20px;
          }

          .main { 
            margin-left: 0;
            padding: 20px;
          }

          .stats { 
            grid-template-columns: 1fr;
          }

          .topbar {
            flex-direction: column;
            gap: 16px;
            align-items: flex-start;
          }

          .top-actions {
            width: 100%;
            justify-content: space-between;
          }

          table {
            font-size: 13px;
          }

          table th, table td {
            padding: 10px;
          }
        }

        /* Scrollbar Styling */
        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }

        ::-webkit-scrollbar-track {
          background: rgba(0, 0, 0, 0.05);
        }

        ::-webkit-scrollbar-thumb {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-radius: 4px;
        }

        ::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(135deg, #764ba2 0%, #667eea 100%);
        }
      `}</style>

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="logo">
          <img src={logo} alt="Logo" />
        </div>
        <nav>
          <a className={activeNav === 'dashboard' ? 'active' : ''} onClick={() => setActiveNav('dashboard')} style={{cursor: 'pointer'}}>
            <span className="nav-icon">📊</span> Dashboard
          </a>
          <a className={activeNav === 'staff' ? 'active' : ''} onClick={() => { setActiveNav('staff'); navigate('/staff'); }} style={{cursor: 'pointer'}}>
            <span className="nav-icon">👥</span> Staff Management
          </a>
          <a className={activeNav === 'shifts' ? 'active' : ''} onClick={() => { setActiveNav('shifts'); navigate('/shifts'); }} style={{cursor: 'pointer'}}>
            <span className="nav-icon">🕐</span> Shifts
          </a>
          <a className={activeNav === 'scheduling' ? 'active' : ''} onClick={() => { setActiveNav('scheduling'); navigate('/assignments'); }} style={{cursor: 'pointer'}}>
            <span className="nav-icon">📅</span> Assignments
          </a>
         <a onClick={async () => { await signOut(auth); localStorage.clear(); navigate("/login"); }} style={{cursor: "pointer", marginTop: '20px', color: '#ef4444'}}>
            <span className="nav-icon">🚪</span> Logout
          </a>
        </nav>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="topbar-left">
            <h1>Admin Dashboard</h1>
            <p>Welcome back! Here's what's happening today.</p>
          </div>
          <div className="top-actions">
            <div className="user-profile">
              <div className="user-avatar">
                {user?.email?.charAt(0).toUpperCase() || 'A'}
              </div>
              <div className="user-info">
                <div className="user-name">{user?.email?.split('@')[0] || 'Admin'}</div>
                <div className="user-role">Administrator</div>
              </div>
            </div>
            <button className="btn ghost">
              <span>📥</span> Export
            </button>
            <button className="btn primary" onClick={() => navigate('/assignments')}>
              <span>➕</span> New Assignment
            </button>
          </div>
        </header>

        {/* STATS */}
        <section className="stats">
          <div className="card stat blue">
            <div className="stat-header">
              <div>
                <h3>Total Staff</h3>
                <p>{stats.totalStaff}</p>
                <span>
                  <span className="trend-up">↑ 12%</span> Active employees
                </span>
              </div>
              <div className="stat-icon">👥</div>
            </div>
          </div>

          <div className="card stat green">
            <div className="stat-header">
              <div>
                <h3>Active Shifts</h3>
                <p>{stats.activeShifts}</p>
                <span>
                  <span className="trend-up">↑ 8%</span> Running now
                </span>
              </div>
              <div className="stat-icon">🕐</div>
            </div>
          </div>

          <div className="card stat purple">
            <div className="stat-header">
              <div>
                <h3>This Week</h3>
                <p>{stats.weeklyAssignments}</p>
                <span>
                  <span className="trend-up">↑ 23%</span> Assignments
                </span>
              </div>
              <div className="stat-icon">📋</div>
            </div>
          </div>

          <div className="card stat orange">
            <div className="stat-header">
              <div>
                <h3>Departments</h3>
                <p>{stats.departments}</p>
                <span>Operational units</span>
              </div>
              <div className="stat-icon">🏢</div>
            </div>
          </div>
        </section>

        <section className="grid">
          {/* STAFF TABLE */}
          <div className="card table-card">
            <h2>Recent Staff Assignments</h2>
            <table>
              <thead>
                <tr>
                  <th>Staff Member</th>
                  <th>Department</th>
                  <th>Shift</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {staffAssignments.length === 0 ? (
                  <tr>
                    <td colSpan={4}>
                      <div className="empty-state">
                        <div className="empty-state-icon">📭</div>
                        <div>No assignments yet</div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  staffAssignments.slice(0, 8).map(a => (
                    <tr key={a.id}>
                      <td><strong>{a.staffName}</strong></td>
                      <td>{a.department}</td>
                      <td>
                        <span className={`badge ${a.shift === "Day" ? "blue" : "purple"}`}>
                          {a.shift === "Day" ? "☀️" : "🌙"} {a.shift}
                        </span>
                      </td>
                      <td>{a.date}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* SHIFTS */}
          <div className="card shifts-card">
            <h2>Shift Schedule</h2>
            <div className="shift">
              <span className="dot blue"></span>
              <div className="shift-info">
                <strong>☀️ Day Shift</strong>
                <small>08:00 AM – 08:00 PM</small>
              </div>
            </div>
            <div className="shift">
              <span className="dot purple"></span>
              <div className="shift-info">
                <strong>🌙 Night Shift</strong>
                <small>08:00 PM – 08:00 AM</small>
              </div>
            </div>
            <div style={{marginTop: '20px', padding: '20px', background: 'rgba(102, 126, 234, 0.1)', borderRadius: '16px'}}>
              <div style={{fontSize: '13px', fontWeight: '600', color: '#64748b', marginBottom: '8px'}}>CURRENT SHIFT</div>
              <div style={{fontSize: '20px', fontWeight: '700', color: '#667eea'}}>
                {getCurrentShift() === "Day" ? "☀️ Day Shift" : "🌙 Night Shift"}
              </div>
              <div style={{fontSize: '13px', color: '#64748b', marginTop: '4px'}}>
                {getCurrentShift() === "Day" ? "08:00 AM – 08:00 PM" : "08:00 PM – 08:00 AM"}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Dashboard;