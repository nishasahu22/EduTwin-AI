
import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../services/api";

export default function Performance() {
  const [student, setStudent] = useState(null);
  const [performances, setPerformances] = useState([]);

  const [subject, setSubject] = useState("");
  const [marks, setMarks] = useState("");
  const [semester, setSemester] = useState("Semester 7");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Load student and their performance records
  const loadPerformance = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const studentResponse = await api.get("/students");
      const students = Array.isArray(studentResponse.data)
        ? studentResponse.data
        : [];

      const savedEmail = localStorage.getItem("email");
      const savedUser = JSON.parse(
        localStorage.getItem("user") || "null"
      );

      const email = savedUser?.email || savedEmail;

      const currentStudent = students.find(
        (item) =>
          email &&
          item.email?.toLowerCase() === email.toLowerCase()
      );

      if (!currentStudent) {
        throw new Error(
          "Student profile nahi mila. Login details check karo."
        );
      }

      setStudent(currentStudent);

      const performanceResponse = await api.get(
        `/performance/student/${currentStudent.id}`
      );

      setPerformances(
        Array.isArray(performanceResponse.data)
          ? performanceResponse.data
          : []
      );
    } catch (err) {
      console.error("Performance loading error:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Performance records load nahi ho paaye."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPerformance();
  }, [loadPerformance]);

  // Calculate average marks
  const averageMarks = useMemo(() => {
    if (performances.length === 0) return 0;

    const total = performances.reduce(
      (sum, item) => sum + Number(item.marks || 0),
      0
    );

    return Number((total / performances.length).toFixed(1));
  }, [performances]);

  // Add new subject marks
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!student) {
      setError("Student profile available nahi hai.");
      return;
    }

    const numericMarks = Number(marks);

    if (!subject.trim()) {
      setError("Subject name enter karo.");
      return;
    }

    if (
      marks.trim() === "" ||
      !Number.isFinite(numericMarks) ||
      numericMarks < 0 ||
      numericMarks > 100
    ) {
      setError("Marks 0 se 100 ke beech enter karo.");
      return;
    }

    setSaving(true);

    try {
      await api.post("/performance", {
        subject: subject.trim(),
        marks: numericMarks,
        semester,
        student: {
          id: student.id,
        },
      });

      setSubject("");
      setMarks("");

      await loadPerformance();

      setMessage("Subject marks successfully saved!");
    } catch (err) {
      console.error("Save performance error:", err);
      setError(
        err.response?.data?.message ||
          "Marks save nahi ho paaye. Backend check karo."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete marks
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this marks record?"
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      await api.delete(`/performance/${id}`);
      setPerformances((previous) =>
        previous.filter((item) => item.id !== id)
      );
      setMessage("Performance record deleted successfully.");
    } catch (err) {
      console.error("Delete performance error:", err);
      setError("Record delete nahi ho paaya.");
    }
  };

  if (loading) {
    return (
      <div className="container-fluid p-4">
        Loading performance records...
      </div>
    );
  }

  return (
    <main className="container-fluid p-4">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <p className="text-primary fw-semibold mb-1">
            EDUTWIN AI / WORKSPACE
          </p>
          <h2 className="mb-1">Academic Performance</h2>
          <p className="text-muted mb-0">
            Add and manage your actual subject marks.
          </p>
        </div>

        <button
          className="btn btn-outline-primary"
          onClick={loadPerformance}
        >
          Refresh Records
        </button>
      </div>

      {student && (
        <div className="alert alert-light border mb-4">
          <strong>Student:</strong> {student.name}
          {" | "}
          <strong>Email:</strong> {student.email}
        </div>
      )}

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {message && (
        <div className="alert alert-success">{message}</div>
      )}

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <p className="text-muted mb-2">Total Records</p>
              <h2>{performances.length}</h2>
              <small className="text-muted">
                Recorded subject marks
              </small>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <p className="text-muted mb-2">Average Marks</p>
              <h2>{averageMarks}/100</h2>
              <small className="text-muted">
                Average of recorded subjects
              </small>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <p className="text-muted mb-2">Student Attendance</p>
              <h2>{student?.attendance ?? "N/A"}{student?.attendance != null ? "%" : ""}</h2>
              <small className="text-muted">
                Current attendance record
              </small>
            </div>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-4">
          <h4 className="mb-3">Add Subject Marks</h4>

          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label">
                  Subject Name
                </label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. DBMS"
                  value={subject}
                  onChange={(event) =>
                    setSubject(event.target.value)
                  }
                  required
                />
              </div>

              <div className="col-md-3">
                <label className="form-label">
                  Actual Marks (0–100)
                </label>
                <input
                  type="number"
                  className="form-control"
                  placeholder="e.g. 85"
                  min="0"
                  max="100"
                  step="0.1"
                  value={marks}
                  onChange={(event) =>
                    setMarks(event.target.value)
                  }
                  required
                />
              </div>

              <div className="col-md-3">
                <label className="form-label">
                  Semester
                </label>
                <select
                  className="form-select"
                  value={semester}
                  onChange={(event) =>
                    setSemester(event.target.value)
                  }
                >
                  {Array.from({ length: 8 }, (_, index) => (
                    <option key={index} value={`Semester ${index + 1}`}>
                      Semester {index + 1}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-2 d-flex align-items-end">
                <button
                  type="submit"
                  className="btn btn-primary w-100"
                  disabled={saving || !student}
                >
                  {saving ? "Saving..." : "Add Marks"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-body p-4">
          <h4 className="mb-3">My Subject Records</h4>

          {performances.length === 0 ? (
            <p className="text-muted mb-0">
              No marks recorded yet. Add your first subject marks above.
            </p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover table-bordered align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Subject</th>
                    <th>Actual Marks</th>
                    <th>Semester</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {performances.map((item) => (
                    <tr key={item.id}>
                      <td>{item.subject}</td>
                      <td>
                        <strong>{item.marks}/100</strong>
                      </td>
                      <td>{item.semester || "N/A"}</td>
                      <td>
                        <button
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => handleDelete(item.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
