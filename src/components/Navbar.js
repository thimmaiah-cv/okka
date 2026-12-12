import React from "react";
import { Link } from "react-router-dom";

import "../styles/Navbar.css";
import Logo from "../res/logo_transparent.png";

function Navbar() {
  return (
    <header className="navbar">
      <span>&nbsp;</span>

      <Link to="/" className="navbar-logo">
      <img src={Logo} className="navbar-logo-image" alt="Logo" />
        <span className="navbar-logo-text">ಚೆಟ್ಟಂಗಡ ವಕ್ಕ ವಂಶಾವಳಿ (ಕಿತ್ತ್)</span>
      <img src={Logo} className="navbar-logo-image" alt="Logo" />

      </Link>

      <span>&nbsp;</span>
    </header>
  );
}

export default Navbar;
