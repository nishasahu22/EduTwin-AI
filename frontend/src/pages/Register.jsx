//
// import { useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import api from "../services/api";
//
// export default function Register() {
//   const navigate = useNavigate();
//   const [form, setForm] = useState({
//     name: "",
//     email: "",
//     password: "",
//   });
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);
//
//   const handleChange = (e) => {
//     setForm({ ...form, [e.target.name]: e.target.value });
//     setError("");
//   };
//
//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError("");
//
//     if (!form.name.trim() || !form.email.trim() || !form.password) {
//       setError("Please fill in all fields.");
//       return;
//     }
//
//     try {
//       setLoading(true);
//
//       await api.post("/auth/register", {
//         name: form.name.trim(),
//         email: form.email.trim().toLowerCase(),
//         password: form.password,
//         role: "STUDENT",
//       });
//
//       alert("Registration successful! Please sign in.");
//       navigate("/");
//     } catch (err) {
//       setError(
//         typeof err.response?.data === "string"
//           ? err.response.data
//           : err.response?.data?.message ||
//             "Registration failed. Check the backend console."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };
//
//   return (
//     <main style={{
//       minHeight: "100vh",
//       display: "grid",
//       placeItems: "center",
//       background: "#f3f5fb",
//       padding: "24px",
//       fontFamily: "Arial, sans-serif"
//     }}>
//       <form onSubmit={handleSubmit} style={{
//         width: "100%",
//         maxWidth: "420px",
//         background: "#fff",
//         padding: "32px",
//         borderRadius: "16px",
//         boxShadow: "0 10px 35px rgba(0,0,0,0.08)"
//       }}>
//         <h1>Join EduTwin AI</h1>
//         <p>Create your student account.</p>
//
//         {error && (
//           <p role="alert" style={{ color: "crimson" }}>
//             {error}
//           </p>
//         )}
//
//         <label htmlFor="name">Full name</label>
//         <input
//           id="name"
//           name="name"
//           value={form.name}
//           onChange={handleChange}
//           required
//           autoComplete="name"
//           style={inputStyle}
//         />
//
//         <label htmlFor="register-email">Email address</label>
//         <input
//           id="register-email"
//           name="email"
//           type="email"
//           value={form.email}
//           onChange={handleChange}
//           required
//           autoComplete="email"
//           style={inputStyle}
//         />
//
//         <label htmlFor="register-password">Password</label>
//         <input
//           id="register-password"
//           name="password"
//           type="password"
//           value={form.password}
//           onChange={handleChange}
//           required
//           minLength={8}
//           autoComplete="new-password"
//           style={inputStyle}
//         />
//
//         <button type="submit" disabled={loading} style={buttonStyle}>
//           {loading ? "Creating account..." : "Create account"}
//         </button>
//
//         <p style={{ textAlign: "center", marginTop: "20px" }}>
//           Already have an account? <Link to="/">Sign in</Link>
//         </p>
//       </form>
//     </main>
//   );
// }
//
// const inputStyle = {
//   display: "block",
//   boxSizing: "border-box",
//   width: "100%",
//   padding: "12px",
//   margin: "8px 0 18px",
//   border: "1px solid #d5d9e2",
//   borderRadius: "8px",
// };
//
// const buttonStyle = {
//   width: "100%",
//   padding: "13px",
//   marginTop: "8px",
//   border: "none",
//   borderRadius: "8px",
//   background: "#5145cd",
//   color: "#fff",
//   fontSize: "16px",
//   cursor: "pointer",
// };


import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import "./Register.css";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await api.post("/auth/register", {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: "STUDENT",
      });

      alert("Account created successfully! Please sign in.");
      navigate("/");
    } catch (err) {
      const data = err.response?.data;
      setError(
        typeof data === "string"
          ? data
          : data?.message || "Unable to create account. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="register-page">
      <div className="register-orb register-orb-one" />
      <div className="register-orb register-orb-two" />

      <section className="register-layout">
        <div className="register-intro">
          <Link to="/" className="register-brand">
            <span className="register-brand-icon">E</span>
            <span>EduTwin <b>AI</b></span>
          </Link>

          <div className="register-intro-content">
            <span className="register-eyebrow">
              YOUR PERSONAL LEARNING COMPANION
            </span>

            <h1>
              Your future starts
              <br />
              <span>with one step.</span>
            </h1>

            <p>
              Create your account and discover a smarter way to understand
              your academic progress, improve your skills and reach your goals.
            </p>

            <div className="register-feature-list">
              <div className="register-feature">
                <span>✦</span>
                <div>
                  <strong>Personalized learning</strong>
                  <small>Get insights tailored to your learning journey.</small>
                </div>
              </div>

              <div className="register-feature">
                <span>↗</span>
                <div>
                  <strong>Track your progress</strong>
                  <small>Keep your academic performance in focus.</small>
                </div>
              </div>

              <div className="register-feature">
                <span>◎</span>
                <div>
                  <strong>AI-powered guidance</strong>
                  <small>Discover opportunities to improve every day.</small>
                </div>
              </div>
            </div>
          </div>

          <p className="register-copyright">
            © 2026 EduTwin AI · Student Digital Twin Platform
          </p>
        </div>

        <div className="register-form-side">
          <form className="register-card" onSubmit={handleSubmit}>
            <div className="register-card-icon">✧</div>

            <span className="register-card-label">GET STARTED</span>
            <h2>Create your account</h2>
            <p className="register-card-subtitle">
              Join EduTwin and start your learning journey.
            </p>

            {error && (
              <div className="register-error" role="alert">
                <span>!</span>
                {error}
              </div>
            )}

            <label htmlFor="register-name">Full name</label>
            <div className="register-input-wrap">
              <span>♙</span>
              <input
                id="register-name"
                name="name"
                type="text"
                placeholder="Enter your full name"
                autoComplete="name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <label htmlFor="register-email">Email address</label>
            <div className="register-input-wrap">
              <span>✉</span>
              <input
                id="register-email"
                name="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <label htmlFor="register-password">Password</label>
            <div className="register-input-wrap">
              <span>♙</span>
              <input
                id="register-password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                autoComplete="new-password"
                minLength={6}
                value={form.password}
                onChange={handleChange}
                required
              />
              <button
                type="button"
                className="register-show-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <label htmlFor="register-confirm-password">
              Confirm password
            </label>
            <div className="register-input-wrap">
              <span>♙</span>
              <input
                id="register-confirm-password"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                placeholder="Enter password again"
                autoComplete="new-password"
                value={form.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>

            <button
              type="submit"
              className="register-submit"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Create your account"}
              {!loading && <span>→</span>}
            </button>

            <p className="register-login-link">
              Already have an account? <Link to="/">Sign in</Link>
            </p>

            <div className="register-security-note">
              <span>⌑</span>
              Your learning journey starts here.
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}
