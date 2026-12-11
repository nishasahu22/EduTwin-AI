
import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../services/api";
import Sidebar from "../components/Sidebar";
import "./Dashboard.css";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
   BarChart,
    Bar,
    Cell,
} from "recharts";

const toArray = (data) => {
  if (Array.isArray(data)) return data;
  return data ? [data] : [];
};

const safeNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

const currentStudentIdIsAvailable = (id) =>
  id !== null && id !== undefined && id !== "";

const getLocalDateKey = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getMonday = (date = new Date()) => {
  const monday = new Date(date);
  monday.setHours(12, 0, 0, 0);
  const day = (monday.getDay() + 6) % 7;
  monday.setDate(monday.getDate() - day);
  return monday;
};

const formatDuration = (seconds) => {
  const safeSeconds = Math.max(0, Math.floor(safeNumber(seconds)));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const remainingSeconds = safeSeconds % 60;

  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${remainingSeconds}s`;
  return `${remainingSeconds}s`;
};

const formatMinutes = (minutes) => {
  const value = Math.max(0, Math.floor(safeNumber(minutes)));
  const hours = Math.floor(value / 60);
  const remaining = value % 60;

  if (hours === 0) return `${remaining} min`;
  if (remaining === 0) return `${hours} hr`;
  return `${hours} hr ${remaining} min`;
};

const formatStudyDate = (dateKey) => {
  if (!dateKey) return "Date not available";

  const date = new Date(`${dateKey}T12:00:00`);

  if (Number.isNaN(date.getTime())) return dateKey;

  return date.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

function MetricCard({ icon, label, value, note, progress, tone }) {
  return (
    <article className="metric-card">
      <div className="metric-card-top">
        <span className={`metric-icon ${tone}`}>{icon}</span>
        <span className="metric-dot">●</span>
      </div>

      <p className="metric-label">{label}</p>
      <h3 className="metric-value">{value}</h3>

      {progress !== undefined && (
        <div className="metric-progress">
          <span
            style={{
              width: `${Math.max(0, Math.min(100, progress))}%`,
            }}
          />
        </div>
      )}

      <p className="metric-note">{note}</p>
    </article>
  );
}

function PerformanceChart({ records }) {
  if (!records.length) {
    return (
      <div className="chart-empty">
        <span>▥</span>
        <p>No performance records available yet.</p>
        <small>Add subject marks to see your chart.</small>
      </div>
    );
  }

  const chartRecords = records.slice(0, 7);

  return (
    <div className="bar-chart">
      <div className="chart-y-labels">
        <span>100</span>
        <span>75</span>
        <span>50</span>
        <span>25</span>
        <span>0</span>
      </div>

      <div className="bar-chart-main">
        <div className="bar-chart-grid">
          {[100, 75, 50, 25, 0].map((value) => (
            <div className="bar-grid-line" key={value}>
              <span />
            </div>
          ))}
        </div>

        <div className="bar-columns">
          {chartRecords.map((record, index) => {
            const marks = Math.max(
              0,
              Math.min(100, safeNumber(record.marks))
            );

            const subject =
              record.subject ||
              record.subjectName ||
              `Subject ${index + 1}`;

            return (
              <div
                className="bar-column"
                key={record.id ?? `${subject}-${index}`}
              >
                <div className="bar-value">{marks}</div>

                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ height: `${marks}%` }}
                    title={`${subject}: ${marks} marks`}
                  />
                </div>

                <span className="bar-subject">{subject}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function TrendChart({ records }) {
  if (!records.length) {
    return (
      <div className="chart-empty trend-empty">
        <span>⌁</span>
        <p>Trend chart needs performance records.</p>
      </div>
    );
  }

  const points = records.slice(0, 7).reverse();
  const width = 460;
  const height = 170;
  const padding = 18;
  const usableWidth = width - padding * 2;
  const usableHeight = height - padding * 2;

  const coordinates = points.map((record, index) => {
    const marks = Math.max(
      0,
      Math.min(100, safeNumber(record.marks))
    );

    const x =
      points.length === 1
        ? width / 2
        : padding + (index / (points.length - 1)) * usableWidth;

    const y = padding + ((100 - marks) / 100) * usableHeight;

    return { x, y, marks };
  });

  const linePoints = coordinates
    .map((point) => `${point.x},${point.y}`)
    .join(" ");

  const areaPoints = [
    `${coordinates[0].x},${height - padding}`,
    ...coordinates.map((point) => `${point.x},${point.y}`),
    `${coordinates[coordinates.length - 1].x},${height - padding}`,
  ].join(" ");

  return (
    <div className="trend-chart">
      <div className="trend-chart-summary">
        <span>Recorded marks</span>
        <strong>
          {(
            points.reduce(
              (sum, item) => sum + safeNumber(item.marks),
              0
            ) / points.length
          ).toFixed(1)}
          <small> average</small>
        </strong>
      </div>

      <svg
        className="trend-svg"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Line chart of recorded performance marks"
      >
        {[0, 25, 50, 75, 100].map((value) => {
          const y =
            padding + ((100 - value) / 100) * usableHeight;

          return (
            <line
              key={value}
              x1={padding}
              x2={width - padding}
              y1={y}
              y2={y}
              className="trend-grid-line"
            />
          );
        })}

        <polygon points={areaPoints} className="trend-area" />

        {points.length > 1 && (
          <polyline points={linePoints} className="trend-line" />
        )}

        {coordinates.map((point, index) => (
          <circle
            key={index}
            cx={point.x}
            cy={point.y}
            r="4.5"
            className="trend-point"
          >
            <title>
              {`${
                points[index].subject ||
                points[index].subjectName ||
                `Subject ${index + 1}`
              }: ${point.marks}`}
            </title>
          </circle>
        ))}
      </svg>

      <div className="trend-legend">
        <span>
          <i /> Recorded marks
        </span>
        <span>
          {points.length} data point
          {points.length === 1 ? "" : "s"}
        </span>
      </div>
    </div>
  );
}

function SubjectRecommendationCard({ subject, index }) {
  const priority = String(subject.priority || "Low").toLowerCase();

  const priorityClass = ["high", "medium", "low"].includes(priority)
    ? priority
    : "low";

  return (
    <article className="next-step">
      <span className="next-step-number">
        {String(index + 1).padStart(2, "0")}
      </span>

      <div>
        <h4>{subject.subject || "Subject"}</h4>

        <p>
          Marks: {safeNumber(subject.marks).toFixed(1)}/100
        </p>

        <p>
          Priority:{" "}
          <strong className={`recommendation-priority ${priorityClass}`}>
            {subject.priority || "Low"}
          </strong>
        </p>

        <p>
          {subject.recommendation ||
            "Continue regular practice and review this subject."}
        </p>

        {subject.studyTask && (
          <div className="subject-study-task">
            <strong>Today's Study Task</strong>
            <p>{subject.studyTask}</p>
          </div>
        )}
      </div>
    </article>
  );
}

/* WEEKLY STUDY PLANNER + AI STUDY PLAN GENERATOR */

function WeeklyStudyPlanner({
  plans,
  summary,
  loading,
  error,
  busy,
  onAddPlan,
  onToggleComplete,
  onDeletePlan,
  onRefresh,
  generatedSuggestions,
  generatingSuggestions,
  generatorError,
  generatorMessage,
  generatorBasis,
  generatorPrediction,
  onGenerateSuggestions,
  onDismissSuggestions,
}) {
  const monday = getMonday();
  const mondayKey = getLocalDateKey(monday);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const sundayKey = getLocalDateKey(sunday);

  const [subject, setSubject] = useState("");
  const [studyDate, setStudyDate] = useState(getLocalDateKey());
  const [durationMinutes, setDurationMinutes] = useState("60");
  const [formError, setFormError] = useState("");
  const [addingSuggestionIndex, setAddingSuggestionIndex] = useState(null);
  const [addedSuggestionKeys, setAddedSuggestionKeys] = useState([]);

  const weekPlans = plans.filter(
    (plan) =>
      plan.studyDate >= mondayKey &&
      plan.studyDate <= sundayKey
  );

  const plannedMinutes = safeNumber(
    summary?.plannedMinutes ??
      weekPlans.reduce(
        (total, plan) => total + safeNumber(plan.durationMinutes),
        0
      )
  );

  const completedMinutes = safeNumber(
    summary?.completedMinutes ??
      weekPlans.reduce(
        (total, plan) =>
          total +
          (plan.completed ? safeNumber(plan.durationMinutes) : 0),
        0
      )
  );

  const completedSessions = weekPlans.filter(
    (plan) => plan.completed
  ).length;

  const pendingSessions = weekPlans.length - completedSessions;

  const sessionCompletionRate =
    weekPlans.length > 0
      ? Math.round((completedSessions / weekPlans.length) * 100)
      : 0;

  const completionPercentage =
    plannedMinutes > 0
      ? Math.min(
          100,
          Math.max(
            0,
            safeNumber(
              summary?.completionPercentage ??
                (completedMinutes / plannedMinutes) * 100
            )
          )
        )
      : 0;

  const formatDay = (dateKey) => formatStudyDate(dateKey);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    if (!subject.trim()) {
      setFormError("Please enter a subject name.");
      return;
    }

    if (studyDate < mondayKey || studyDate > sundayKey) {
      setFormError("Please select a date within the current week.");
      return;
    }

    const duration = Number(durationMinutes);

    if (!Number.isInteger(duration) || duration < 1 || duration > 1440) {
      setFormError("Duration must be between 1 and 1440 minutes.");
      return;
    }

    try {
      await onAddPlan({
        subject: subject.trim(),
        studyDate,
        durationMinutes: duration,
      });

      setSubject("");
      setDurationMinutes("60");
      setFormError("");
    } catch (err) {
      setFormError(
        err.response?.data?.message ||
          err.message ||
          "Could not add the study plan."
      );
    }
  };

  const handleAddSuggestion = async (suggestion, index) => {
    const suggestionKey = `${suggestion.subject}-${suggestion.studyDate}-${index}`;

    if (addedSuggestionKeys.includes(suggestionKey)) return;

    setAddingSuggestionIndex(index);
    setFormError("");

    try {
      if (!suggestion.subject || !suggestion.studyDate) {
        throw new Error("This suggestion is missing its subject or date.");
      }

      const duration = Number(suggestion.durationMinutes);

      if (!Number.isInteger(duration) || duration < 1 || duration > 1440) {
        throw new Error("The suggested study duration is invalid.");
      }

      await onAddPlan({
        subject: String(suggestion.subject).trim(),
        studyDate: suggestion.studyDate,
        durationMinutes: duration,
      });

      setAddedSuggestionKeys((previous) => [
        ...previous,
        suggestionKey,
      ]);
    } catch (err) {
      setFormError(
        err.response?.data?.message ||
          err.message ||
          "Could not add this suggestion to your planner."
      );
    } finally {
      setAddingSuggestionIndex(null);
    }
  };

  return (
    <section
      className="dashboard-ai-section"
      id="weekly-study-planner"
    >
      <div className="dashboard-section-heading">
        <div>
          <span className="section-kicker">PLAN YOUR LEARNING</span>
          <h2>Weekly Study Planner</h2>
          <p>
            Organize your study sessions and track your weekly progress.
          </p>
        </div>

        <button
          type="button"
          className="dashboard-refresh"
          onClick={onRefresh}
          disabled={loading || busy}
        >
          ⟳ Refresh plans
        </button>
      </div>

      {error && (
        <div className="dashboard-alert" role="alert">
          {error}
        </div>
      )}

      {/* AI STUDY PLAN GENERATOR */}

      <article className="dashboard-panel">
        <div className="panel-heading">
          <div>
            <span className="section-kicker">PERSONALIZED PLANNING</span>
            <h3>AI Study Plan Generator</h3>
            <p>
              Generate study suggestions using your recorded subject marks.
            </p>
          </div>

          <span className="panel-icon panel-icon-purple">✧</span>
        </div>

        <div className="ai-disclaimer">
          <span>ⓘ</span>
          Suggestions are generated from the marks and transparent rules
          returned by your Spring Boot backend. Review each suggestion
          before adding it to your planner.
        </div>

        <div style={{ marginTop: "16px" }}>
          <button
            type="button"
            className="hero-button"
            onClick={onGenerateSuggestions}
            disabled={generatingSuggestions || busy}
          >
            {generatingSuggestions
              ? "Generating your plan..."
              : "✧ Generate My Study Plan"}
          </button>
        </div>

        {generatorError && (
          <div
            className="dashboard-alert"
            role="alert"
            style={{ marginTop: "16px" }}
          >
            {generatorError}
          </div>
        )}

        {generatorMessage && !generatorError && (
          <p className="metric-note" style={{ marginTop: "12px" }}>
            {generatorMessage}
          </p>
        )}

        {generatorPrediction && (
          <div className="ai-result-grid" style={{ marginTop: "20px" }}>
            <div className="ai-score-card">
              <div className="ai-score-copy">
                <strong>AI Predicted Marks</strong>
                <h2 style={{ margin: "8px 0" }}>
                  {generatorPrediction.predictedMarks == null
                    ? "Unavailable"
                    : `${safeNumber(
                        generatorPrediction.predictedMarks
                      ).toFixed(1)} / 100`}
                </h2>
                <p>
                  Prediction status: {generatorPrediction.predictionStatus}
                </p>
              </div>
            </div>

            <div className="ai-recommendation-card">
              <div>
                <h4>Overall Academic Risk</h4>
                <p>
                  <strong>{generatorPrediction.riskLevel}</strong>
                </p>
                <p>
                  {generatorPrediction.predictionRecommendation ||
                    "Continue regular study and review your progress."}
                </p>
              </div>
            </div>

            {generatorPrediction.predictionDisclaimer && (
              <div className="ai-disclaimer">
                <span>ⓘ</span>
                {generatorPrediction.predictionDisclaimer}
              </div>
            )}
          </div>
        )}

        {generatedSuggestions.length > 0 && (
          <div style={{ marginTop: "20px" }}>
            <div className="panel-heading">
              <div>
                <h3>Recommended study sessions</h3>
                <p>
                  Your weakest recorded subjects appear first. Add only the
                  sessions you want to follow.
                </p>
              </div>

              <button
                type="button"
                className="dashboard-refresh"
                onClick={onDismissSuggestions}
              >
                Hide suggestions
              </button>
            </div>

            <div className="next-steps-grid">
              {generatedSuggestions.map((suggestion, index) => {
                const priority = String(
                  suggestion.priority || "Low"
                ).toLowerCase();

                const priorityClass = [
                  "high",
                  "medium",
                  "low",
                ].includes(priority)
                  ? priority
                  : "low";

                const suggestionKey = `${suggestion.subject}-${suggestion.studyDate}-${index}`;

                const alreadyAdded =
                  addedSuggestionKeys.includes(suggestionKey);

                return (
                  <article
                    className="next-step"
                    key={suggestionKey}
                  >
                    <span className="next-step-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <div style={{ minWidth: 0, flex: 1 }}>
                      <h4>{suggestion.subject || "Subject"}</h4>

                      <p>
                        Average marks:{" "}
                        {safeNumber(suggestion.averageMarks).toFixed(1)}/100
                      </p>

                      <p>
                        Priority:{" "}
                        <strong
                          className={`recommendation-priority ${priorityClass}`}
                        >
                          {suggestion.priority || "Low"}
                        </strong>
                      </p>

                      <p>{suggestion.task || "Review this subject."}</p>

                      <p>
                        <strong>Study date:</strong>{" "}
                        {formatDay(suggestion.studyDate)}
                      </p>

                      <p>
                        <strong>Duration:</strong>{" "}
                        {formatMinutes(suggestion.durationMinutes)}
                      </p>

                      <button
                        type="button"
                        className="weekly-complete-button"
                        style={{ marginTop: "10px" }}
                        onClick={() =>
                          handleAddSuggestion(suggestion, index)
                        }
                        disabled={
                          busy ||
                          generatingSuggestions ||
                          addingSuggestionIndex !== null ||
                          alreadyAdded
                        }
                      >
                        {alreadyAdded
                          ? "Added to planner ✓"
                          : addingSuggestionIndex === index
                            ? "Adding..."
                            : "＋ Add to Planner"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {generatorBasis && (
              <div className="ai-disclaimer" style={{ marginTop: "16px" }}>
                <span>ⓘ</span>
                {generatorBasis}
              </div>
            )}
          </div>
        )}
      </article>

      {/* MANUAL STUDY PLAN FORM */}

      <article className="dashboard-panel">
        <div className="panel-heading">
          <div>
            <h3>Add a study session manually</h3>
            <p>
              {formatDay(mondayKey)} – {formatDay(sundayKey)}
            </p>
          </div>

          <span className="panel-icon panel-icon-purple">＋</span>
        </div>

        <form className="weekly-plan-form" onSubmit={handleSubmit}>
          <label>
            Subject
            <input
              type="text"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              placeholder="e.g. Java, DBMS, Mathematics"
              maxLength={100}
              required
            />
          </label>

          <label>
            Study date
            <input
              type="date"
              value={studyDate}
              min={mondayKey}
              max={sundayKey}
              onChange={(event) => setStudyDate(event.target.value)}
              required
            />
          </label>

          <label>
            Duration (minutes)
            <input
              type="number"
              value={durationMinutes}
              min="1"
              max="1440"
              onChange={(event) =>
                setDurationMinutes(event.target.value)
              }
              required
            />
          </label>

          <button
            type="submit"
            className="hero-button"
            disabled={busy}
          >
            {busy ? "Saving..." : "+ Add study plan"}
          </button>
        </form>

        {formError && (
          <p className="weekly-form-error" role="alert">
            {formError}
          </p>
        )}
      </article>

      {/* WEEKLY SUMMARY */}

      <section className="dashboard-metrics weekly-summary-metrics">
        <MetricCard
          icon="▦"
          label="Planned this week"
          value={formatMinutes(plannedMinutes)}
          note={`${weekPlans.length} study sessions`}
          tone="metric-blue"
        />

        <MetricCard
          icon="✓"
          label="Completed study time"
          value={formatMinutes(completedMinutes)}
          note={`${completedSessions} completed sessions`}
          tone="metric-green"
        />

        <MetricCard
          icon="◷"
          label="Pending sessions"
          value={pendingSessions}
          note="Sessions remaining"
          tone="metric-orange"
        />

        <MetricCard
          icon="✧"
          label="Weekly completion"
          value={`${Math.round(completionPercentage)}%`}
          note="Based on completed planned minutes"
          progress={completionPercentage}
          tone="metric-purple"
        />

        <MetricCard
          icon="✓"
          label="Session completion rate"
          value={`${sessionCompletionRate}%`}
          note={`${completedSessions} of ${weekPlans.length} sessions completed`}
          progress={sessionCompletionRate}
          tone="metric-green"
        />
      </section>

      {/* WEEKLY SESSIONS */}

      <article className="dashboard-panel">
        <div className="panel-heading">
          <div>
            <h3>This week's sessions</h3>
            <p>Mark a session complete when you finish studying.</p>
          </div>

          <span className="panel-icon">✓</span>
        </div>

        {loading ? (
          <div className="chart-empty">
            <p>Loading weekly study plans...</p>
          </div>
        ) : weekPlans.length === 0 ? (
          <div className="chart-empty">
            <span>▤</span>
            <p>No study plans for this week yet.</p>
            <small>
              Add your first session using the form above.
            </small>
          </div>
        ) : (
          <div className="weekly-plan-list">
            {weekPlans
              .slice()
              .sort(
                (a, b) =>
                  a.studyDate.localeCompare(b.studyDate) ||
                  Number(a.id) - Number(b.id)
              )
              .map((plan) => (
                <div className="weekly-plan-item" key={plan.id}>
                  <div className="weekly-plan-details">
                    <span
                      className={`weekly-status ${
                        plan.completed ? "completed" : "pending"
                      }`}
                    >
                      {plan.completed ? "Completed" : "Pending"}
                    </span>

                    <h4>{plan.subject}</h4>

                    <p>
                      {formatDay(plan.studyDate)} ·{" "}
                      {formatMinutes(plan.durationMinutes)}
                    </p>
                  </div>

                  <div className="weekly-plan-actions">
                    <button
                      type="button"
                      className="weekly-complete-button"
                      onClick={() => onToggleComplete(plan)}
                      disabled={busy}
                    >
                      {plan.completed ? "Undo" : "Mark complete"}
                    </button>

                    <button
                      type="button"
                      className="weekly-delete-button"
                      onClick={() => {
                        if (
                          window.confirm(
                            `Delete the study plan "${plan.subject}"?`
                          )
                        ) {
                          onDeletePlan(plan.id);
                        }
                      }}
                      disabled={busy}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
          </div>
        )}
      </article>
    </section>
  );
}

/* =========================================================
   MAIN DASHBOARD COMPONENT
========================================================= */

export default function Dashboard() {
  const [student, setStudent] = useState(null);
  const [performances, setPerformances] = useState([]);
  const [prediction, setPrediction] = useState(null);

  // Python AI Prediction states (only one declaration)
  const [pythonPrediction, setPythonPrediction] = useState(null);
  const [pythonAILoading, setPythonAILoading] = useState(false);
  const [pythonAIError, setPythonAIError] = useState("");

  // Prediction History states
  const [predictionHistory, setPredictionHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");

  // Actual vs Predicted Marks
  const [studentPerformances, setStudentPerformances] = useState([]);
  const [performanceLoading, setPerformanceLoading] = useState(false);
  const [performanceError, setPerformanceError] = useState("");

  // Prediction Trend Analytics
  const predictionTrendData = useMemo(() => {
    return [...predictionHistory]
      .sort(
        (a, b) =>
          new Date(a.predictionDate) - new Date(b.predictionDate)
      )
      .map((item, index) => ({
        prediction: `Prediction ${index + 1}`,
        date: item.predictionDate,
        predictedMarks: safeNumber(item.predictedMarks),
      }));
  }, [predictionHistory]);

  const latestPrediction =
    predictionTrendData[predictionTrendData.length - 1];

  const previousPrediction =
    predictionTrendData[predictionTrendData.length - 2];

  const marksChange = latestPrediction && previousPrediction
    ? Number(
        (
          latestPrediction.predictedMarks -
          previousPrediction.predictedMarks
        ).toFixed(1)
      )
    : 0;

  const trendStatus =
    !previousPrediction
      ? "Not enough data"
      : marksChange > 0
        ? "Improving"
        : marksChange < 0
          ? "Declining"
          : "Stable";


// Actual vs Predicted Marks Comparison

const actualAverageMarks = useMemo(() => {
  if (!studentPerformances.length) return 0;

  const total = studentPerformances.reduce(
    (sum, item) => sum + safeNumber(item.marks),
    0
  );

  return Number((total / studentPerformances.length).toFixed(1));
}, [studentPerformances]);

const predictedAverageMarks = latestPrediction
  ? safeNumber(latestPrediction.predictedMarks)
  : 0;

const predictionDifference = Number(
  (actualAverageMarks - predictedAverageMarks).toFixed(1)
);

const predictionComparisonData = [
  {
    category: "Actual Marks",
    marks: actualAverageMarks,
  },
  {
    category: "Predicted Marks",
    marks: predictedAverageMarks,
  },
];


// Smart Student Performance Insights

const subjectPerformanceInsights = useMemo(() => {
  const records = studentPerformances
    .map((item) => ({
      subject: item.subject || item.subjectName || "Unknown Subject",
      marks: Number(item.marks),
    }))
    .filter(
      (item) =>
        item.subject !== "Unknown Subject" &&
        Number.isFinite(item.marks)
    );

  if (records.length === 0) {
    return {
      strongestSubject: null,
      weakestSubject: null,
      performanceLevel: "No Data",
      suggestion: "Add subject marks to generate performance insights.",
    };
  }

  const sorted = [...records].sort(
    (a, b) => b.marks - a.marks
  );

  const average =
    records.reduce((sum, item) => sum + item.marks, 0) /
    records.length;

  let performanceLevel = "Needs Improvement";
  let suggestion = "Create a consistent daily study routine.";

  if (average >= 85) {
    performanceLevel = "Excellent";
    suggestion = "Maintain your study routine and practice advanced topics.";
  } else if (average >= 70) {
    performanceLevel = "Good";
    suggestion = "Focus on weaker subjects to improve your overall score.";
  } else if (average >= 50) {
    performanceLevel = "Average";
    suggestion = "Increase revision time and practice subject-wise questions.";
  }

  return {
    strongestSubject: sorted[0],
    weakestSubject: sorted[sorted.length - 1],
    performanceLevel,
    suggestion,
  };
}, [studentPerformances]);




  const [studyRecommendations, setStudyRecommendations] = useState(null);
  const [recommendationsError, setRecommendationsError] = useState("");
  const [recommendationsLoading, setRecommendationsLoading] =
    useState(false);

  const [todayStudySeconds, setTodayStudySeconds] = useState(0);
  const [weekStudySeconds, setWeekStudySeconds] = useState(0);
  const [plannedTodayMinutes, setPlannedTodayMinutes] = useState(0);
  const [studyTimeError, setStudyTimeError] = useState("");

  // Weekly Study Planner states
  const [weeklyPlans, setWeeklyPlans] = useState([]);
  const [weeklySummary, setWeeklySummary] = useState(null);
  const [weeklyPlannerLoading, setWeeklyPlannerLoading] = useState(false);
  const [weeklyPlannerBusy, setWeeklyPlannerBusy] = useState(false);
  const [weeklyPlannerError, setWeeklyPlannerError] = useState("");

  // AI Study Plan Generator states
  const [generatedSuggestions, setGeneratedSuggestions] = useState([]);
  const [generatingSuggestions, setGeneratingSuggestions] = useState(false);
  const [generatorError, setGeneratorError] = useState("");
  const [generatorMessage, setGeneratorMessage] = useState("");
  const [generatorBasis, setGeneratorBasis] = useState("");
  const [generatorPrediction, setGeneratorPrediction] = useState(null);

  // Subject-wise Progress Analytics states
  const [subjectAnalytics, setSubjectAnalytics] = useState([]);
  const [subjectAnalyticsLoading, setSubjectAnalyticsLoading] =
    useState(false);
  const [subjectAnalyticsError, setSubjectAnalyticsError] = useState("");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [studentError, setStudentError] = useState("");

  const [predictionError, setPredictionError] = useState("");

  const [activeSection, setActiveSection] = useState("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const loadRecommendations = useCallback(async (email) => {
    if (!email) {
      setStudyRecommendations(null);
      setRecommendationsError(
        "Please log in again to view recommendations."
      );
      return;
    }

    setRecommendationsLoading(true);

    try {
      const response = await api.get("/recommendations", {
        params: { email },
      });

      setStudyRecommendations(response.data || null);
      setRecommendationsError("");
    } catch (error) {
      console.error("Study recommendations loading error:", error);
      setStudyRecommendations(null);
      setRecommendationsError(
        "Study recommendations could not be loaded. Check the recommendations API."
      );
    } finally {
      setRecommendationsLoading(false);
    }
  }, []);

  const loadStudyTime = useCallback(async (email) => {
    if (!email) {
      setTodayStudySeconds(0);
      setWeekStudySeconds(0);
      setPlannedTodayMinutes(0);
      setStudyTimeError("Please log in again to view study time.");
      return;
    }

    const today = getLocalDateKey();
    const monday = getMonday();

    const weekDates = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);
      return getLocalDateKey(date);
    }).filter((date) => date <= today);

    try {
      const [todayResult, weekResults, plansResult] = await Promise.all([
        api.get("/study-sessions/summary", {
          params: { email, date: today },
        }),

        Promise.all(
          weekDates.map((date) =>
            api.get("/study-sessions/summary", {
              params: { email, date },
            })
          )
        ),

        api.get("/study-plans", { params: { email } }),
      ]);

      console.log(
        "Today's study API:",
        JSON.stringify(todayResult.data, null, 2)
      );

      console.log(
        "Study plans API:",
        JSON.stringify(plansResult.data, null, 2)
      );

      console.log("Today's date key:", today);

      setTodayStudySeconds(
        Math.max(0, safeNumber(todayResult.data?.totalSeconds))
      );

      const weekTotal = weekResults.reduce(
        (total, result) =>
          total + Math.max(0, safeNumber(result.data?.totalSeconds)),
        0
      );

      setWeekStudySeconds(weekTotal);

      const plans = toArray(plansResult.data);

      setPlannedTodayMinutes(
        plans
          .filter((plan) => plan.studyDate === today)
          .reduce(
            (total, plan) =>
              total + Math.max(0, safeNumber(plan.durationMinutes)),
            0
          )
      );

      setStudyTimeError("");
    } catch (error) {
      console.error("Study time loading error:", error);
      setStudyTimeError(
        "Actual study time could not be loaded. Check the study-session API."
      );
    }
  }, []);

  const loadWeeklyPlanner = useCallback(async (email) => {
    if (!email) {
      setWeeklyPlans([]);
      setWeeklySummary(null);
      setWeeklyPlannerError("Please log in again to view study plans.");
      return;
    }

    setWeeklyPlannerLoading(true);

    try {
      const weekStart = getLocalDateKey(getMonday());

      const [plansResponse, summaryResponse] = await Promise.all([
        api.get("/study-plans", { params: { email } }),
        api.get("/study-plans/weekly-summary", {
          params: { email, weekStart },
        }),
      ]);

      setWeeklyPlans(toArray(plansResponse.data));
      setWeeklySummary(summaryResponse.data || null);
      setWeeklyPlannerError("");
    } catch (error) {
      console.error("Weekly planner loading error:", error);
      setWeeklyPlannerError(
        "Weekly study plans could not be loaded. Check the study-plans API."
      );
    } finally {
      setWeeklyPlannerLoading(false);
    }
  }, []);

  const loadSubjectAnalytics = useCallback(async (email) => {
    if (!email) {
      setSubjectAnalytics([]);
      setSubjectAnalyticsError(
        "Please log in again to view subject analytics."
      );
      return;
    }

    setSubjectAnalyticsLoading(true);

    try {
      const response = await api.get(
        "/study-plans/subject-analytics",
        { params: { email } }
      );

      setSubjectAnalytics(toArray(response.data));
      setSubjectAnalyticsError("");
    } catch (error) {
      console.error("Subject analytics loading error:", error);
      setSubjectAnalytics([]);
      setSubjectAnalyticsError(
        "Subject-wise analytics could not be loaded. Check the API."
      );
    } finally {
      setSubjectAnalyticsLoading(false);
    }
  }, []);

  // Generate suggestions from the backend.
  const generateStudyPlan = useCallback(async () => {
    const email = localStorage.getItem("email")?.trim();

    if (!email) {
      setGeneratorError("Please log in again to generate a study plan.");
      return;
    }

    setGeneratingSuggestions(true);
    setGeneratorError("");
    setGeneratorMessage("");
    setGeneratorBasis("");
    setGeneratorPrediction(null);
    setGeneratedSuggestions([]);

    try {
      const response = await api.get("/study-plans/generate", {
        params: { email },
      });

      const suggestions = response.data?.suggestions;

      if (!Array.isArray(suggestions)) {
        throw new Error(
          "The study-plan API returned an unexpected response."
        );
      }

      setGeneratedSuggestions(suggestions);

      setGeneratorPrediction({
        predictedMarks: response.data?.predictedMarks ?? null,
        riskLevel: response.data?.riskLevel ?? "Unknown",
        predictionRecommendation:
          response.data?.predictionRecommendation ?? "",
        predictionStatus: response.data?.predictionStatus ?? "unavailable",
        predictionDisclaimer: response.data?.predictionDisclaimer ?? "",
      });

      setGeneratorMessage(
        response.data?.message ||
          (suggestions.length
            ? "Review your suggestions and add the sessions you want."
            : "No suggestions are available yet. Add valid subject marks first.")
      );

      setGeneratorBasis(response.data?.basis || "");
    } catch (error) {
      console.error("Study plan generation failed:", error);

      setGeneratorError(
        error.response?.data?.message ||
          error.message ||
          "Could not generate your study plan. Please try again."
      );
    } finally {
      setGeneratingSuggestions(false);
    }
  }, []);

  const dismissGeneratedSuggestions = useCallback(() => {
    setGeneratedSuggestions([]);
    setGeneratorError("");
    setGeneratorMessage("");
    setGeneratorBasis("");
    setGeneratorPrediction(null);
  }, []);

  const addWeeklyPlan = useCallback(
    async (planData) => {
      const email = localStorage.getItem("email")?.trim();

      if (!email) {
        throw new Error("Please log in again.");
      }

      setWeeklyPlannerBusy(true);

      try {
        await api.post("/study-plans", planData, {
          params: { email },
        });

        await Promise.all([
          loadWeeklyPlanner(email),
          loadStudyTime(email),
          loadSubjectAnalytics(email),
        ]);
      } catch (error) {
        console.error("Adding study plan failed:", error);
        throw error;
      } finally {
        setWeeklyPlannerBusy(false);
      }
    },
    [loadWeeklyPlanner, loadStudyTime, loadSubjectAnalytics]
  );

  const toggleWeeklyPlan = useCallback(
    async (plan) => {
      const email = localStorage.getItem("email")?.trim();

      if (!email) {
        setWeeklyPlannerError("Please log in again.");
        return;
      }

      setWeeklyPlannerBusy(true);

      try {
        await api.put(`/study-plans/${plan.id}/complete`, null, {
          params: {
            email,
            completed: !plan.completed,
          },
        });

        await Promise.all([
          loadWeeklyPlanner(email),
          loadStudyTime(email),
          loadSubjectAnalytics(email),
        ]);

        setWeeklyPlannerError("");
      } catch (error) {
        console.error("Updating study plan failed:", error);
        setWeeklyPlannerError(
          "Could not update the study session. Check the backend API."
        );
      } finally {
        setWeeklyPlannerBusy(false);
      }
    },
    [loadWeeklyPlanner, loadStudyTime, loadSubjectAnalytics]
  );

  const deleteWeeklyPlan = useCallback(
    async (id) => {
      const email = localStorage.getItem("email")?.trim();

      if (!email) {
        setWeeklyPlannerError("Please log in again.");
        return;
      }

      setWeeklyPlannerBusy(true);

      try {
        await api.delete(`/study-plans/${id}`, {
          params: { email },
        });

        await Promise.all([
          loadWeeklyPlanner(email),
          loadStudyTime(email),
          loadSubjectAnalytics(email),
        ]);

        setWeeklyPlannerError("");
      } catch (error) {
        console.error("Deleting study plan failed:", error);
        setWeeklyPlannerError(
          "Could not delete the study plan. Check the backend API."
        );
      } finally {
        setWeeklyPlannerBusy(false);
      }
    },
    [loadWeeklyPlanner, loadStudyTime, loadSubjectAnalytics]
  );
  const loadPredictionHistory = useCallback(async (studentId) => {
    if (!studentId) {
      setPredictionHistory([]);
      setHistoryError("Student information is not available.");
      return;
    }

    setHistoryLoading(true);
    setHistoryError("");

    try {
      const response = await api.get(
        `/prediction-history/student/${studentId}`
      );

      setPredictionHistory(toArray(response.data));
    } catch (error) {
      console.error("Prediction history loading error:", error);

      setPredictionHistory([]);
      setHistoryError(
        error.response?.data?.message ||
          "Prediction history could not be loaded."
      );
    } finally {
      setHistoryLoading(false);
    }
  }, []);

const loadStudentPerformances = useCallback(async (studentId) => {
  if (!studentId) {
    setStudentPerformances([]);
    return;
  }

  setPerformanceLoading(true);
  setPerformanceError("");

  try {
    const response = await api.get(
      `/performance/student/${studentId}`
    );

    setStudentPerformances(toArray(response.data));
  } catch (error) {
    console.error("Performance loading error:", error);

    setStudentPerformances([]);
    setPerformanceError(
      error.response?.data?.message ||
        "Could not load actual performance."
    );
  } finally {
    setPerformanceLoading(false);
  }
}, []);

  const loadDashboard = useCallback(
    async (manual = false) => {
      if (manual) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const email = localStorage.getItem("email")?.trim();

      try {
        const [studentResult, performanceResult, predictionResult] =
          await Promise.allSettled([
            api.get("/students"),
            api.get("/performance"),
            email
              ? api.get("/prediction", { params: { email } })
              : Promise.reject(new Error("Please log in again.")),
          ]);

        let currentStudent = null;

        if (studentResult.status === "fulfilled") {
          const students = toArray(studentResult.value.data);

          currentStudent =
            students.find(
              (item) =>
                item.email?.trim().toLowerCase() ===
                email?.toLowerCase()
            ) ||
            students.find(
              (item) =>
                item.email == null &&
                item.name === localStorage.getItem("user")
            ) ||
            null;

          setStudent(currentStudent);

          setStudentError(
            currentStudent
              ? ""
              : "No student record was found for your login email."
          );
        } else {
          setStudent(null);
          setStudentError(
            "Student data could not be loaded. Check the backend."
          );
        }

        if (performanceResult.status === "fulfilled") {
          const allRecords = toArray(performanceResult.value.data);

          const hasStudentIdentity = allRecords.some(
            (item) =>
              item.studentId != null ||
              item.student?.id != null ||
              item.studentEmail != null ||
              item.student?.email != null
          );

          const studentRecords = hasStudentIdentity
            ? allRecords.filter((item) => {
                const recordStudentId =
                  item.studentId ?? item.student?.id;

                const recordStudentEmail =
                  item.studentEmail ?? item.student?.email;

                const matchesId =
                  currentStudent &&
                  currentStudentIdIsAvailable(currentStudent.id) &&
                  recordStudentId != null &&
                  String(recordStudentId) ===
                    String(currentStudent.id);

                const matchesEmail =
                  email &&
                  recordStudentEmail &&
                  recordStudentEmail.trim().toLowerCase() ===
                    email.toLowerCase();

                return Boolean(matchesId || matchesEmail);
              })
            : allRecords;

          setPerformances(studentRecords);
          setPerformanceError("");
        } else {
          setPerformances([]);
          setPerformanceError(
            "Performance data could not be loaded. Check the backend."
          );
        }

        if (predictionResult.status === "fulfilled") {
          setPrediction(predictionResult.value.data || null);
          setPredictionError("");
        } else {
          setPrediction(null);
          setPredictionError(
            email
              ? "AI prediction could not be loaded. Check the backend and AI service."
              : "Please log in again to view your prediction."
          );
        }

      await Promise.all([
        loadStudyTime(email),
        loadRecommendations(email),
        loadWeeklyPlanner(email),
        loadSubjectAnalytics(email),
        loadPredictionHistory(currentStudent?.id),
        loadStudentPerformances(currentStudent?.id),
      ]);
      } catch (error) {
        console.error("Dashboard loading error:", error);
        setStudentError(
          "An unexpected error occurred while loading data."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [
      loadStudyTime,
      loadRecommendations,
      loadWeeklyPlanner,
      loadSubjectAnalytics,
      loadPredictionHistory,
      loadStudentPerformances,
    ]
  );

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const attendance = safeNumber(
    student?.attendancePercentage ?? student?.attendance
  );

  const averageMarks = useMemo(() => {
    const validMarks = performances
      .map((item) => item.marks)
      .filter(
        (marks) =>
          marks !== null &&
          marks !== undefined &&
          marks !== "" &&
          Number.isFinite(Number(marks))
      );

    if (!validMarks.length) return 0;

    return (
      validMarks.reduce(
        (total, marks) => total + safeNumber(marks),
        0
      ) / validMarks.length
    );
  }, [performances]);

  // Connect React Dashboard with Python AI Service.
  // This function is placed after averageMarks so it can safely use it.
  const generatePythonPrediction = useCallback(async () => {
    setPythonAILoading(true);
    setPythonAIError("");
    setPythonPrediction(null);

    try {
      const attendanceValue = safeNumber(
        student?.attendancePercentage ?? student?.attendance
      );

      const previousMarksValue = safeNumber(averageMarks);

      const studyHoursValue = Number(
        (weekStudySeconds / 3600 / 7).toFixed(2)
      );

      const requestData = {
        attendance: attendanceValue,
        previous_marks: previousMarksValue,
        study_hours: studyHoursValue,
      };

      console.log("Python AI Request:", requestData);

//       const response = await api.post("/ai/predict", requestData);
const response = await api.post(
  `/ai/predict?studentId=${student.id}`,
  requestData
);

      setPythonPrediction(response.data);
      if (student?.id) {
        await loadPredictionHistory(student.id);
      }

      console.log("Python AI Prediction:", response.data);
    } catch (error) {
      console.error("Python AI Error:", error);

      setPythonAIError(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          error.message ||
          "Python AI prediction failed."
      );
    } finally {
      setPythonAILoading(false);
    }
 }, [student, averageMarks, weekStudySeconds, loadPredictionHistory]);

  const predictedMarks =
    prediction?.predictedMarks == null
      ? null
      : safeNumber(prediction.predictedMarks);

  const riskLevel = prediction?.riskLevel || "Unknown";

  const riskClass = ["low", "medium", "high"].includes(
    riskLevel.toLowerCase()
  )
    ? riskLevel.toLowerCase()
    : "unknown";

  const studentName =
    student?.name || prediction?.studentName || "Student";

  const firstName = studentName.split(" ")[0];

  const actualTodayMinutes = Math.floor(todayStudySeconds / 60);
  const actualTodayHours = Math.floor(actualTodayMinutes / 60);
  const actualTodayRemainderMinutes = actualTodayMinutes % 60;

  const plannedVsActualProgress =
    plannedTodayMinutes > 0
      ? Math.min(
          100,
          Math.round(
            (todayStudySeconds / (plannedTodayMinutes * 60)) * 100
          )
        )
      : 0;

  const navigateSection = (section) => {
    setActiveSection(section);
    setMobileMenuOpen(false);

    document.getElementById(section)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const formattedDate = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date());

  const subjectInsights = toArray(
    studyRecommendations?.subjectInsights
  );

  const recommendationItems = toArray(
    studyRecommendations?.recommendations
  );

  return (
    <div className="dashboard-shell">
      <Sidebar
        active={activeSection}
        onNavigate={navigateSection}
      />

      <main className="dashboard-main">
        {/* TOP BAR */}

        <header className="dashboard-topbar">
          <div className="dashboard-page-heading">
            <p className="dashboard-breadcrumb">
              Workspace / Overview
            </p>

            <h1>Student Dashboard</h1>

            <p className="dashboard-subtitle">
              Track your academic progress and learning journey.
            </p>
          </div>

          <div className="dashboard-topbar-actions">
            <div className="dashboard-date">
              <span>◷</span>
              <span>{formattedDate}</span>
            </div>

            <button
              type="button"
              className="dashboard-refresh"
              onClick={() => loadDashboard(true)}
              disabled={refreshing}
            >
              <span>{refreshing ? "↻" : "⟳"}</span>
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>

            <div className="dashboard-user">
              <div className="dashboard-user-avatar">
                {studentName.charAt(0).toUpperCase()}
              </div>

              <div className="dashboard-user-details">
                <strong>{studentName}</strong>
                <span>Student account</span>
              </div>
            </div>
          </div>
        </header>

        {/* HERO */}

        <section className="dashboard-hero" id="overview">
          <div className="hero-content">
            <span className="hero-pill">
              <i /> YOUR LEARNING OVERVIEW
            </span>

            <h2>
              Welcome back, <span>{firstName}!</span>
            </h2>

            <p>
              Your learning journey, performance insights and next steps —
              all in one place.
            </p>

            <button
              type="button"
              className="hero-button"
              onClick={() => navigateSection("performance")}
            >
              Explore performance <span>→</span>
            </button>
          </div>

          <div className="hero-art" aria-hidden="true">
            <div className="hero-art-orbit orbit-one" />
            <div className="hero-art-orbit orbit-two" />
            <div className="hero-art-center">✦</div>

            <div className="hero-floating-card floating-top">
              <span>✧</span>
              <div>
                <small>Learning</small>
                <strong>In progress</strong>
              </div>
            </div>

            <div className="hero-floating-card floating-bottom">
              <span>↗</span>
              <div>
                <small>Academic growth</small>
                <strong>Keep it up!</strong>
              </div>
            </div>
          </div>
        </section>

        {studentError && (
          <div className="dashboard-alert" role="alert">
            {studentError}
          </div>
        )}

        {/* STUDENT METRICS */}

        <section className="dashboard-metrics" id="profile">
          <MetricCard
            icon="♙"
            label="Student profile"
            value={
              loading
                ? "Loading..."
                : student?.name || prediction?.studentName || "Not available"
            }
            note={student?.email || "Student information"}
            tone="metric-purple"
          />

          <MetricCard
            icon="◷"
            label="Attendance rate"
            value={loading ? "—" : `${attendance.toFixed(1)}%`}
            note="Based on your student record"
            progress={attendance}
            tone="metric-blue"
          />

          <MetricCard
            icon="▥"
            label="Average marks"
            value={loading ? "—" : `${averageMarks.toFixed(1)}%`}
            note={`${performances.length} recorded performance item${
              performances.length === 1 ? "" : "s"
            }`}
            progress={averageMarks}
            tone="metric-green"
          />

          <MetricCard
            icon="✧"
            label="Academic risk"
            value={loading ? "—" : riskLevel}
            note={predictionError || "From available prediction data"}
            tone="metric-orange"
          />
        </section>

        {/* STUDY TIME */}

        <section className="dashboard-section-heading" id="study-time">
          <div>
            <span className="section-kicker">STUDY HABITS</span>
            <h2>Actual study time</h2>
            <p>
              Time recorded by your Study Planner timer. Planned sessions
              and actual timer time are tracked separately.
            </p>
          </div>
        </section>

        <section className="dashboard-metrics study-time-metrics">
          <MetricCard
            icon="◷"
            label="Today's study time"
            value={
              loading
                ? "Loading..."
                : `${actualTodayHours}h ${actualTodayRemainderMinutes}m`
            }
            note={`${todayStudySeconds % 60} seconds beyond full minutes`}
            tone="metric-blue"
          />

          <MetricCard
            icon="▦"
            label="This week's study time"
            value={loading ? "Loading..." : formatDuration(weekStudySeconds)}
            note="Monday through today"
            tone="metric-purple"
          />

          <MetricCard
            icon="▤"
            label="Today's planned time"
            value={`${Math.floor(plannedTodayMinutes / 60)}h ${
              plannedTodayMinutes % 60
            }m`}
            note="Based on today's study plans"
            tone="metric-green"
          />

          <MetricCard
            icon="✓"
            label="Plan time progress"
            value={
              plannedTodayMinutes > 0
                ? `${plannedVsActualProgress}%`
                : "No plan"
            }
            note={
              plannedTodayMinutes > 0
                ? `${formatDuration(todayStudySeconds)} tracked`
                : "Add a plan for today to compare"
            }
            progress={plannedVsActualProgress}
            tone="metric-orange"
          />
        </section>

        {studyTimeError && (
          <div className="dashboard-alert" role="status">
            {studyTimeError}
          </div>
        )}

        {/* PERFORMANCE ANALYTICS */}

        <section className="dashboard-section-heading" id="performance">
          <div>
            <span className="section-kicker">ACADEMIC INSIGHTS</span>
            <h2>Performance analytics</h2>
            <p>
              Explore your recorded marks and academic patterns.
            </p>
          </div>
        </section>

        <section className="dashboard-chart-grid">
          <article className="dashboard-panel performance-panel">
            <div className="panel-heading">
              <div>
                <h3>Subject performance</h3>
                <p>Marks by recorded subject</p>
              </div>

              <span className="panel-icon">▥</span>
            </div>

            {performanceError ? (
              <div className="chart-empty">
                <p>{performanceError}</p>
              </div>
            ) : loading ? (
              <div className="chart-empty">
                <p>Loading performance...</p>
              </div>
            ) : (
              <PerformanceChart records={performances} />
            )}
          </article>

          <article className="dashboard-panel trend-panel">
            <div className="panel-heading">
              <div>
                <h3>Performance trend</h3>
                <p>Recorded marks overview</p>
              </div>

              <span className="panel-icon panel-icon-purple">⌁</span>
            </div>

            {performanceError ? (
              <div className="chart-empty">
                <p>{performanceError}</p>
              </div>
            ) : loading ? (
              <div className="chart-empty">
                <p>Loading trend...</p>
              </div>
            ) : (
              <TrendChart records={performances} />
            )}
          </article>
        </section>

        {/* EXISTING SPRING BOOT AI PREDICTION */}

        <section className="dashboard-ai-section" id="predictions">
          <div className="dashboard-section-heading">
            <div>
              <span className="section-kicker">INTELLIGENT LEARNING</span>
              <h2>AI academic insights</h2>
              <p>
                Your prediction and the recommendation returned by the backend.
              </p>
            </div>
          </div>

          <article className="dashboard-panel ai-panel">
            <div className="ai-panel-heading">
              <div className="ai-symbol">✧</div>

              <div>
                <span className="ai-label">EDUTWIN INTELLIGENCE</span>
                <h3>Academic performance prediction</h3>
                <p>
                  Estimated outcome based on available student data.
                </p>
              </div>

              <span className={`risk-badge risk-${riskClass}`}>
                <i /> {riskLevel} risk
              </span>
            </div>

            {predictionError ? (
              <div className="dashboard-alert">
                {predictionError}
              </div>
            ) : prediction ? (
              <>
                <div className="ai-result-grid">
                  <div className="ai-score-card">
                    <div className="ai-score-ring">
                      <div className="ai-score-inner">
                        <strong>
                          {predictedMarks == null
                            ? "—"
                            : predictedMarks.toFixed(1)}
                        </strong>
                        <span>out of 100</span>
                      </div>
                    </div>

                    <div className="ai-score-copy">
                      <strong>Predicted marks</strong>
                      <p>
                        {predictedMarks == null
                          ? "No predicted score was returned."
                          : "Estimated academic outcome"}
                      </p>
                    </div>
                  </div>

                  <div className="ai-recommendation-card">
                    <span className="recommendation-icon">✦</span>
                    <div>
                      <h4>Personalized recommendation</h4>
                      <p>
                        {prediction.recommendation ||
                          "Continue practising regularly and review your progress."}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="ai-disclaimer">
                  <span>ⓘ</span>
                  Prediction reflects the model or logic currently exposed
                  by your Spring Boot API. Model quality depends on its
                  training data and implementation.
                </div>
              </>
            ) : (
              <div className="chart-empty">
                <p>
                  {loading
                    ? "Loading prediction..."
                    : "Prediction is not available."}
                </p>
              </div>
            )}
          </article>
        </section>

        {/* PYTHON MACHINE LEARNING PREDICTION */}

        <section className="dashboard-ai-section" id="python-ai">
          <div className="dashboard-section-heading">
            <div>
              <span className="section-kicker">MACHINE LEARNING</span>
              <h2>Python AI Prediction</h2>
              <p>
                Academic prediction using your Python Random Forest model.
              </p>
            </div>
          </div>

          <article className="dashboard-panel ai-panel">
            <div className="ai-panel-heading">
              <div className="ai-symbol">✧</div>

              <div>
                <span className="ai-label">PYTHON MACHINE LEARNING</span>
                <h3>AI Academic Prediction</h3>
                <p>
                  Generate a prediction using attendance, previous marks
                  and average daily study hours.
                </p>
              </div>
            </div>

            <div className="ai-disclaimer">
              <span>ⓘ</span>
              This prediction is generated by your connected Python AI
              service through the Spring Boot API.
            </div>

            <button
              type="button"
              className="hero-button"
              style={{ marginTop: "18px" }}
              onClick={generatePythonPrediction}
              disabled={pythonAILoading || loading}
            >
              {pythonAILoading
                ? "Generating Prediction..."
                : "✧ Generate Python AI Prediction"}
            </button>

            {pythonAIError && (
              <div
                className="dashboard-alert"
                role="alert"
                style={{ marginTop: "16px" }}
              >
                {pythonAIError}
              </div>
            )}

            {pythonPrediction && (
              <div className="ai-result-grid" style={{ marginTop: "20px" }}>
                <div className="ai-score-card">
                  <div className="ai-score-copy">
                    <strong>Predicted Marks</strong>

                    <h2 style={{ margin: "8px 0" }}>
                      {pythonPrediction.predictedMarks == null
                        ? "Unavailable"
                        : `${safeNumber(
                            pythonPrediction.predictedMarks
                          ).toFixed(1)} / 100`}
                    </h2>

                    <p>
                      Model:{" "}
                      {pythonPrediction.modelType || "Python AI Model"}
                    </p>
                  </div>
                </div>

                <div className="ai-recommendation-card">
                  <div>
                    <h4>Academic Risk</h4>

                    <p>
                      <strong>
                        {pythonPrediction.riskLevel || "Unknown"}
                      </strong>
                    </p>

                    <h4>AI Recommendation</h4>

                    <p>
                      {pythonPrediction.recommendation ||
                        "Continue regular study and review your progress."}
                    </p>
                  </div>
                </div>

                {pythonPrediction.inputs && (
                  <div className="ai-disclaimer">
                    <span>ⓘ</span>
                    <strong>Input data:</strong>
                    {" "}Attendance: {pythonPrediction.inputs.attendance}%
                    {" "} | Previous Marks:{" "}
                    {pythonPrediction.inputs.previousMarks}
                    {" "} | Study Hours:{" "}
                    {pythonPrediction.inputs.studyHours}
                  </div>
                )}

                {pythonPrediction.disclaimer && (
                  <div className="ai-disclaimer">
                    <span>ⓘ</span>
                    {pythonPrediction.disclaimer}
                  </div>
                )}

{/* ACTUAL ACADEMIC ANALYSIS */}

<div className="ai-recommendation-card">
  <div>
    <h4>Academic Performance Overview</h4>

    <p>
      Average Marks:{" "}
      <strong>
        {safeNumber(pythonPrediction.averageMarks).toFixed(1)}/100
      </strong>
    </p>

    <p>
      Weakest Subject:{" "}
      <strong>
        {pythonPrediction.weakestSubject || "Not available"}
      </strong>
    </p>

    <p>
      Total Subjects:{" "}
      <strong>{pythonPrediction.totalSubjects ?? 0}</strong>
    </p>
  </div>
</div>

{/* SUBJECT-WISE PERFORMANCE */}

<div style={{ marginTop: "20px" }}>
  <h3>Subject-wise AI Analysis</h3>

  {pythonPrediction.subjectAnalysis?.length > 0 ? (
    <div className="next-steps-grid">
      {pythonPrediction.subjectAnalysis.map((item, index) => (
        <article className="next-step" key={`${item.subject}-${index}`}>
          <span className="next-step-number">
            {String(index + 1).padStart(2, "0")}
          </span>

          <div>
            <h4>{item.subject}</h4>

            <p>
              Marks:{" "}
              <strong>{safeNumber(item.marks).toFixed(1)}/100</strong>
            </p>

            <p>
              Performance: <strong>{item.status}</strong>
            </p>
          </div>
        </article>
      ))}
    </div>
  ) : (
    <p>No subject analysis available.</p>
  )}
</div>

{/* SUBJECT-WISE RECOMMENDATIONS */}

<div style={{ marginTop: "20px" }}>
  <h3>Personalized Subject Recommendations</h3>

  {pythonPrediction.subjectRecommendations?.length > 0 ? (
    <div className="next-steps-grid">
      {pythonPrediction.subjectRecommendations.map((item, index) => (
        <article className="next-step" key={index}>
          <span className="next-step-number">
            {String(index + 1).padStart(2, "0")}
          </span>

          <div>
            <p>{item}</p>
          </div>
        </article>
      ))}
    </div>
  ) : (
    <p>No subject recommendations available.</p>
  )}
</div>

              </div>
            )}
          </article>
        </section>

        {/* PREDICTION HISTORY */}

        <section
          className="dashboard-ai-section"
          id="prediction-history"
        >
          <div className="dashboard-section-heading">
            <div>
              <span className="section-kicker">PREDICTION RECORDS</span>
              <h2>Prediction History</h2>
              <p>
                Review your previous AI-generated academic predictions.
              </p>
            </div>

            <button
              type="button"
              className="dashboard-refresh"
              onClick={() => loadPredictionHistory(student?.id)}
              disabled={historyLoading || !student?.id}
            >
              {historyLoading ? "Loading..." : "⟳ Refresh history"}
            </button>
          </div>

          <article className="dashboard-panel">
            {historyError ? (
              <div className="dashboard-alert" role="alert">
                {historyError}
              </div>
            ) : historyLoading && predictionHistory.length === 0 ? (
              <div className="chart-empty">
                <p>Loading prediction history...</p>
              </div>
            ) : predictionHistory.length === 0 ? (
              <div className="chart-empty">
                <span>▤</span>
                <p>No prediction history available yet.</p>
                <small>
                  Generate your first Python AI prediction to see it here.
                </small>
              </div>
            ) : (
              <div style={{ width: "100%", overflowX: "auto" }}>
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    minWidth: "850px",
                  }}
                >
                  <thead>
                    <tr style={{ textAlign: "left" }}>
                      {[
                        "Date",
                        "Predicted Marks",
                        "Attendance",
                        "Previous Marks",
                        "Study Hours",
                        "Risk Level",
                        "Model",
                      ].map((heading) => (
                        <th
                          key={heading}
                          style={{
                            padding: "14px 12px",
                            borderBottom: "1px solid #e5e7eb",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {predictionHistory.map((item) => {
                      const risk = String(
                        item.riskLevel || "Unknown"
                      ).toLowerCase();

                      const riskTone = [
                        "low",
                        "medium",
                        "high",
                      ].includes(risk)
                        ? risk
                        : "unknown";

                      const predictionDate = item.predictionDate
                        ? new Date(item.predictionDate)
                        : null;

                      const formattedPredictionDate =
                        predictionDate &&
                        !Number.isNaN(predictionDate.getTime())
                          ? predictionDate.toLocaleString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "Date unavailable";

                      return (
                        <tr key={item.id}>
                          <td style={{ padding: "14px 12px" }}>
                            {formattedPredictionDate}
                          </td>

                          <td style={{ padding: "14px 12px" }}>
                            <strong>
                              {safeNumber(item.predictedMarks).toFixed(1)}
                            </strong>
                            /100
                          </td>

                          <td style={{ padding: "14px 12px" }}>
                            {safeNumber(item.attendance).toFixed(1)}%
                          </td>

                          <td style={{ padding: "14px 12px" }}>
                            {safeNumber(item.previousMarks).toFixed(1)}
                          </td>

                          <td style={{ padding: "14px 12px" }}>
                            {safeNumber(item.studyHours).toFixed(1)} hrs
                          </td>

                          <td style={{ padding: "14px 12px" }}>
                            <span className={`risk-badge risk-${riskTone}`}>
                              {item.riskLevel || "Unknown"}
                            </span>
                          </td>

                          <td style={{ padding: "14px 12px" }}>
                            {item.modelType || "AI Model"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                <div style={{ padding: "16px 12px" }}>
                  <strong>
                    Total predictions: {predictionHistory.length}
                  </strong>
                </div>
              </div>
            )}
          </article>

          {predictionHistory.length > 0 && (
            <article className="dashboard-panel" style={{ marginTop: "16px" }}>
              <div className="panel-heading">
                <div>
                  <h3>Latest AI recommendation</h3>
                  <p>
                    Recommendation from your most recent prediction.
                  </p>
                </div>
                <span className="panel-icon panel-icon-purple">✧</span>
              </div>

              <p>
                {predictionHistory[0].recommendation ||
                  "No recommendation available for this prediction."}
              </p>
            </article>
          )}
        </section>


{/* PREDICTION TREND ANALYTICS */}

<section
  className="dashboard-ai-section"
  id="prediction-trends"
>
  <div className="dashboard-section-heading">
    <div>
      <span className="section-kicker">LEARNING ANALYTICS</span>
      <h2>AI Prediction Trends</h2>
      <p>Track how your predicted academic marks change over time.</p>
    </div>
  </div>

  <div className="dashboard-grid">
    <article className="dashboard-panel">
      <span className="section-kicker">LATEST PREDICTION</span>
      <h2>
        {latestPrediction
          ? `${latestPrediction.predictedMarks.toFixed(1)}/100`
          : "N/A"}
      </h2>
      <p>Most recent predicted marks</p>
    </article>

    <article className="dashboard-panel">
      <span className="section-kicker">MARKS CHANGE</span>
      <h2>
        {previousPrediction
          ? `${marksChange > 0 ? "+" : ""}${marksChange}`
          : "N/A"}
      </h2>
      <p>Compared with previous prediction</p>
    </article>

    <article className="dashboard-panel">
      <span className="section-kicker">ACADEMIC TREND</span>
      <h2>{trendStatus}</h2>
      <p>Based on consecutive predictions</p>
    </article>
  </div>

  <article className="dashboard-panel">
    <h3>Predicted Marks Progress</h3>

    {predictionTrendData.length < 2 ? (
      <div className="chart-empty">
        <p>Generate at least two predictions to view your trend.</p>
      </div>
    ) : (
      <div style={{ width: "100%", height: "300px" }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={predictionTrendData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="prediction" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="predictedMarks"
              name="Predicted Marks"
              stroke="#6366f1"
              strokeWidth={3}
              dot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    )}
  </article>
</section>

{/* ACTUAL VS PREDICTED MARKS */}

<section
  className="dashboard-ai-section"
  id="actual-vs-predicted"
>
  <div className="dashboard-section-heading">
    <div>
      <span className="section-kicker">PERFORMANCE ANALYTICS</span>
      <h2>Actual vs Predicted Marks</h2>
      <p>
        Compare your actual academic performance with AI predicted marks.
      </p>
    </div>
  </div>

  <div className="dashboard-grid">
    <article className="dashboard-panel">
      <span className="section-kicker">ACTUAL AVERAGE</span>
      <h2>{studentPerformances.length
        ? `${actualAverageMarks}/100`
        : "N/A"}
      </h2>
      <p>Average marks from recorded subjects</p>
    </article>

    <article className="dashboard-panel">
      <span className="section-kicker">AI PREDICTION</span>
      <h2>{latestPrediction
        ? `${predictedAverageMarks.toFixed(1)}/100`
        : "N/A"}
      </h2>
      <p>Latest predicted marks</p>
    </article>

    <article className="dashboard-panel">
      <span className="section-kicker">MARKS DIFFERENCE</span>
      <h2>
        {studentPerformances.length && latestPrediction
          ? `${predictionDifference > 0 ? "+" : ""}${predictionDifference}`
          : "N/A"}
      </h2>
      <p>Actual average minus predicted marks</p>
    </article>
  </div>

  <article className="dashboard-panel">
    <h3>Performance Comparison Chart</h3>

    {studentPerformances.length === 0 || !latestPrediction ? (
      <div className="chart-empty">
        <p>Actual marks and AI prediction are needed to show comparison.</p>
      </div>
    ) : (
      <div style={{ width: "100%", height: "300px" }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={predictionComparisonData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="category" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Legend />
            <Bar
              dataKey="marks"
              name="Marks"
              fill="#6366f1"
              radius={[8, 8, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    )}
  </article>
</section>


        {/* AI STUDY RECOMMENDATIONS */}

        <section
          className="dashboard-ai-section"
          id="study-recommendations"
        >
          <div className="dashboard-section-heading">
            <div>
              <span className="section-kicker">
                PERSONALIZED LEARNING
              </span>

              <h2>AI Study Recommendations</h2>

              <p>
                Subject-wise guidance based on your recorded marks,
                attendance, and study sessions.
              </p>
            </div>

            <button
              type="button"
              className="dashboard-refresh"
              onClick={() =>
                loadRecommendations(localStorage.getItem("email")?.trim())
              }
              disabled={recommendationsLoading}
            >
              {recommendationsLoading
                ? "Loading..."
                : "⟳ Refresh recommendations"}
            </button>
          </div>

          {recommendationsError ? (
            <div className="dashboard-alert" role="alert">
              {recommendationsError}
            </div>
          ) : !studyRecommendations ? (
            <article className="dashboard-panel">
              <div className="chart-empty">
                <p>
                  {recommendationsLoading
                    ? "Loading your study recommendations..."
                    : "No recommendations available yet."}
                </p>
              </div>
            </article>
          ) : (
            <>
              <section className="dashboard-metrics">
                <MetricCard
                  icon="♙"
                  label="Attendance"
                  value={`${safeNumber(
                    studyRecommendations.attendance
                  ).toFixed(1)}%`}
                  note="Recorded attendance"
                  progress={safeNumber(studyRecommendations.attendance)}
                  tone="metric-blue"
                />

                <MetricCard
                  icon="◷"
                  label="Study time (last 7 days)"
                  value={formatDuration(weekStudySeconds)}
                  note="Based on saved study sessions"
                  tone="metric-purple"
                />

                <MetricCard
                  icon="▦"
                  label="Average daily study"
                  value={`${safeNumber(
                    studyRecommendations.averageStudyHoursPerDay
                  ).toFixed(2)} hrs`}
                  note="Average over the last 7 days"
                  tone="metric-green"
                />

                <MetricCard
                  icon="✓"
                  label="Sessions completed"
                  value={`${safeNumber(
                    studyRecommendations.completedWeeklyPlans
                  )} / ${safeNumber(
                    studyRecommendations.totalWeeklyPlans
                  )}`}
                  note={`${safeNumber(
                    studyRecommendations.pendingWeeklyPlans
                  )} sessions pending`}
                  tone="metric-green"
                />

                <MetricCard
                  icon="▦"
                  label="Session completion rate"
                  value={`${safeNumber(
                    studyRecommendations.sessionCompletionRate
                  )}%`}
                  note="Based on completed weekly sessions"
                  progress={safeNumber(
                    studyRecommendations.sessionCompletionRate
                  )}
                  tone="metric-purple"
                />

                <MetricCard
                  icon="◷"
                  label="Planned time completed"
                  value={`${safeNumber(
                    studyRecommendations.completedPlannedMinutes
                  )} / ${safeNumber(
                    studyRecommendations.plannedMinutes
                  )} min`}
                  note="Completed minutes / total planned minutes"
                  progress={
                    safeNumber(studyRecommendations.plannedMinutes) > 0
                      ? Math.min(
                          100,
                          (safeNumber(
                            studyRecommendations.completedPlannedMinutes
                          ) /
                            safeNumber(studyRecommendations.plannedMinutes)) *
                            100
                        )
                      : 0
                  }
                  tone="metric-blue"
                />
              </section>

              <article className="dashboard-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Subject-wise improvement plan</h3>
                    <p>
                      Focus areas identified from your recorded marks.
                    </p>
                  </div>

                  <span className="panel-icon panel-icon-purple">✦</span>
                </div>

                {subjectInsights.length === 0 ? (
                  <div className="chart-empty">
                    <p>No subject marks are available yet.</p>
                    <small>
                      Add performance records to receive subject-wise guidance.
                    </small>
                  </div>
                ) : (
                  <div className="next-steps-grid">
                    {subjectInsights.map((subject, index) => (
                      <SubjectRecommendationCard
                        key={`${subject.subject}-${index}`}
                        subject={subject}
                        index={index}
                      />
                    ))}
                  </div>
                )}
              </article>

              <article className="dashboard-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Your personalized action plan</h3>
                    <p>
                      Practical steps generated from your learning data.
                    </p>
                  </div>

                  <span className="panel-icon">✓</span>
                </div>

                {recommendationItems.length === 0 ? (
                  <p>No action items available yet.</p>
                ) : (
                  <div className="next-steps-grid">
                    {recommendationItems.map((recommendation, index) => (
                      <div className="next-step" key={index}>
                        <span className="next-step-number">
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <div>
                          <h4>Recommended action {index + 1}</h4>
                          <p>{recommendation}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="ai-disclaimer">
                  <span>ⓘ</span>
                  {studyRecommendations.basis ||
                    "Recommendations are based on recorded academic data."}
                </div>
              </article>
            </>
          )}
        </section>

        {/* SUBJECT-WISE PROGRESS ANALYTICS */}

        <section
          className="dashboard-ai-section"
          id="subject-analytics"
        >
          <div className="dashboard-section-heading">
            <div>
              <span className="section-kicker">
                LEARNING ANALYTICS
              </span>

              <h2>Subject-wise Progress</h2>

              <p>
                Track completed study plans, pending sessions,
                and planned study time for each subject.
              </p>
            </div>

            <button
              type="button"
              className="dashboard-refresh"
              onClick={() =>
                loadSubjectAnalytics(
                  localStorage.getItem("email")?.trim()
                )
              }
              disabled={subjectAnalyticsLoading}
            >
              {subjectAnalyticsLoading
                ? "Loading..."
                : "⟳ Refresh analytics"}
            </button>
          </div>

          {subjectAnalyticsError ? (
            <div className="dashboard-alert" role="alert">
              {subjectAnalyticsError}
            </div>
          ) : subjectAnalyticsLoading &&
            subjectAnalytics.length === 0 ? (
            <article className="dashboard-panel">
              <div className="chart-empty">
                <p>Loading subject analytics...</p>
              </div>
            </article>
          ) : subjectAnalytics.length === 0 ? (
            <article className="dashboard-panel">
              <div className="chart-empty">
                <span>▦</span>
                <p>No subject-wise study plans found yet.</p>
                <small>
                  Add study plans in the Weekly Study Planner
                  to see your progress here.
                </small>
              </div>
            </article>
          ) : (
            <div className="dashboard-metrics">
              {subjectAnalytics.map((item, index) => {
                const percentage = Math.max(
                  0,
                  Math.min(
                    100,
                    safeNumber(item.completionPercentage)
                  )
                );

                const plannedMinutes = Math.max(
                  0,
                  safeNumber(item.plannedMinutes)
                );

                const plannedHours = Math.floor(
                  plannedMinutes / 60
                );

                const remainingMinutes = plannedMinutes % 60;

                const totalPlans = safeNumber(item.totalPlans);
                const completedPlans = safeNumber(
                  item.completedPlans
                );

                const pendingPlans =
                  item.pendingPlans !== undefined &&
                  item.pendingPlans !== null
                    ? safeNumber(item.pendingPlans)
                    : Math.max(0, totalPlans - completedPlans);

                return (
                  <article
                    className="metric-card"
                    key={`${item.subject || "subject"}-${index}`}
                  >
                    <div className="metric-card-top">
                      <span className="metric-icon metric-purple">
                        ▦
                      </span>

                      <span className="metric-dot">●</span>
                    </div>

                    <p className="metric-label">
                      {item.subject || "Unnamed subject"}
                    </p>

                    <h3 className="metric-value">
                      {percentage.toFixed(1)}%
                    </h3>

                    <div
                      className="metric-progress"
                      role="progressbar"
                      aria-label={`${item.subject || "Subject"} completion`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={percentage}
                    >
                      <span
                        style={{ width: `${percentage}%` }}
                      />
                    </div>

                    <p className="metric-note">
                      {completedPlans} completed · {pendingPlans} pending
                    </p>

                    <p className="metric-note">
                      Total plans: {totalPlans}
                    </p>

                    <p className="metric-note">
                      Planned time: {plannedHours}h{" "}
                      {remainingMinutes}m
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* WEEKLY STUDY PLANNER */}

        <WeeklyStudyPlanner
          plans={weeklyPlans}
          summary={weeklySummary}
          loading={weeklyPlannerLoading}
          error={weeklyPlannerError}
          generatorPrediction={generatorPrediction}
          busy={weeklyPlannerBusy}
          onAddPlan={addWeeklyPlan}
          onToggleComplete={toggleWeeklyPlan}
          onDeletePlan={deleteWeeklyPlan}
          onRefresh={() =>
            loadWeeklyPlanner(localStorage.getItem("email")?.trim())
          }
          generatedSuggestions={generatedSuggestions}
          generatingSuggestions={generatingSuggestions}
          generatorError={generatorError}
          generatorMessage={generatorMessage}
          generatorBasis={generatorBasis}
          onGenerateSuggestions={generateStudyPlan}
          onDismissSuggestions={dismissGeneratedSuggestions}
        />

        {/* NEXT STEPS */}

        <section
          className="dashboard-panel next-steps-panel"
          id="attendance"
        >
          <div className="panel-heading">
            <div>
              <h3>Your next steps</h3>
              <p>
                Simple actions to support your learning routine.
              </p>
            </div>

            <span className="panel-icon panel-icon-purple">✦</span>
          </div>

          <div className="next-steps-grid">
            <div className="next-step">
              <span className="next-step-number">01</span>
              <div>
                <h4>Practise consistently</h4>
                <p>
                  Review your subjects and work on difficult topics regularly.
                </p>
              </div>
            </div>

            <div className="next-step">
              <span className="next-step-number">02</span>
              <div>
                <h4>Maintain attendance</h4>
                <p>
                  Keep track of attendance to support steady academic progress.
                </p>
              </div>
            </div>

            <div className="next-step">
              <span className="next-step-number">03</span>
              <div>
                <h4>Review your results</h4>
                <p>
                  Use recorded marks and recommendations to plan your revision.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FOOTER */}

        <footer className="dashboard-footer">
          <span>
            <b>EduTwin AI</b> · Student Digital Twin Platform
          </span>

          <span>Learning today, growing tomorrow.</span>
        </footer>
      </main>
    </div>
  );
}
