import { useAuth } from "../context/useAuth.js";

export function Navbar({ activeView, onNavigate, onLogout, cartCount }) {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <button
          type="button"
          className="brand-btn"
          onClick={() => onNavigate("products")}
        >
          TiendaWeb
        </button>

        <nav className="nav-links" aria-label="Navegación principal">
          <button
            type="button"
            className={`nav-btn ${activeView === "products" ? "active" : ""}`}
            onClick={() => onNavigate("products")}
          >
            Productos
          </button>

          <button
            type="button"
            className={`nav-btn ${activeView === "cart" ? "active" : ""}`}
            onClick={() => onNavigate("cart")}
          >
            Carrito ({cartCount})
          </button>
        </nav>

        <div className="nav-auth">
          {user && (
            <span className="user-info">
              {user.first_name} {user.last_name}
              {user.roles?.length > 0 ? ` (${user.roles[0]})` : ""}
            </span>
          )}
          <button
            type="button"
            className="btn-secondary"
            onClick={onLogout ?? logout}
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    </header>
  );
}
