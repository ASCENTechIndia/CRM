import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAIAuth } from "../../Context/AIAuthContext";
import "./AICitizenLogin.css";

const AICitizenLogin = () => {
  const { login, loading } = useAIAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileNumber, setMobileNumber] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!/^[0-9]{10}$/.test(mobileNumber)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (!password.trim()) {
      setError("Please enter your password.");
      return;
    }

    try {
      await login({ mobile_number: mobileNumber, password });
      const destination = location.state?.from?.pathname || "/citizen/dashboard-ai";
      navigate(destination, { replace: true });
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.response?.data?.detail ||
        err?.message ||
        "Unable to sign in. Please check your details and try again."
      );
    }
  };

  return (
    <main className="ai-login-page">
      <section className="ai-login-card">
        <div className="ai-login-brand">
          <div className="ai-login-logo">CP</div>
          <h1>Citizen Portal</h1>
          <p>Access civic services &amp; track complaints</p>
        </div>

        <div className="ai-login-tabs" aria-label="Authentication options">
          <span className="active">Sign In</span>
          <span className="disabled" title="Registration is not configured yet">Register</span>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="ai-login-field">
            <label htmlFor="ai-mobile">MOBILE NUMBER</label>
            <input
              id="ai-mobile"
              type="tel"
              inputMode="numeric"
              autoComplete="username"
              maxLength={10}
              placeholder="10-digit mobile number"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ""))}
              required
            />
          </div>

          <div className="ai-login-field">
            <div className="ai-login-password-label">
              <label htmlFor="ai-password">PASSWORD</label>
              <button type="button" className="ai-forgot-button" onClick={() => setError("Please contact the municipal portal administrator for password recovery.")}>
                Forgot Password?
              </button>
            </div>
            <div className="ai-password-wrap">
              <input
                id="ai-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button type="button" onClick={() => setShowPassword((value) => !value)}>
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {error && <div className="ai-login-error" role="alert">{error}</div>}

          <button className="ai-login-submit" type="submit" disabled={loading}>
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <Link to="/" className="ai-login-back">← Back to Home</Link>
      </section>
    </main>
  );
};

export default AICitizenLogin;
