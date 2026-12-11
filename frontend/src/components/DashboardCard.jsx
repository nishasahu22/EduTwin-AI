import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import DashboardCard from "../components/DashboardCard";

function Dashboard() {
  return (
    <>
      <Sidebar />
      <Navbar />

      <div
        style={{
          marginLeft: "270px",
          padding: "30px",
          display: "flex",
          flexWrap: "wrap",
        }}
      >
        <DashboardCard
          title="Students"
          value="120"
          color="#2563eb"
        />

        <DashboardCard
          title="Attendance"
          value="91%"
          color="#10b981"
        />

        <DashboardCard
          title="Average Marks"
          value="85%"
          color="#f59e0b"
        />

        <DashboardCard
          title="Risk Level"
          value="Low"
          color="#ef4444"
        />
      </div>
    </>
  );
}

export default Dashboard;