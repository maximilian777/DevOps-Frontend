import { Link, useNavigate } from "react-router-dom";
import "./navbar.css";

export default function Navbar() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("loggedInUser") || "null");

  function handleLogout() {
    localStorage.removeItem("loggedInUser");
    navigate("/login");
  }

  return (
    <nav className="navbar">
      <Link to="/home" className="navbar-logo">
        Journal System
      </Link>

      <div className="navbar-right">
        {user && (
          <span className="navbar-user">
            {user.username} · {user.role || user.userRole}
          </span>
        )}

        <button className="navbar-logout" onClick={handleLogout}>
          Log out
        </button>
      </div>
    </nav>
  );
}