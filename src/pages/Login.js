import React, { useState } from "react";
import { Navigate, Link } from "react-router-dom";

import {
  LockKeyhole,
  Mail,
  Eye,
  EyeOff,
  ArrowLeft,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import "../styles/Login.css";

function Login() {
  const {
    login,
    isAdmin,
    loading,
    authError,
  } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] =
    useState(false);

  const [error, setError] = useState("");
  const [submitting, setSubmitting] =
    useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSubmitting(true);

    try {
      await login(email.trim(), password);
    } catch (error) {
      switch (error.code) {
        case "auth/invalid-credential":
        case "auth/user-not-found":
        case "auth/wrong-password":
          setError("Invalid email or password.");
          break;

        case "auth/too-many-requests":
          setError(
            "Too many attempts. Please try again later."
          );
          break;

        case "auth/network-request-failed":
          setError("Please check your internet connection.");
          break;

        default:
          setError("Login failed. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (!loading && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  return (
    <main className="login-page">
      <div className="login-card">
        <div className="login-icon">
          <LockKeyhole size={30} />
        </div>

        <h1>Admin Login</h1>

        <p className="login-description">
          Sign in to manage your family tree.
        </p>

        {(error || authError) && (
          <div className="login-error" role="alert">
            {error || authError}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">
              Email Address
            </label>

            <div className="input-container">
              <Mail size={18} />

              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">
              Password
            </label>

            <div className="input-container">
              <LockKeyhole size={18} />

              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
                onClick={() =>
                  setShowPassword(!showPassword)
                }
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="login-submit-btn"
            disabled={submitting || loading}
          >
            {submitting || loading
              ? "Please wait..."
              : "Sign In"}
          </button>
        </form>

        <Link to="/" className="back-home">
          <ArrowLeft size={16} />
          Back to Family Tree
        </Link>
      </div>
    </main>
  );
}

export default Login;