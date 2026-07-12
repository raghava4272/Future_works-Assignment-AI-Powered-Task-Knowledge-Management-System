import { useNavigate, NavLink } from "react-router-dom";

export default function Layout({ children }) {
  const navigate = useNavigate();
  const role = localStorage.getItem("role");

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const adminLinks = [
    { to: "/admin/analytics", label: "Analytics", icon: "📊" },
    { to: "/admin/upload", label: "Documents", icon: "📄" },
    { to: "/admin/tasks", label: "Tasks", icon: "✅" },
  ];

  const userLinks = [
    { to: "/user/tasks", label: "My Tasks", icon: "✅" },
    { to: "/user/search", label: "Search", icon: "🔍" },
  ];

  const links = role === "admin" ? adminLinks : userLinks;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <svg width="32" height="32" viewBox="0 0 40 40" fill="none">
            <rect width="40" height="40" rx="10" fill="url(#sgrad)"/>
            <defs>
              <linearGradient id="sgrad" x1="0" y1="0" x2="40" y2="40">
                <stop offset="0%" stopColor="#6366f1"/>
                <stop offset="100%" stopColor="#8b5cf6"/>
              </linearGradient>
            </defs>
            <path d="M12 20h16M20 12v16" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
          </svg>
          <span className="sidebar-brand">KnowledgeAI</span>
        </div>

        <div className="sidebar-role-tag">
          <span className={`role-badge ${role === "admin" ? "role-admin" : "role-user"}`}>
            {role === "admin" ? "👑 Admin" : "👤 User"}
          </span>
        </div>

        <nav className="sidebar-nav">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `nav-link ${isActive ? "nav-link-active" : ""}`
              }
            >
              <span className="nav-icon">{link.icon}</span>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <button id="logout-btn" className="logout-btn" onClick={logout}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Sign Out
        </button>
      </aside>

      <main className="main-area">
        {children}
      </main>
    </div>
  );
}
