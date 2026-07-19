import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="navbar">
      <Link to="/" className="brand">
        <span className="brand-mark">§</span> Campus Notes
      </Link>
      <nav className="nav-links">
        <Link to="/">Browse</Link>
        {user && <Link to="/upload">Upload</Link>}
        {user && <Link to="/my-uploads">My uploads</Link>}
        {user?.role === "admin" && <Link to="/admin">Review queue</Link>}
        {user ? (
          <>
            <span className="nav-user">{user.name}</span>
            <button className="btn-ghost" onClick={handleLogout}>Log out</button>
          </>
        ) : (
          <>
            <Link to="/login">Log in</Link>
            <Link to="/register" className="btn-primary-sm">Sign up</Link>
          </>
        )}
      </nav>
    </header>
  );
}
