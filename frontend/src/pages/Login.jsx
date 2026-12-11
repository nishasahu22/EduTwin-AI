// import { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import api from "../services/api";
//
// function Login() {
//
//     const navigate = useNavigate();
//
//     const [email, setEmail] = useState("");
//     const [password, setPassword] = useState("");
//     const [message, setMessage] = useState("");
//
//
// const login = async () => {
//   try {
//     const response = await api.post("/auth/login", {
//       email: email.trim(),
//       password: password,
//     });
//
//     console.log("Login response:", response.data);
//     console.log("Response status:", response.status);
//
//     if (response.data === "Login Successful") {
//       navigate("/dashboard");
//     } else {
//       setMessage(
//         typeof response.data === "string"
//           ? response.data
//           : "Invalid Email or Password"
//       );
//     }
//   } catch (error) {
//     console.error("Login error:", error.response?.data || error.message);
//     console.error("Status:", error.response?.status);
//     setMessage(
//       error.response
//         ? "Login failed. Check credentials or backend response."
//         : "Server se connection nahi ho raha."
//     );
//   }
// };
//
//     return (
//
//         <div className="login-container">
//
//             <div className="login-box">
//
//                 <h1>EduTwin AI</h1>
//
//                 <h3>Student Login</h3>
//
//                 <input
//                     type="email"
//                     placeholder="Enter Email"
//                     value={email}
//                     onChange={(e)=>setEmail(e.target.value)}
//                 />
//
//                 <input
//                     type="password"
//                     placeholder="Enter Password"
//                     value={password}
//                     onChange={(e)=>setPassword(e.target.value)}
//                 />
//
//                 <button onClick={login}>Login</button>
//
//                 <p>{message}</p>
//
//             </div>
//
//         </div>
//
//     );
//
// }
//
// export default Login;


import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.email.trim() || !form.password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/login", {
        email: form.email.trim(),
        password: form.password,
      });

      // Existing Spring Boot login response is preserved.
      const result = response.data;
      const success =
        typeof result === "string"
          ? result.trim() === "Login Successful"
          : result?.message === "Login Successful" ||
            result?.success === true;

      if (!success) {
        setError(
          typeof result === "string"
            ? result
            : result?.message || "Invalid email or password."
        );
        return;
      }

      localStorage.setItem("email", form.email.trim());

      if (typeof result === "object" && result !== null) {
        if (result.token) {
          localStorage.setItem("token", result.token);
        }
        if (result.user) {
          localStorage.setItem("user", JSON.stringify(result.user));
        }
      }

      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        (typeof err.response?.data === "string"
          ? err.response.data
          : "") ||
        "Unable to connect. Please check that the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <div className="login-orb login-orb-one" />
      <div className="login-orb login-orb-two" />

      <section className="login-layout">
        <div className="login-intro">
          <div className="login-brand">
            <span className="login-brand-icon">E</span>
            <span>EduTwin <b>AI</b></span>
          </div>

          <div className="login-intro-content">
            <span className="login-eyebrow">
              YOUR PERSONAL LEARNING COMPANION
            </span>

            <h1>
              Understand your
              <br />
              progress. <span>Shape your future.</span>
            </h1>

            <p>
              One intelligent space to understand academic performance,
              discover learning gaps and plan your next step.
            </p>

            <div className="login-feature-list">
              <div className="login-feature">
                <span>✦</span>
                <div>
                  <strong>AI-powered insights</strong>
                  <small>Discover patterns in your academic progress.</small>
                </div>
              </div>

              <div className="login-feature">
                <span>↗</span>
                <div>
                  <strong>Track your growth</strong>
                  <small>Monitor attendance and subject performance.</small>
                </div>
              </div>

              <div className="login-feature">
                <span>◎</span>
                <div>
                  <strong>Personalized guidance</strong>
                  <small>Turn your progress into actionable next steps.</small>
                </div>
              </div>
            </div>
          </div>

          <p className="login-copyright">
            © 2026 EduTwin AI · Student Digital Twin Platform
          </p>
        </div>

        <div className="login-form-side">
          <form className="login-card" onSubmit={handleSubmit}>
            <div className="login-card-icon">✧</div>

            <span className="login-card-label">WELCOME BACK</span>
            <h2>Sign in to EduTwin</h2>
            <p className="login-card-subtitle">
              Continue your learning journey.
            </p>

            {error && (
              <div className="login-error" role="alert">
                <span>!</span> {error}
              </div>
            )}

            <label htmlFor="email">Email address</label>
            <div className="login-input-wrap">
              <span>✉</span>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="login-password-heading">
              <label htmlFor="password">Password</label>
            </div>

            <div className="login-input-wrap">
              <span>♙</span>
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                autoComplete="current-password"
                value={form.password}
                onChange={handleChange}
                required
              />
              <button
                type="button"
                className="login-show-password"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign in to your account"}
              {!loading && <span>→</span>}
            </button>


                    <p className="login-register-link">
                       Don't have an account? <a href="/register">Create account</a>
                    </p>
            <div className="login-security-note">
              <span>⌑</span>
              Your account is connected to your EduTwin backend.
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}
