//
// import { useEffect, useState } from "react";
// import api from "../services/api";
//
// export default function Students() {
//   const [students, setStudents] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//
//   useEffect(() => {
//     fetchStudents();
//   }, []);
//
//   const fetchStudents = async () => {
//     try {
//       const response = await api.get("/students");
//       setStudents(response.data);
//     } catch (err) {
//       console.error("Error fetching students:", err);
//       setError("Students load nahi ho paaye. Backend check karo.");
//     } finally {
//       setLoading(false);
//     }
//   };
//
//   return (
//     <div className="container-fluid p-4">
//       <h2>Student Profile</h2>
//       <p>View student information and academic details.</p>
//
//       {loading && <p>Loading students...</p>}
//
//       {error && <p className="text-danger">{error}</p>}
//
//       {!loading && !error && students.length === 0 && (
//         <p>No students found.</p>
//       )}
//
//       {!loading && !error && students.length > 0 && (
//         <div className="table-responsive">
//           <table className="table table-bordered table-hover">
//             <thead>
//               <tr>
//                 <th>ID</th>
//                 <th>Name</th>
//                 <th>Email</th>
//                 <th>Attendance</th>
//                 <th>Action</th>
//               </tr>
//             </thead>
//             <tbody>
//               {students.map((student) => (
//                 <tr key={student.id}>
//                   <td>{student.id}</td>
//                   <td>{student.name}</td>
//                   <td>{student.email}</td>
//                   <td>{student.attendance}%</td>
//                   <td>
//                     <button
//                       className="btn btn-primary btn-sm"
//                       onClick={() =>
//                         alert(
//                           `Student: ${student.name}\nEmail: ${student.email}\nAttendance: ${student.attendance}%`
//                         )
//                       }
//                     >
//                       View Profile
//                     </button>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       )}
//     </div>
//   );
// }


//
// import { useEffect, useState } from "react";
// import api from "../services/api";
//
// export default function Students() {
//   const [students, setStudents] = useState([]);
//   const [selectedStudent, setSelectedStudent] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//
//   useEffect(() => {
//     const fetchStudents = async () => {
//       try {
//         const response = await api.get("/students");
//         setStudents(response.data);
//       } catch (err) {
//         console.error("Error fetching students:", err);
//         setError("Students load nahi ho paaye. Backend check karo.");
//       } finally {
//         setLoading(false);
//       }
//     };
//
//     fetchStudents();
//   }, []);
//
//   if (loading) {
//     return <div className="container-fluid p-4">Loading students...</div>;
//   }
//
//   if (error) {
//     return <div className="container-fluid p-4 text-danger">{error}</div>;
//   }
//
//   if (selectedStudent) {
//     const student = selectedStudent;
//
//     return (
//       <div className="container-fluid p-4">
//         <button
//           className="btn btn-outline-primary mb-4"
//           onClick={() => setSelectedStudent(null)}
//         >
//           ← Back to Students
//         </button>
//
//         <div className="card shadow-sm border-0">
//           <div className="card-body p-4">
//             <div className="d-flex align-items-center gap-3 mb-4">
//               <div
//                 className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center"
//                 style={{ width: 68, height: 68, fontSize: 28 }}
//               >
//                 {student.name?.charAt(0)?.toUpperCase() || "S"}
//               </div>
//
//               <div>
//                 <h2 className="mb-1">{student.name || "Student"}</h2>
//                 <p className="text-muted mb-0">Student Profile</p>
//               </div>
//             </div>
//
//             <h5 className="mb-3">Personal Information</h5>
//
//             <div className="row g-3 mb-4">
//               <div className="col-md-6">
//                 <div className="p-3 bg-light rounded">
//                   <small className="text-muted">Student ID</small>
//                   <h6 className="mb-0">{student.id ?? "Not available"}</h6>
//                 </div>
//               </div>
//
//               <div className="col-md-6">
//                 <div className="p-3 bg-light rounded">
//                   <small className="text-muted">Email</small>
//                   <h6 className="mb-0">{student.email || "Not available"}</h6>
//                 </div>
//               </div>
//             </div>
//
//             <h5 className="mb-3">Academic Overview</h5>
//
//             <div className="row g-3">
//               <div className="col-md-6">
//                 <div className="border rounded p-3 h-100">
//                   <small className="text-muted">Attendance</small>
//                   <h3 className="text-primary mt-2">
//                     {student.attendance ?? "N/A"}
//                     {student.attendance != null ? "%" : ""}
//                   </h3>
//                   {student.attendance != null && (
//                     <div className="progress">
//                       <div
//                         className="progress-bar"
//                         role="progressbar"
//                         style={{
//                           width: `${Math.min(
//                             100,
//                             Math.max(0, Number(student.attendance) || 0)
//                           )}%`,
//                         }}
//                         aria-valuenow={student.attendance}
//                         aria-valuemin="0"
//                         aria-valuemax="100"
//                       />
//                     </div>
//                   )}
//                 </div>
//               </div>
//
//               <div className="col-md-6">
//                 <div className="border rounded p-3 h-100">
//                   <small className="text-muted">Profile Status</small>
//                   <h5 className="mt-2 mb-0">Registered Student</h5>
//                   <p className="text-muted small mb-0 mt-2">
//                     Student information loaded from EduTwin AI.
//                   </p>
//                 </div>
//               </div>
//             </div>
//
//             <p className="text-muted small mt-4 mb-0">
//               More academic details can be added when subject marks and
//               learning-profile data are connected to the backend.
//             </p>
//           </div>
//         </div>
//       </div>
//     );
//   }
//
//   return (
//     <div className="container-fluid p-4">
//       <h2>Student Profile</h2>
//       <p className="text-muted">
//         View student information and academic details.
//       </p>
//
//       {students.length === 0 ? (
//         <p>No students found.</p>
//       ) : (
//         <div className="table-responsive">
//           <table className="table table-bordered table-hover align-middle">
//             <thead className="table-light">
//               <tr>
//                 <th>ID</th>
//                 <th>Name</th>
//                 <th>Email</th>
//                 <th>Attendance</th>
//                 <th>Action</th>
//               </tr>
//             </thead>
//
//             <tbody>
//               {students.map((student) => (
//                 <tr key={student.id}>
//                   <td>{student.id}</td>
//                   <td>{student.name}</td>
//                   <td>{student.email}</td>
//                   <td>
//                     {student.attendance ?? "N/A"}
//                     {student.attendance != null ? "%" : ""}
//                   </td>
//                   <td>
//                     <button
//                       className="btn btn-primary btn-sm"
//                       onClick={() => setSelectedStudent(student)}
//                     >
//                       View Profile
//                     </button>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       )}
//     </div>
//   );
// }
//




