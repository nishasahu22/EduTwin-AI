// import { Link } from "react-router-dom";
// import {
//   FaHome,
//   FaUserGraduate,
//   FaClipboardCheck,
//   FaChartLine,
//   FaBrain,
//   FaRobot,
//   FaSignOutAlt
// } from "react-icons/fa";
//
// function Sidebar() {
//   return (
//     <div
//       style={{
//         width: "250px",
//         height: "100vh",
//         background: "#1e3a8a",
//         color: "white",
//         position: "fixed",
//         padding: "20px"
//       }}
//     >
//       <h2>EduTwin AI</h2>
//       <hr />
//
//       <p><FaHome /> <Link to="/dashboard" style={linkStyle}>Dashboard</Link></p>
//
//       <p><FaUserGraduate /> <Link to="/students" style={linkStyle}>Students</Link></p>
//
//       <p><FaClipboardCheck /> <Link to="/attendance" style={linkStyle}>Attendance</Link></p>
//
//       <p><FaChartLine /> <Link to="/performance" style={linkStyle}>Performance</Link></p>
//
//       <p><FaBrain /> <Link to="/behavior" style={linkStyle}>Behavior</Link></p>
//
//       <p><FaRobot /> <Link to="/prediction" style={linkStyle}>Prediction</Link></p>
//
//       <hr />
//
//       <p><FaSignOutAlt /> Logout</p>
//
//     </div>
//   );
// }
//
// const linkStyle = {
//   color: "white",
//   textDecoration: "none",
//   marginLeft: "8px"
// };
//
// export default Sidebar;


import { useNavigate } from "react-router-dom";
import "./Sidebar.css";


const menuItems = [
  { label: "Dashboard", icon: "▦", section: "overview" },
  { label: "Student Profile", icon: "♙", section: "profile" },
  { label: "Performance", icon: "▥", section: "performance" },
  { label: "Attendance", icon: "◷", section: "attendance" },
  { label: "AI Predictions", icon: "✧", section: "predictions" },
  { label: "Study Planner", icon: "▤", section: "study-planner" },
];


export default function Sidebar({ active = "overview", onNavigate }) {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("email");
    navigate("/");
  };


const handleMenu = (section) => {
  if (section === "study-planner") {
    navigate("/study-planner");
    return;
  }

  if (section === "profile") {
    navigate("/students");
    return;
  }

  if (onNavigate) {
    onNavigate(section);
  } else {
    navigate("/dashboard");
  }
};


  return (
    <aside className="app-sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-logo">E</div>
        <div>
          <h2>EduTwin <span>AI</span></h2>
          <p>STUDENT DIGITAL TWIN</p>
        </div>
      </div>

      <div className="sidebar-section-label">WORKSPACE</div>

      <nav className="sidebar-nav" aria-label="Main navigation">
        {menuItems.map((item) => (
          <button
            key={item.section}
            type="button"
            className={`sidebar-link ${
              active === item.section ? "selected" : ""
            }`}
            onClick={() => handleMenu(item.section)}
          >
            <span className="sidebar-link-icon">{item.icon}</span>
            <span>{item.label}</span>
            {active === item.section && <span className="sidebar-active-dot" />}
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-help-card">
          <div className="sidebar-help-icon">✦</div>
          <h3>Keep growing</h3>
          <p>Every small learning step brings you closer to your goals.</p>
          <div className="sidebar-help-decoration">✧</div>
        </div>

        <button type="button" className="sidebar-link sidebar-logout" onClick={logout}>
          <span className="sidebar-link-icon">⇥</span>
          <span>Sign out</span>
        </button>

        <div className="sidebar-version">EDUTWIN AI · STUDENT PORTAL</div>
      </div>
    </aside>
  );
}
