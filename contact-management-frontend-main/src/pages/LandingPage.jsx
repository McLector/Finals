// src/pages/LandingPage.jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import heroImage from "../assets/bg-placeholder.avif";

export default function LandingPage() {
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  function handleSubmit(e) {
    e.preventDefault();

    if (form.username === "admin" && form.password === "admin") {
      navigate("/contacts");
    } else {
      setError("Invalid login. Try admin/admin.");
    }
  }

  return (
    <div
      className="landing-page"
      style={{ backgroundImage: `url(${heroImage})` }}
    >
      <div className="landing-hero-overlay"></div>

      <div className="landing-content">
        {/* LEFT TEXT */}
        <div className="landing-vignette">
          <h1 className="landing-vignette-title">
            Welcome to <span className="landing-brand-accent">PeoplePad</span>
          </h1>

          <p className="landing-vignette-text">
            Your people, organized — all in one place. Keep your contacts
            connected, searchable, and ready when you need them.
          </p>
        </div>

        {/* LOGIN CARD */}
        <div className="landing-auth-card">
          <div className="landing-auth-header">
            <h2>Login to your account</h2>
          </div>

          <form className="landing-form" onSubmit={handleSubmit}>
            <div className="landing-field">
              <label>Username</label>
              <input
                value={form.username}
                onChange={(e) =>
                  setForm({ ...form, username: e.target.value })
                }
                placeholder="Enter username"
              />
            </div>

            <div className="landing-field">
              <label>Password</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) =>
                  setForm({ ...form, password: e.target.value })
                }
                placeholder="Enter password"
              />
            </div>

            {error && <div className="landing-error">{error}</div>}

            <button type="submit" className="landing-btn">
              Sign In
            </button>
          </form>

          <div className="landing-footer-text">
            Don&apos;t have an account?{" "}
            <Link to="/signup" className="landing-link">
              Sign up
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
