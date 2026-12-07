import { useState } from "react";
import { useAuth } from "../context/useAuth.js";

function formatCurrency(value) {
  return new Intl.NumberFormat("es-HN", {
    style: "currency",
    currency: "HNL",
    minimumFractionDigits: 2,
  }).format(Number(value ?? 0));
}

export function CartPage({
  cart,
  loading,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onGoToProducts,
  onGoToAuth,
}) {
  const { isAuthenticated } = useAuth();
  const [busyItemId, setBusyItemId] = useState(null);
  const [clearing, setClearing] = useState(false);
  const [error, setError] = useState("");

  if (!isAuthenticated) {
    return (
      <section className="page-section">
        <div className="card empty-state">
          <h1>Tu Carrito de Compras</h1>
          <p className="muted">
            Inicia sesión para consultar y administrar los productos guardados en tu carrito.
          </p>
          <div className="empty-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={onGoToAuth}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={onGoToProducts}
            >
              Ver catálogo
            </button>
          </div>
        </div>
      </section>
    );
  }

  async function handleQtyChange(item, nextQty) {
    setError("");
    setBusyItemId(item.id_detalle_carrito);
    try {
      if (nextQty <= 0) {
        await onRemoveItem(item.id_detalle_carrito);
      } else {
        await onUpdateQuantity(item.id_detalle_carrito, nextQty);
      }
    } catch (err) {
      setError(err.message || "No se pudo actualizar la cantidad");
    } finally {
      setBusyItemId(null);
    }
  }

  async function handleRemove(itemId) {
    setError("");
    setBusyItemId(itemId);
    try {
      await onRemoveItem(itemId);
    } catch (err) {
      setError(err.message || "No se pudo quitar el producto");
    } finally {
      setBusyItemId(null);
    }
  }

  async function handleClear() {
    setError("");
    setClearing(true);
    try {
      await onClearCart();
    } catch (err) {
      setError(err.message || "No se pudo vaciar el carrito");
    } finally {
      setClearing(false);
    }
  }

  const items = cart?.items ?? [];

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <h1>Tu Carrito</h1>
          <p className="muted">
            Revisa las cantidades antes de continuar con tu compra.
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            className="btn-danger"
            disabled={clearing}
            onClick={handleClear}
          >
            {clearing ? "Vaciando..." : "Vaciar carrito"}
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="card empty-state">Cargando carrito...</div>
      ) : items.length === 0 ? (
        <div className="card empty-state">
          <h2>Tu carrito está vacío</h2>
          <p className="muted">
            Agrega productos desde el catálogo para verlos aquí.
          </p>
          <div className="empty-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={onGoToProducts}
            >
              Explorar productos
            </button>
          </div>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {items.map((item) => {
              const isBusy = busyItemId === item.id_detalle_carrito;
              const maxStock = item.producto?.stock ?? 99;

              return (
                <article
                  key={item.id_detalle_carrito}
                  className="card cart-item"
                >
                  <div className="cart-item-info">
                    <span className="category-chip">
                      {item.producto?.categoria || "Producto"}
                    </span>
                    <h3>{item.producto?.nombre}</h3>
                    <p className="muted">
                      {item.cantidad} × {formatCurrency(item.precio_unitario)} ={" "}
                      <strong>{formatCurrency(item.subtotal)}</strong>
                    </p>
                  </div>

                  <div className="cart-item-controls">
                    <div className="stepper">
                      <button
                        type="button"
                        className="btn-secondary btn-sm"
                        disabled={isBusy}
                        onClick={() => handleQtyChange(item, item.cantidad - 1)}
                        aria-label="Disminuir cantidad"
                      >
                        -
                      </button>
                      <span className="stepper-value">{item.cantidad}</span>
                      <button
                        type="button"
                        className="btn-secondary btn-sm"
                        disabled={isBusy || item.cantidad >= maxStock}
                        onClick={() => handleQtyChange(item, item.cantidad + 1)}
                        aria-label="Aumentar cantidad"
                      >
                        +
                      </button>
                    </div>

                    <div className="cart-subtotal">
                      {formatCurrency(item.subtotal)}
                    </div>

                    <button
                      type="button"
                      className="btn-danger btn-sm"
                      disabled={isBusy}
                      onClick={() => handleRemove(item.id_detalle_carrito)}
                    >
                      Eliminar
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <aside className="card cart-summary">
            <h2>Factura del carrito</h2>
            <div className="summary-row">
              <span>Artículos (unidades)</span>
              <strong>{cart?.total_items ?? 0}</strong>
            </div>
            <div className="summary-row">
              <span>Subtotal</span>
              <strong>{formatCurrency(cart?.subtotal ?? 0)}</strong>
            </div>
            <div className="summary-row">
              <span>ISV (15%)</span>
              <strong>{formatCurrency(cart?.impuesto ?? 0)}</strong>
            </div>
            <div className="summary-row">
              <span>Promedio por artículo</span>
              <strong>
                {formatCurrency(cart?.costo_promedio_por_articulo ?? 0)}
              </strong>
            </div>
            <div className="summary-row summary-total">
              <span>Total a pagar</span>
              <strong>{formatCurrency(cart?.total ?? 0)}</strong>
            </div>
            <button
              type="button"
              className="btn-secondary btn-full"
              onClick={onGoToProducts}
            >
              Seguir comprando
            </button>
          </aside>
        </div>
      )}
    </section>
  );
}
