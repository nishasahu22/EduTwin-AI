
import { useEffect, useMemo, useRef, useState } from "react";
import api from "../services/api";
import "./StudyPlanner.css";

const SUBJECTS = [
  "Java",
  "Database",
  "Web Development",
  "Mathematics",
  "Python",
  "Other",
];

const getToday = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const emptyForm = {
  subject: "Java",
  customSubject: "",
  studyDate: getToday(),
  durationHours: "1",
};

function StudyPlanner() {
  const email = localStorage.getItem("email") || "";

  const [plans, setPlans] = useState([]);
  const [weeklySummary, setWeeklySummary] = useState(null);
  const [subjectAnalytics, setSubjectAnalytics] = useState([]);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [form, setForm] = useState({ ...emptyForm });
  const [dailyHours, setDailyHours] = useState("3");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedDate, setSelectedDate] = useState(getToday());
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [timerMinutes, setTimerMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  // Actual timer tracking. elapsedSecondsRef tracks only the unsaved session.
  const [actualSeconds, setActualSeconds] = useState(0);
  const [savingSession, setSavingSession] = useState(false);
  const elapsedSecondsRef = useRef(0);
  const timerDateRef = useRef(getToday());
  const savingRef = useRef(false);
  const intervalRef = useRef(null);
  const timerRunningRef = useRef(false);

  const selectedSubject =
    form.subject === "Other"
      ? form.customSubject.trim()
      : form.subject;

  useEffect(() => {
    loadPlans();
  }, []);

  useEffect(() => {
    loadActualStudyTime(selectedDate);
  }, [selectedDate]);

  useEffect(() => {
    loadStudyAnalytics();
  }, [selectedDate, plans]);

  // Keep timer and elapsed seconds in sync.
  useEffect(() => {
    timerRunningRef.current = timerRunning;
  }, [timerRunning]);

  useEffect(() => {
    if (!timerRunning) return undefined;

    intervalRef.current = setInterval(() => {
      elapsedSecondsRef.current += 1;
      setSecondsLeft((previous) => Math.max(0, previous - 1));
      setActualSeconds((previous) => previous + 1);
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [timerRunning]);

  // When countdown reaches zero, stop and save the elapsed session.
  useEffect(() => {
    if (timerRunning && secondsLeft === 0) {
      setTimerRunning(false);
      setMessage("Study timer complete! Saving your study time...");
      saveTimerSession();
    }
  }, [timerRunning, secondsLeft]);

  async function loadPlans() {
    if (!email) {
      setMessage("Please log in to use your study planner.");
      return;
    }

    try {
      const response = await api.get("/study-plans", {
        params: { email },
      });
      setPlans(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Could not load study plans."
      );
    }
  }

  async function loadStudyAnalytics() {
    if (!email) return;

    setAnalyticsLoading(true);

    try {
      const [weeklyResponse, subjectResponse] = await Promise.all([
        api.get("/study-plans/weekly-summary", {
          params: { email, weekStart: selectedDate },
        }),
        api.get("/study-plans/subject-analytics", {
          params: { email },
        }),
      ]);

      setWeeklySummary(weeklyResponse.data || null);
      setSubjectAnalytics(
        Array.isArray(subjectResponse.data) ? subjectResponse.data : []
      );
    } catch (error) {
      console.error("Could not load study analytics:", error);
      setMessage("Could not load study analytics. Please try again.");
    } finally {
      setAnalyticsLoading(false);
    }
  }

  async function loadActualStudyTime(date) {
    if (!email) return;

    try {
      const response = await api.get("/study-sessions/summary", {
        params: { email, date },
      });
      const totalSeconds = Number(response.data?.totalSeconds || 0);
      setActualSeconds(totalSeconds);
    } catch (error) {
      console.error("Could not load actual study time:", error);
    }
  }

  async function saveTimerSession() {
    const seconds = elapsedSecondsRef.current;

    if (seconds <= 0 || savingRef.current || !email) return;

    // Capture this session before sending it to the backend.
    elapsedSecondsRef.current = 0;
    savingRef.current = true;
    setSavingSession(true);

    const sessionDate = timerDateRef.current;
    console.log("Timer session date:", sessionDate);
    console.log("Selected calendar date:", selectedDate);
    console.log("Seconds being saved:", seconds);

    try {
      await api.post(
        "/study-sessions",
        {
          durationSeconds: seconds,
          studyDate: sessionDate,
        },
        { params: { email } }
      );

      setMessage(
        `Study time saved: ${Math.floor(seconds / 60)}m ${seconds % 60}s`
      );
      await loadActualStudyTime(sessionDate);
    } catch (error) {
      // Restore elapsed time if the save failed, so it can be retried.
      elapsedSecondsRef.current += seconds;
      setMessage(
        error.response?.data?.message ||
          "Could not save study time. Please pause and try again."
      );
    } finally {
      savingRef.current = false;
      setSavingSession(false);
    }
  }

  function startTimer() {
    if (!email) {
      setMessage("Please log in first.");
      return;
    }

    if (secondsLeft <= 0 || timerRunning || savingRef.current) return;

    if (elapsedSecondsRef.current === 0) {
      timerDateRef.current = selectedDate;
    }

    setTimerRunning(true);
  }

  async function pauseTimer() {
    setTimerRunning(false);
    await saveTimerSession();
  }

  const selectedDayPlans = useMemo(
    () => plans.filter((plan) => plan.studyDate === selectedDate),
    [plans, selectedDate]
  );

  const totalMinutes = selectedDayPlans.reduce(
    (total, plan) => total + Number(plan.durationMinutes || 0),
    0
  );

  const completedMinutes = selectedDayPlans.reduce(
    (total, plan) =>
      plan.completed ? total + Number(plan.durationMinutes || 0) : total,
    0
  );

  const availableMinutes = Math.max(
    0,
    Number(dailyHours || 0) * 60 - totalMinutes
  );

  const completedCount = plans.filter((plan) => plan.completed).length;
  const pendingCount = plans.length - completedCount;

  const allPlannedMinutes = plans.reduce(
    (total, plan) => total + Number(plan.durationMinutes || 0),
    0
  );

  const progress = totalMinutes
    ? Math.min(100, Math.round((completedMinutes / totalMinutes) * 100))
    : 0;

  const actualHours = Math.floor(actualSeconds / 3600);
  const actualMinutes = Math.floor((actualSeconds % 3600) / 60);
  const actualRemainingSeconds = actualSeconds % 60;
  const actualProgress = totalMinutes
    ? Math.min(100, Math.round((actualSeconds / (totalMinutes * 60)) * 100))
    : 0;

  const filteredPlans = plans
    .filter((plan) =>
      String(plan.subject || "").toLowerCase().includes(search.trim().toLowerCase())
    )
    .filter((plan) => {
      if (statusFilter === "Completed") return plan.completed;
      if (statusFilter === "Pending") return !plan.completed;
      return true;
    })
    .sort((a, b) =>
      String(a.studyDate || "").localeCompare(String(b.studyDate || ""))
    );

  function updateForm(field, value) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  function resetForm() {
    setForm({ ...emptyForm, studyDate: selectedDate });
    setEditingId(null);
  }

  async function addPlan(event) {
    event.preventDefault();
    setMessage("");

    if (!email) {
      setMessage("Please log in first.");
      return;
    }

    const minutes = Math.round(Number(form.durationHours) * 60);

    if (!selectedSubject || selectedSubject.length > 100) {
      setMessage("Please enter a subject name (maximum 100 characters).");
      return;
    }

    if (!form.studyDate || !Number.isFinite(minutes) || minutes < 1 || minutes > 24 * 60) {
      setMessage("Please select a valid date and duration (up to 24 hours).");
      return;
    }

    const dayMinutes = plans
      .filter((plan) => plan.studyDate === form.studyDate && plan.id !== editingId)
      .reduce((total, plan) => total + Number(plan.durationMinutes || 0), 0);

    if (dayMinutes + minutes > Number(dailyHours || 0) * 60) {
      const remaining = Math.max(0, Number(dailyHours || 0) * 60 - dayMinutes);
      setMessage(
        `Selected duration exceeds your daily study limit. Remaining time: ${Math.floor(remaining / 60)}h ${remaining % 60}m.`
      );
      return;
    }

    setLoading(true);
    const savedDate = form.studyDate;
    const wasEditing = editingId !== null;
    const currentEditingId = editingId;

    try {
      const payload = {
        subject: selectedSubject,
        studyDate: form.studyDate,
        durationMinutes: minutes,
      };

      if (wasEditing) {
        await api.put(`/study-plans/${currentEditingId}`, payload, { params: { email } });
        setMessage("Study plan updated successfully!");
      } else {
        await api.post("/study-plans", payload, { params: { email } });
        setMessage("Study plan added successfully!");
      }

      setEditingId(null);
      setForm({ ...emptyForm, studyDate: savedDate });
      setSelectedDate(savedDate);
      await loadPlans();
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          (wasEditing
            ? "Could not update the study plan. Please try again."
            : "Could not add the study plan. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  }

  function startEdit(plan) {
    const knownSubject = SUBJECTS.includes(plan.subject);

    setForm({
      subject: knownSubject ? plan.subject : "Other",
      customSubject: knownSubject ? "" : plan.subject,
      studyDate: plan.studyDate,
      durationHours: String(Number(plan.durationMinutes) / 60),
    });

    setEditingId(plan.id);
    setSelectedDate(plan.studyDate);
    setMessage("Edit your details and save the changes.");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function toggleComplete(plan) {
    if (!email) {
      setMessage("Please log in first.");
      return;
    }

    try {
      await api.put(`/study-plans/${plan.id}/complete`, null, {
        params: { email, completed: !plan.completed },
      });
      setMessage(plan.completed ? "Plan marked as pending." : "Great work! Plan completed.");
      await loadPlans();
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not update the study plan.");
    }
  }

  async function deletePlan(id) {
    if (!window.confirm("Delete this study plan?")) return;

    try {
      await api.delete(`/study-plans/${id}`, { params: { email } });
      if (editingId === id) resetForm();
      setMessage("Study plan deleted successfully!");
      await loadPlans();
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not delete the study plan.");
    }
  }

  async function changeTimerDuration(value) {
    if (timerRunning) {
      setMessage("Pause the timer before changing the duration.");
      return;
    }

    // Save any previously elapsed seconds before resetting the countdown.
    await saveTimerSession();

    const minutes = Number(value);
    setTimerMinutes(minutes);
    setSecondsLeft(minutes * 60);
  }

  async function resetTimer() {
    if (timerRunning) {
      setMessage("Pause the timer before resetting it.");
      return;
    }

    // Preserve the time already studied; only reset countdown.
    await saveTimerSession();
    setSecondsLeft(timerMinutes * 60);
  }

  const timerDisplay = `${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:${String(
    secondsLeft % 60
  ).padStart(2, "0")}`;

  const weekStart = new Date(`${selectedDate}T12:00:00`);
  const dayOffset = (weekStart.getDay() + 6) % 7;
  weekStart.setDate(weekStart.getDate() - dayOffset);

  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + index);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const key = `${year}-${month}-${day}`;

    return {
      key,
      label: date.toLocaleDateString("en-IN", { weekday: "short" }),
      number: date.getDate(),
      count: plans.filter((plan) => plan.studyDate === key).length,
    };
  });

  return (
    <main className="sp-page">
      <header className="sp-header">
        <div>
          <span className="sp-eyebrow">YOUR LEARNING SPACE</span>
          <h1>Study Planner</h1>
          <p>Plan smarter, stay consistent, and track your progress.</p>
        </div>
        <div className="sp-today">
          <span>Selected day</span>
          <strong>
            {new Date(`${selectedDate}T12:00:00`).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </strong>
        </div>
      </header>

      {message && (
        <div className="sp-message" role="status">
          <span>{message}</span>
          <button type="button" aria-label="Dismiss message" onClick={() => setMessage("")}>×</button>
        </div>
      )}

      <section className="sp-stats">
        <article className="sp-stat">
          <span className="sp-stat-icon purple">▤</span>
          <div><p>Total plans</p><strong>{plans.length}</strong></div>
        </article>
        <article className="sp-stat">
          <span className="sp-stat-icon green">✓</span>
          <div><p>Completed</p><strong>{completedCount}</strong></div>
        </article>
        <article className="sp-stat">
          <span className="sp-stat-icon orange">◷</span>
          <div><p>Pending</p><strong>{pendingCount}</strong></div>
        </article>
        <article className="sp-stat">
          <span className="sp-stat-icon blue">◴</span>
          <div>
            <p>Planned time</p>
            <strong>{Math.floor(allPlannedMinutes / 60)}h {allPlannedMinutes % 60}m</strong>
          </div>
        </article>
      </section>

// {/*       <section className="sp-panel sp-week"> */}
// {/*         <div className="sp-section-heading"> */}
// {/*           <div><h2>Weekly calendar</h2> */}
// {/*           <p>Choose a day to view its plans.</p> */}
// {/*           </div> */}
// {/*           <button className="sp-btn sp-btn-light" type="button" onClick={() => setSelectedDate(getToday())}>Today</button> */}
// {/*         </div> */}
// {/*         <div className="sp-week-grid"> */}
// {/*           {weekDays.map((day) => ( */}
// {/*             <button type="button" key={day.key} className={`sp-day ${selectedDate === day.key ? "active" : ""}`} onClick={() => setSelectedDate(day.key)}> */}
// {/*               <span>{day.label}</span><strong>{day.number}</strong> */}
// {/*               <small>{day.count} {day.count === 1 ? "plan" : "plans"}</small> */}
// {/*             </button> */}
// {/*           ))} */}
// {/*         </div> */}
// {/*       </section> */}



<section className="sp-panel sp-week">
  <div className="sp-section-heading">
    <div>
      <h2>Weekly calendar</h2>
      <p>Choose a day to view its plans.</p>
    </div>

    <button
      className="sp-btn sp-btn-light"
      type="button"
      onClick={() => setSelectedDate(getToday())}
    >
      Today
    </button>
  </div>

  <div className="sp-week-grid">
    {weekDays.map((day) => (
      <button
        type="button"
        key={day.key}
        className={`sp-day ${
          selectedDate === day.key ? "active" : ""
        }`}
        onClick={() => setSelectedDate(day.key)}
      >
        <span>{day.label}</span>
        <strong>{day.number}</strong>
        <small>
          {day.count} {day.count === 1 ? "plan" : "plans"}
        </small>
      </button>
    ))}
  </div>
</section>

{/* Weekly Study Summary */}
<section className="sp-panel sp-analytics">
  <div className="sp-section-heading">
    <div>
      <h2>Weekly Study Summary</h2>
      <p>Your study progress for the selected week.</p>
    </div>
    {analyticsLoading && <span>Loading...</span>}
  </div>

  <div className="sp-analytics-grid">
    <article className="sp-analytics-card">
      <span>Total sessions</span>
      <strong>{weeklySummary?.totalSessions ?? 0}</strong>
    </article>

    <article className="sp-analytics-card">
      <span>Completed sessions</span>
      <strong>{weeklySummary?.completedSessions ?? 0}</strong>
    </article>

    <article className="sp-analytics-card">
      <span>Pending sessions</span>
      <strong>{weeklySummary?.pendingSessions ?? 0}</strong>
    </article>

    <article className="sp-analytics-card">
      <span>Time completed</span>
      <strong>
        {Math.floor((weeklySummary?.completedMinutes ?? 0) / 60)}h{" "}
        {(weeklySummary?.completedMinutes ?? 0) % 60}m
      </strong>
    </article>
  </div>

  <div className="sp-section-heading sp-subject-heading">
    <div>
      <h2>Subject-wise Progress</h2>
      <p>Track completed study plans for each subject.</p>
    </div>
  </div>

  {subjectAnalytics.length === 0 ? (
    <p className="sp-analytics-empty">
      No subject analytics available yet. Add a study plan to get started.
    </p>
  ) : (
    <div className="sp-subject-list">
      {subjectAnalytics.map((subject, index) => (
        <article
          className="sp-subject-progress"
          key={`${subject.subject}-${index}`}
        >
          <div className="sp-subject-progress-heading">
            <strong>{subject.subject}</strong>
            <span>{subject.completionPercentage ?? 0}%</span>
          </div>

          <div className="sp-progress-track">
            <div
              className="sp-progress-fill"
              style={{
                width: `${Math.min(
                  100,
                  Math.max(
                    0,
                    Number(subject.completionPercentage) || 0
                  )
                )}%`,
              }}
            />
          </div>

          <small>
            {subject.completedPlans ?? 0} of{" "}
            {subject.totalPlans ?? 0} plans completed ·{" "}
            {subject.plannedMinutes ?? 0} planned minutes
          </small>
        </article>
      ))}
    </div>
  )}
</section>


      <div className="sp-main-grid">
        <section className="sp-panel">
          <div className="sp-section-heading">
            <div>
              <h2>{editingId !== null ? "Edit study plan" : "Create study plan"}</h2>
              <p>Set a subject, date, and realistic duration.</p>
            </div>
          </div>

          <form onSubmit={addPlan} className="sp-form">
            <label>
              Daily available study hours
              <input type="number" min="0.5" max="24" step="0.5" value={dailyHours} onChange={(event) => setDailyHours(event.target.value)} required />
              <small>Remaining on selected day: {Math.floor(availableMinutes / 60)}h {availableMinutes % 60}m</small>
            </label>
            <label>
              Subject
              <select value={form.subject} onChange={(event) => updateForm("subject", event.target.value)}>
                {SUBJECTS.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            {form.subject === "Other" && (
              <label>
                Custom subject name
                <input value={form.customSubject} onChange={(event) => updateForm("customSubject", event.target.value)} maxLength={100} placeholder="Enter subject name" required />
              </label>
            )}
            <label>
              Study date
              <input type="date" value={form.studyDate} onChange={(event) => updateForm("studyDate", event.target.value)} required />
            </label>
            <label>
              Duration in hours
              <input type="number" min="0.25" max="24" step="0.25" value={form.durationHours} onChange={(event) => updateForm("durationHours", event.target.value)} required />
              <small>Example: 0.5 = 30 minutes, 1.5 = 90 minutes.</small>
            </label>
            <div className="sp-form-actions">
              <button className="sp-btn sp-btn-primary" disabled={loading} type="submit">
                {loading ? "Saving..." : editingId !== null ? "Save changes" : "Add study plan"}
              </button>
              {editingId !== null && <button className="sp-btn sp-btn-light" type="button" disabled={loading} onClick={resetForm}>Cancel</button>}
            </div>
          </form>
        </section>

        <div className="sp-right-column">
          <section className="sp-panel sp-progress">
            <div className="sp-section-heading">
              <div><h2>Daily progress</h2><p>For {selectedDate}</p></div>
              <strong className="sp-progress-percent">{progress}%</strong>
            </div>
            <div className="sp-progress-track">
              <div className="sp-progress-fill" style={{ width: `${progress}%` }} />
            </div>
            <div className="sp-progress-details">
              <span>{Math.floor(completedMinutes / 60)}h {completedMinutes % 60}m completed</span>
              <span>{Math.floor(totalMinutes / 60)}h {totalMinutes % 60}m planned</span>
            </div>
            <div className="sp-progress-details">
              <span>Actual study: {actualHours}h {actualMinutes}m {actualRemainingSeconds}s</span>
              <span>Timer progress: {actualProgress}%</span>
            </div>
          </section>

          <section className="sp-panel sp-timer">
            <div className="sp-section-heading">
              <div><h2>Study timer</h2><p>Focus on one session at a time.</p></div>
              <span className="sp-timer-icon">◷</span>
            </div>
            <div className="sp-timer-clock">{timerDisplay}</div>
            <div className="sp-timer-presets">
              {[15, 25, 45, 60].map((minutes) => (
                <button key={minutes} type="button" className={timerMinutes === minutes ? "selected" : ""} onClick={() => changeTimerDuration(minutes)}>
                  {minutes}m
                </button>
              ))}
            </div>
            <div className="sp-timer-actions">
              <button className="sp-btn sp-btn-primary" type="button" disabled={secondsLeft === 0 || savingSession} onClick={() => (timerRunning ? pauseTimer() : startTimer())}>
                {timerRunning ? "Pause" : "Start focus"}
              </button>
              <button className="sp-btn sp-btn-light" type="button" disabled={timerRunning || savingSession} onClick={resetTimer}>Reset</button>
            </div>
            <small className="sp-timer-note">
              {savingSession ? "Saving study time..." : "Actual time tracked: " + actualMinutes + " minutes"}
            </small>
          </section>
        </div>
      </div>

      <section className="sp-panel sp-plans">
        <div className="sp-section-heading sp-plans-heading">
          <div><h2>Your study plans</h2><p>Search, filter, edit, and complete your sessions.</p></div>
          <span className="sp-plan-count">{filteredPlans.length} plans</span>
        </div>
        <div className="sp-filters">
          <input type="search" placeholder="Search subjects..." value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search subjects" />
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by status">
            <option>All</option><option>Pending</option><option>Completed</option>
          </select>
        </div>
        {filteredPlans.length === 0 ? (
          <div className="sp-empty"><span>▤</span><h3>No study plans found</h3><p>Try another search or create a new study plan.</p></div>
        ) : (
          <div className="sp-plan-list">
            {filteredPlans.map((plan) => (
              <article className="sp-plan-row" key={plan.id}>
                <div className={`sp-plan-mark ${plan.completed ? "done" : ""}`}>{plan.completed ? "✓" : "▤"}</div>
                <div className="sp-plan-info">
                  <h3>{plan.subject}</h3>
                  <p>{plan.studyDate} · {Math.floor(Number(plan.durationMinutes || 0) / 60)}h {Number(plan.durationMinutes || 0) % 60}m</p>
                  <span className={`sp-status ${plan.completed ? "complete" : "pending"}`}>{plan.completed ? "Completed" : "Pending"}</span>
                </div>
                <div className="sp-plan-actions">
                  <button className="sp-btn sp-btn-light" type="button" onClick={() => startEdit(plan)}>Edit</button>
                  <button className="sp-btn sp-btn-light" type="button" onClick={() => toggleComplete(plan)}>{plan.completed ? "Undo" : "Complete"}</button>
                  <button className="sp-btn sp-btn-danger" type="button" onClick={() => deletePlan(plan.id)}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default StudyPlanner;