import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import "./Students.css";

export default function Students() {
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await api.get("/students");
        const data = Array.isArray(response.data) ? response.data : [];
        setStudents(data);
      } catch (err) {
        console.error("Error fetching students:", err);
        setError("Unable to load students. Please check the backend.");
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return students;

    return students.filter((student) =>
      [student.name, student.email, student.id]
        .some((value) =>
          String(value ?? "").toLowerCase().includes(query)
        )
    );
  }, [students, search]);

  const getAttendance = (student) => {
    const value = Number(student.attendance);
    return student.attendance != null && Number.isFinite(value)
      ? Math.min(100, Math.max(0, value))
      : null;
  };

  const getInitial = (name) =>
    String(name || "S").trim().charAt(0).toUpperCase() || "S";

  if (loading) {
    return (
      <div className="students-page">
        <div className="students-state">
          <span className="students-spinner" />
          <p>Loading student records...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="students-page">
        <div className="students-state students-error">
          <h3>Unable to load students</h3>
          <p>{error}</p>
          <button
            className="sp-button sp-button-primary"
            onClick={() => window.location.reload()}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="students-page">
      <header className="sp-heading">
        <div className="sp-heading-icon">♙</div>
        <div>
          <p className="sp-eyebrow">EDUTWIN AI / WORKSPACE</p>
          <h1>Student Profile</h1>
          <p className="sp-subtitle">
            Manage student information and explore academic profiles.
          </p>
        </div>
        <div className="sp-total">
          <span>Total Students</span>
          <strong>{students.length}</strong>
        </div>
      </header>

      <div className={`sp-layout ${selectedStudent ? "sp-layout-detail" : ""}`}>
        <section className="sp-panel sp-list-panel">
          <div className="sp-panel-heading">
            <div>
              <h2>Student Directory</h2>
              <p>Search and select a student to view their profile.</p>
            </div>
            <span className="sp-count">{filteredStudents.length} records</span>
          </div>

          <div className="sp-search-wrap">
            <span className="sp-search-icon">⌕</span>
            <input
              className="sp-search"
              type="search"
              placeholder="Search by name, email or ID..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search students"
            />
          </div>

          {filteredStudents.length === 0 ? (
            <div className="sp-empty">
              <span>⌕</span>
              <h3>No students found</h3>
              <p>Try another name, email or student ID.</p>
            </div>
          ) : (
            <div className="sp-table-wrap">
              <table className="sp-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Attendance</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student, index) => {
                    const attendance = getAttendance(student);
                    const isSelected =
                      String(selectedStudent?.id) === String(student.id);

                    return (
                      <tr
                        key={student.id ?? `${student.email}-${index}`}
                        className={isSelected ? "sp-selected-row" : ""}
                      >
                        <td>
                          <div className="sp-student-cell">
                            <div className={`sp-avatar sp-avatar-${index % 5}`}>
                              {getInitial(student.name)}
                            </div>
                            <div className="sp-student-info">
                              <strong>{student.name || "Unnamed student"}</strong>
                              <span>{student.email || "No email available"}</span>
                              <small>ID: {student.id ?? "N/A"}</small>
                            </div>
                          </div>
                        </td>
                        <td>
                          {attendance === null ? (
                            <span className="sp-muted">Not available</span>
                          ) : (
                            <div className="sp-attendance">
                              <strong>{attendance}%</strong>
                              <div className="sp-progress">
                                <span
                                  style={{ width: `${attendance}%` }}
                                  className={
                                    attendance < 75
                                      ? "sp-progress-warning"
                                      : ""
                                  }
                                />
                              </div>
                            </div>
                          )}
                        </td>
                        <td>
                          <button
                            className={`sp-button ${
                              isSelected
                                ? "sp-button-primary"
                                : "sp-button-outline"
                            }`}
                            onClick={() => setSelectedStudent(student)}
                          >
                            View Profile <span>↗</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className="sp-list-footer">
            <span>
              Showing {filteredStudents.length} of {students.length} students
            </span>
            <span className="sp-live-status">
              <i /> Connected to student records
            </span>
          </div>
        </section>

        <section className="sp-panel sp-profile-panel">
          {!selectedStudent ? (
            <div className="sp-profile-placeholder">
              <div className="sp-placeholder-icon">♙</div>
              <h2>Student Overview</h2>
              <p>
                Select a student from the directory to view their personal
                information and attendance details.
              </p>
              <div className="sp-placeholder-tip">
                <span>✦</span>
                Your student information is fetched from EduTwin AI.
              </div>
            </div>
          ) : (
            <>
              <button
                className="sp-back-button"
                onClick={() => setSelectedStudent(null)}
              >
                ← Back to overview
              </button>

              <div className="sp-profile-banner">
                <div className="sp-profile-avatar">
                  {getInitial(selectedStudent.name)}
                </div>
                <div className="sp-profile-title">
                  <span>STUDENT PROFILE</span>
                  <h2>{selectedStudent.name || "Unnamed student"}</h2>
                  <p>{selectedStudent.email || "No email available"}</p>
                </div>
                <div className="sp-banner-decoration">✦</div>
              </div>

              <div className="sp-section-title">
                <span>01</span>
                <div>
                  <h3>Personal Information</h3>
                  <p>Student identification details</p>
                </div>
              </div>

              <div className="sp-info-grid">
                <div className="sp-info-card">
                  <span className="sp-info-icon">▦</span>
                  <div>
                    <label>Student ID</label>
                    <strong>{selectedStudent.id ?? "Not available"}</strong>
                  </div>
                </div>
                <div className="sp-info-card">
                  <span className="sp-info-icon">@</span>
                  <div>
                    <label>Email Address</label>
                    <strong className="sp-email">
                      {selectedStudent.email || "Not available"}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="sp-section-title sp-academic-title">
                <span>02</span>
                <div>
                  <h3>Academic Overview</h3>
                  <p>Current attendance information</p>
                </div>
              </div>

              <div className="sp-academic-card">
                <div className="sp-academic-top">
                  <div>
                    <label>Attendance Percentage</label>
                    <strong className="sp-attendance-number">
                      {getAttendance(selectedStudent) === null
                        ? "N/A"
                        : `${getAttendance(selectedStudent)}%`}
                    </strong>
                  </div>
                  <div className="sp-attendance-circle">
                    <svg viewBox="0 0 100 100" role="img" aria-label="Attendance progress">
                      <circle className="sp-circle-track" cx="50" cy="50" r="42" />
                      {getAttendance(selectedStudent) !== null && (
                        <circle
                          className="sp-circle-value"
                          cx="50"
                          cy="50"
                          r="42"
                          strokeDasharray={`${2 * Math.PI * 42}`}
                          strokeDashoffset={
                            2 *
                            Math.PI *
                            42 *
                            (1 - getAttendance(selectedStudent) / 100)
                          }
                        />
                      )}
                    </svg>
                    <span>
                      {getAttendance(selectedStudent) === null
                        ? "—"
                        : `${getAttendance(selectedStudent)}%`}
                    </span>
                  </div>
                </div>

                <div className="sp-attendance-track">
                  <span
                    style={{
                      width: `${getAttendance(selectedStudent) ?? 0}%`,
                    }}
                  />
                </div>

                <div className="sp-academic-bottom">
                  <span>Attendance record</span>
                  <span
                    className={`sp-status ${
                      getAttendance(selectedStudent) !== null &&
                      getAttendance(selectedStudent) < 75
                        ? "sp-status-warning"
                        : ""
                    }`}
                  >
                    <i />
                    {getAttendance(selectedStudent) === null
                      ? "Not available"
                      : getAttendance(selectedStudent) < 75
                        ? "Needs attention"
                        : "Good standing"}
                  </span>
                </div>
              </div>

              <div className="sp-note">
                <span>✧</span>
                <p>
                  Subject marks, learning style and study hours will appear
                  here once the corresponding backend data is connected.
                </p>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
