import { useEffect, useState } from "react";
import {
  addToCartRequest,
  clearCartRequest,
  getCartRequest,
  removeCartItemRequest,
  updateCartItemRequest,
} from "./api/cartApi.js";
import { Navbar } from "./components/Navbar.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { useAuth } from "./context/useAuth.js";
import { AuthPage } from "./pages/AuthPage.jsx";
import { CartPage } from "./pages/CartPage.jsx";
import { ProductsPage } from "./pages/ProductsPage.jsx";
import "./App.css";

function StoreShell() {
  const { isAuthenticated, loading: authLoading, logout } = useAuth();
  const [view, setView] = useState("products");
  const [authNotice, setAuthNotice] = useState("");
  const [cart, setCart] = useState(null);
  const [cartLoading, setCartLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      return undefined;
    }

    let cancelled = false;
    Promise.resolve()
      .then(() => {
        if (!cancelled) setCartLoading(true);
        return getCartRequest();
      })
      .then((data) => {
        if (!cancelled) setCart(data);
      })
      .catch(() => {
        if (!cancelled) setCart(null);
      })
      .finally(() => {
        if (!cancelled) setCartLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  const activeCart = isAuthenticated ? cart : null;

  async function handleAddToCart(productId, quantity) {
    const updatedCart = await addToCartRequest(productId, quantity);
    setCart(updatedCart);
  }

  async function handleUpdateCartItem(itemId, quantity) {
    const updatedCart = await updateCartItemRequest(itemId, quantity);
    setCart(updatedCart);
  }

  async function handleRemoveCartItem(itemId) {
    const updatedCart = await removeCartItemRequest(itemId);
    setCart(updatedCart);
  }

  async function handleClearCart() {
    const updatedCart = await clearCartRequest();
    setCart(updatedCart);
  }

  function handleLogout() {
    logout();
    setCart(null);
    setAuthNotice("");
    setView("products");
  }

  if (authLoading) {
    return (
      <div className="auth-shell">
        <div className="card empty-state">Verificando sesión...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="auth-shell">
        <AuthPage
          notice={authNotice}
          onSuccess={() => {
            setAuthNotice("");
            setView("products");
          }}
        />
      </div>
    );
  }

  return (
    <div className="app-shell">
      <Navbar
        activeView={view}
        onNavigate={setView}
        onLogout={handleLogout}
        cartCount={activeCart?.total_items ?? 0}
      />

      <main className="main-content">
        {view === "cart" ? (
          <CartPage
            cart={activeCart}
            loading={cartLoading}
            onUpdateQuantity={handleUpdateCartItem}
            onRemoveItem={handleRemoveCartItem}
            onClearCart={handleClearCart}
            onGoToProducts={() => setView("products")}
            onGoToAuth={handleLogout}
          />
        ) : (
          <ProductsPage onAddToCart={handleAddToCart} />
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <StoreShell />
    </AuthProvider>
  );
}
