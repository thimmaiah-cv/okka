import React from "react";

import { Link, useNavigate } from "react-router-dom";

import { LockKeyhole, LayoutDashboard, LogOut } from "lucide-react";

import { useAuth } from "../context/AuthContext";

import "../styles/Navbar.css";
import Logo from "../res/logo_transparent.png";

function Navbar() {
  const { isAdmin, logout, loading } = useAuth();

  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await logout();
      navigate("/");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }

  return (
    <header className="navbar">
      <span>&nbsp;</span>

      <Link to="/" className="navbar-logo">
        <img src={Logo} className="navbar-logo-image" alt="Logo" />
        <span className="navbar-logo-text">ಚೆಟ್ಟಂಗಡ ವಕ್ಕ ವಂಶಾವಳಿ (ಕಿತ್ತ್)</span>
        <img src={Logo} className="navbar-logo-image" alt="Logo" />
      </Link>

      {!loading && (
        <div className="navbar-actions">
          {isAdmin ? (
            <>
              <Link to="/admin" className="admin-login-btn">
                <LayoutDashboard size={18} />
                Dashboard
              </Link>

              <button className="logout-btn" onClick={handleLogout}>
                <LogOut size={18} />
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="admin-login-btn">
              <LockKeyhole size={18} />
              Admin Login
            </Link>
          )}
        </div>
      )}
    </header>
  );
}

export default Navbar;
