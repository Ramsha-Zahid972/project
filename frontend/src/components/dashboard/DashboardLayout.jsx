import React from "react";
import { NavLink } from "react-router-dom";
import "../../styles/dashboardShell.css";

const DashboardLayout = ({
  title,
  subtitle,
  menu = [],
  accent = "#2563eb",
  loading = false,
  error = "",
  actions = null,
  children,
}) => {
  return (
    <div className="dashboard-shell" style={{ "--dashboard-accent": accent }}>
      <aside className="dashboard-shell__sidebar">
        <div className="dashboard-shell__sidebar-header">
          <span className="badge">CS Video League</span>
          <h1>Control Center</h1>
        </div>
        <nav className="dashboard-shell__nav">
          {menu.map((item) =>
            item.type === "action" ? (
              <button
                key={item.label}
                className="dashboard-shell__nav-item"
                onClick={item.onClick}
              >
                <span className="icon">{item.icon}</span>
                {item.label}
              </button>
            ) : (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  [
                    "dashboard-shell__nav-item",
                    isActive ? "active" : "",
                  ].join(" ")
                }
              >
                <span className="icon">{item.icon}</span>
                {item.label}
                {item.badge != null && (
                  <span className="pill">{item.badge}</span>
                )}
              </NavLink>
            )
          )}
        </nav>
      </aside>

      <main className="dashboard-shell__content">
        <header className="dashboard-shell__header">
          <div>
            <p className="eyebrow">Competition Workspace</p>
            <h2>{title}</h2>
            {subtitle && <p className="subtitle">{subtitle}</p>}
          </div>
          {actions}
        </header>

        {error && <div className="dashboard-shell__alert error">{error}</div>}

        {loading ? (
          <div className="dashboard-shell__loader">
            <div className="spinner" />
            <p>Loading data...</p>
          </div>
        ) : (
          children
        )}
      </main>
    </div>
  );
};

export default DashboardLayout;

