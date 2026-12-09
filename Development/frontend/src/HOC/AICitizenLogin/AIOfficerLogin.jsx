import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAIAuth } from "../../Context/AIAuthContext";
import "./AICitizenLogin.css";

const AIOfficerLogin = () => {
  const { officerLogin, loading } = useAIAuth();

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
      const profile = await officerLogin({
        mobile_number: mobileNumber,
        password,
      });

      // Optional: restrict access to officer/admin roles.
      if (!["admin", "officer"].includes(
        String(profile.role || "").toLowerCase()
      )) {
        throw new Error("You are not authorized to access the officer portal.");
      }

      const destination =
        location.state?.from?.pathname || "/officer/complaint-queue";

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
          <h1>Officer Portal</h1>
          <p>Access municipal administration and manage complaints</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="ai-login-field">
            <label htmlFor="officer-mobile">MOBILE NUMBER</label>

            <input
              id="officer-mobile"
              type="tel"
              inputMode="numeric"
              autoComplete="username"
              maxLength={10}
              placeholder="10-digit mobile number"
              value={mobileNumber}
              onChange={(e) =>
                setMobileNumber(e.target.value.replace(/\D/g, ""))
              }
              required
            />
          </div>

          <div className="ai-login-field">
            <div className="ai-login-password-label">
              <label htmlFor="officer-password">PASSWORD</label>

              <button
                type="button"
                className="ai-forgot-button"
                onClick={() =>
                  setError(
                    "Please contact the municipal portal administrator for password recovery."
                  )
                }
              >
                Forgot Password?
              </button>
            </div>

            <div className="ai-password-wrap">
              <input
                id="officer-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {error && (
            <div className="ai-login-error" role="alert">
              {error}
            </div>
          )}

          <button
            className="ai-login-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? "Signing In..." : "Officer Sign In"}
          </button>
        </form>

        <Link to="/" className="ai-login-back">
          ← Back to Home
        </Link>
      </section>
    </main>
  );
};

export default AIOfficerLogin;