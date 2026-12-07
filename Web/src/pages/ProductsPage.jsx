import { useCallback, useEffect, useState } from "react";
import {
  createCategoryRequest,
  deleteCategoryRequest,
  listCategoriesApiRequest,
  updateCategoryRequest,
} from "../api/categoryApi.js";
import {
  createProductRequest,
  deleteProductRequest,
  getProductByIdRequest,
  listCategoriesRequest,
  listProductsRequest,
  updateProductRequest,
} from "../api/productApi.js";
import { useAuth } from "../context/useAuth.js";

const EMPTY_FORM = {
  id_categoria: "",
  nombre: "",
  descripcion: "",
  precio: "",
  stock: "0",
  imagen: "",
  estado: true,
};

const EMPTY_CATEGORY_FORM = {
  nombre: "",
  descripcion: "",
  estado: true,
};

function formatCurrency(value) {
  return new Intl.NumberFormat("es-HN", {
    style: "currency",
    currency: "HNL",
    minimumFractionDigits: 2,
  }).format(Number(value ?? 0));
}

export function ProductsPage({ onAddToCart }) {
  const { hasPermission } = useAuth();
  const canCreate = hasPermission("products.create");
  const canUpdate = hasPermission("products.update");
  const canDelete = hasPermission("products.delete");
  const isAdminCatalog = canCreate || canUpdate || canDelete;

  const canCreateCategory = hasPermission("categories.create");
  const canUpdateCategory = hasPermission("categories.update");
  const canDeleteCategory = hasPermission("categories.delete");
  const canManageCategories =
    canCreateCategory || canUpdateCategory || canDeleteCategory;

  const [categories, setCategories] = useState([]);
  const [adminCategories, setAdminCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [includeInactive, setIncludeInactive] = useState(false);
  const [quantities, setQuantities] = useState({});
  const [loading, setLoading] = useState(true);
  const [busyProductId, setBusyProductId] = useState(null);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [savingProduct, setSavingProduct] = useState(false);

  const [showCategoriesPanel, setShowCategoriesPanel] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [categoryForm, setCategoryForm] = useState(EMPTY_CATEGORY_FORM);
  const [savingCategory, setSavingCategory] = useState(false);
  const [busyCategoryId, setBusyCategoryId] = useState(null);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    try {
      const [cats, prodRes, allCats] = await Promise.all([
        listCategoriesRequest(),
        listProductsRequest({
          search,
          categoryId: selectedCategory || undefined,
          includeInactive: isAdminCatalog && includeInactive,
          limit: 50,
        }),
        canManageCategories
          ? listCategoriesApiRequest({ includeInactive: true })
          : Promise.resolve([]),
      ]);
      setCategories(cats ?? []);
      setProducts(prodRes?.items ?? []);
      setAdminCategories(allCats ?? []);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "No se pudieron cargar los productos",
      });
    } finally {
      setLoading(false);
    }
  }, [search, selectedCategory, includeInactive, isAdminCatalog, canManageCategories]);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      listCategoriesRequest(),
      listProductsRequest({
        search,
        categoryId: selectedCategory || undefined,
        includeInactive: isAdminCatalog && includeInactive,
        limit: 50,
      }),
      canManageCategories
        ? listCategoriesApiRequest({ includeInactive: true })
        : Promise.resolve([]),
    ])
      .then(([cats, prodRes, allCats]) => {
        if (!cancelled) {
          setCategories(cats ?? []);
          setProducts(prodRes?.items ?? []);
          setAdminCategories(allCats ?? []);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setFeedback({
            type: "error",
            text: err.message || "No se pudieron cargar los productos",
          });
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [search, selectedCategory, includeInactive, isAdminCatalog, canManageCategories]);

  function getQty(productId) {
    return quantities[productId] ?? 1;
  }

  function setQty(productId, value, maxStock) {
    const num = Math.max(1, Math.min(maxStock || 1, Number(value) || 1));
    setQuantities((prev) => ({ ...prev, [productId]: num }));
  }

  async function handleAdd(product) {
    setBusyProductId(product.id_producto);
    setFeedback({ type: "", text: "" });
    try {
      await onAddToCart(product.id_producto, getQty(product.id_producto));
      setFeedback({
        type: "success",
        text: `"${product.nombre}" agregado al carrito.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "No se pudo agregar al carrito",
      });
    } finally {
      setBusyProductId(null);
    }
  }

  async function handleViewDetail(productId) {
    setBusyProductId(productId);
    setFeedback({ type: "", text: "" });
    try {
      const detail = await getProductByIdRequest(productId);
      setSelectedProduct(detail);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "No se pudo cargar el detalle del producto",
      });
    } finally {
      setBusyProductId(null);
    }
  }

  function openCreateForm() {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      id_categoria: categories[0]?.id_categoria
        ? String(categories[0].id_categoria)
        : "",
    });
    setShowForm(true);
  }

  function openEditForm(product) {
    setEditingId(product.id_producto);
    setForm({
      id_categoria: String(product.id_categoria),
      nombre: product.nombre ?? "",
      descripcion: product.descripcion ?? "",
      precio: String(product.precio ?? ""),
      stock: String(product.stock ?? 0),
      imagen: product.imagen ?? "",
      estado: product.estado !== false,
    });
    setShowForm(true);
  }

  async function handleSaveProduct(event) {
    event.preventDefault();
    setSavingProduct(true);
    setFeedback({ type: "", text: "" });

    const payload = {
      id_categoria: Number(form.id_categoria),
      nombre: form.nombre.trim(),
      descripcion: form.descripcion.trim() || null,
      precio: Number(form.precio),
      stock: Number(form.stock),
      imagen: form.imagen.trim() || null,
      ...(editingId ? { estado: Boolean(form.estado) } : {}),
    };

    try {
      if (editingId) {
        await updateProductRequest(editingId, payload);
        setFeedback({ type: "success", text: "Producto actualizado." });
      } else {
        await createProductRequest(payload);
        setFeedback({ type: "success", text: "Producto creado." });
      }
      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      setSelectedProduct(null);
      await loadCatalog();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "No se pudo guardar el producto",
      });
    } finally {
      setSavingProduct(false);
    }
  }

  async function handleDeleteProduct(product) {
    const confirmed = window.confirm(
      `¿Eliminar el producto "${product.nombre}"?`
    );
    if (!confirmed) return;

    setBusyProductId(product.id_producto);
    setFeedback({ type: "", text: "" });
    try {
      const result = await deleteProductRequest(product.id_producto);
      if (selectedProduct?.id_producto === product.id_producto) {
        setSelectedProduct(null);
      }
      setFeedback({
        type: "success",
        text: result?.deleted
          ? `"${product.nombre}" eliminado correctamente.`
          : `"${product.nombre}" desactivado (tiene movimientos asociados).`,
      });
      await loadCatalog();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "No se pudo eliminar el producto",
      });
    } finally {
      setBusyProductId(null);
    }
  }

  function startEditCategory(category) {
    setEditingCategoryId(category.id_categoria);
    setCategoryForm({
      nombre: category.nombre ?? "",
      descripcion: category.descripcion ?? "",
      estado: category.estado !== false,
    });
  }

  function resetCategoryForm() {
    setEditingCategoryId(null);
    setCategoryForm(EMPTY_CATEGORY_FORM);
  }

  async function handleSaveCategory(event) {
    event.preventDefault();
    setSavingCategory(true);
    setFeedback({ type: "", text: "" });

    const payload = {
      nombre: categoryForm.nombre.trim(),
      descripcion: categoryForm.descripcion.trim() || null,
      ...(editingCategoryId ? { estado: Boolean(categoryForm.estado) } : {}),
    };

    try {
      if (editingCategoryId) {
        await updateCategoryRequest(editingCategoryId, payload);
        setFeedback({ type: "success", text: "Categoría actualizada." });
      } else {
        await createCategoryRequest(payload);
        setFeedback({ type: "success", text: "Categoría creada." });
      }
      resetCategoryForm();
      await loadCatalog();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "No se pudo guardar la categoría",
      });
    } finally {
      setSavingCategory(false);
    }
  }

  async function handleDeleteCategory(category) {
    const confirmed = window.confirm(
      `¿Eliminar la categoría "${category.nombre}"?`
    );
    if (!confirmed) return;

    setBusyCategoryId(category.id_categoria);
    setFeedback({ type: "", text: "" });
    try {
      const result = await deleteCategoryRequest(category.id_categoria);
      if (selectedCategory === String(category.id_categoria)) {
        setSelectedCategory("");
      }
      setFeedback({
        type: "success",
        text: result?.deleted
          ? `Categoría "${category.nombre}" eliminada.`
          : `Categoría "${category.nombre}" desactivada (tiene productos asociados).`,
      });
      await loadCatalog();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "No se pudo eliminar la categoría",
      });
    } finally {
      setBusyCategoryId(null);
    }
  }

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <h1>Productos</h1>
        </div>

        {(canManageCategories || canCreate) && (
          <div className="header-actions">
            {canManageCategories && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setShowCategoriesPanel((prev) => !prev)}
              >
                {showCategoriesPanel ? "Ocultar categorías" : "Categorías"}
              </button>
            )}
            {canCreate && (
              <button
                type="button"
                className="btn-primary"
                onClick={openCreateForm}
              >
                + Nuevo producto
              </button>
            )}
          </div>
        )}
      </div>

      <div className="filters-bar card">
        <input
          type="search"
          className="search-input"
          placeholder="Buscar producto por nombre o descripción..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          className="select-input"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="">Todas las categorías</option>
          {categories.map((cat) => (
            <option key={cat.id_categoria} value={cat.id_categoria}>
              {cat.nombre}
            </option>
          ))}
        </select>

        {isAdminCatalog && (
          <label className="checkbox-inline">
            <input
              type="checkbox"
              checked={includeInactive}
              onChange={(e) => setIncludeInactive(e.target.checked)}
            />
            <span>Mostrar inactivos</span>
          </label>
        )}

        {(search || selectedCategory || includeInactive) && (
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setSearch("");
              setSelectedCategory("");
              setIncludeInactive(false);
            }}
          >
            Limpiar
          </button>
        )}
      </div>

      {feedback.text && (
        <div
          className={`alert ${
            feedback.type === "error" ? "alert-error" : "alert-success"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {showCategoriesPanel && canManageCategories && (
        <div className="card categories-panel">
          <div className="admin-form-header">
            <h2>Gestión de categorías</h2>
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={() => setShowCategoriesPanel(false)}
            >
              Cerrar
            </button>
          </div>

          {(canCreateCategory || (editingCategoryId && canUpdateCategory)) && (
            <form className="form-stack" onSubmit={handleSaveCategory}>
              <div className="form-row">
                <label className="field">
                  <span>Nombre de categoría</span>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={categoryForm.nombre}
                    onChange={(e) =>
                      setCategoryForm({ ...categoryForm, nombre: e.target.value })
                    }
                    placeholder="Ej. Periféricos"
                  />
                </label>

                <label className="field">
                  <span>Descripción (opcional)</span>
                  <input
                    type="text"
                    maxLength={255}
                    value={categoryForm.descripcion}
                    onChange={(e) =>
                      setCategoryForm({
                        ...categoryForm,
                        descripcion: e.target.value,
                      })
                    }
                    placeholder="Descripción corta"
                  />
                </label>
              </div>

              <div className="category-form-footer">
                {editingCategoryId ? (
                  <label className="checkbox-inline">
                    <input
                      type="checkbox"
                      checked={categoryForm.estado}
                      onChange={(e) =>
                        setCategoryForm({
                          ...categoryForm,
                          estado: e.target.checked,
                        })
                      }
                    />
                    <span>Categoría activa</span>
                  </label>
                ) : (
                  <span />
                )}

                <div className="admin-actions">
                  {editingCategoryId && (
                    <button
                      type="button"
                      className="btn-secondary btn-sm"
                      onClick={resetCategoryForm}
                    >
                      Cancelar edición
                    </button>
                  )}
                  <button
                    type="submit"
                    className="btn-primary btn-sm"
                    disabled={savingCategory}
                  >
                    {savingCategory
                      ? "Guardando..."
                      : editingCategoryId
                        ? "Actualizar categoría"
                        : "+ Crear categoría"}
                  </button>
                </div>
              </div>
            </form>
          )}

          <div className="category-list">
            {adminCategories.map((cat) => {
              const isBusy = busyCategoryId === cat.id_categoria;
              const inactive = cat.estado === false;
              const count = cat._count?.productos ?? 0;

              return (
                <div key={cat.id_categoria} className="category-row">
                  <div className="category-row-info">
                    <strong>{cat.nombre}</strong>
                    {cat.descripcion && (
                      <span className="muted"> — {cat.descripcion}</span>
                    )}
                    <div className="muted">
                      Productos: {count} · {inactive ? "Inactiva" : "Activa"}
                    </div>
                  </div>

                  <div className="admin-actions">
                    {canUpdateCategory && (
                      <button
                        type="button"
                        className="btn-secondary btn-sm"
                        disabled={isBusy}
                        onClick={() => startEditCategory(cat)}
                      >
                        Editar
                      </button>
                    )}
                    {canDeleteCategory && (
                      <button
                        type="button"
                        className="btn-danger btn-sm"
                        disabled={isBusy}
                        onClick={() => handleDeleteCategory(cat)}
                      >
                        Eliminar
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {selectedProduct && (
        <div className="card detail-panel">
          <div className="admin-form-header">
            <h2>Detalle del producto #{selectedProduct.id_producto}</h2>
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={() => setSelectedProduct(null)}
            >
              Cerrar
            </button>
          </div>
          <div className="detail-grid">
            <div>
              <strong>Nombre:</strong> {selectedProduct.nombre}
            </div>
            <div>
              <strong>Categoría:</strong>{" "}
              {selectedProduct.categorias?.nombre || "General"}
            </div>
            <div>
              <strong>Precio:</strong> {formatCurrency(selectedProduct.precio)}
            </div>
            <div>
              <strong>Stock:</strong> {selectedProduct.stock ?? 0}
            </div>
            <div>
              <strong>Estado:</strong>{" "}
              {selectedProduct.estado !== false ? "Activo" : "Inactivo"}
            </div>
            <div>
              <strong>Descripción:</strong>{" "}
              {selectedProduct.descripcion || "Sin descripción."}
            </div>
          </div>
        </div>
      )}

      {showForm && (
        <form className="card admin-form" onSubmit={handleSaveProduct}>
          <div className="admin-form-header">
            <h2>{editingId ? "Editar producto" : "Nuevo producto"}</h2>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowForm(false)}
            >
              Cancelar
            </button>
          </div>

          <div className="form-row">
            <label className="field">
              <span>Nombre</span>
              <input
                type="text"
                required
                minLength={2}
                maxLength={150}
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              />
            </label>

            <label className="field">
              <span>Categoría</span>
              <select
                required
                value={form.id_categoria}
                onChange={(e) =>
                  setForm({ ...form, id_categoria: e.target.value })
                }
              >
                <option value="" disabled>
                  Selecciona una categoría
                </option>
                {categories.map((cat) => (
                  <option key={cat.id_categoria} value={cat.id_categoria}>
                    {cat.nombre}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="form-row">
            <label className="field">
              <span>Precio</span>
              <input
                type="number"
                required
                min="0.01"
                step="0.01"
                value={form.precio}
                onChange={(e) => setForm({ ...form, precio: e.target.value })}
              />
            </label>

            <label className="field">
              <span>Stock</span>
              <input
                type="number"
                required
                min="0"
                step="1"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
              />
            </label>
          </div>

          <label className="field">
            <span>Descripción</span>
            <textarea
              rows={2}
              value={form.descripcion}
              onChange={(e) =>
                setForm({ ...form, descripcion: e.target.value })
              }
            />
          </label>

          <label className="field">
            <span>URL de imagen (opcional)</span>
            <input
              type="text"
              value={form.imagen}
              onChange={(e) => setForm({ ...form, imagen: e.target.value })}
              placeholder="https://..."
            />
          </label>

          {editingId && (
            <label className="checkbox-inline">
              <input
                type="checkbox"
                checked={form.estado}
                onChange={(e) =>
                  setForm({ ...form, estado: e.target.checked })
                }
              />
              <span>Producto activo</span>
            </label>
          )}

          <div className="form-actions">
            <button
              type="submit"
              className="btn-primary"
              disabled={savingProduct}
            >
              {savingProduct ? "Guardando..." : "Guardar producto"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="card empty-state">Cargando productos...</div>
      ) : products.length === 0 ? (
        <div className="card empty-state">
          No se encontraron productos con los filtros actuales.
        </div>
      ) : (
        <div className="product-grid">
          {products.map((product) => {
            const stock = product.stock ?? 0;
            const inactive = product.estado === false;
            const unavailable = inactive || stock <= 0;
            const isBusy = busyProductId === product.id_producto;

            return (
              <article key={product.id_producto} className="card product-card">
                {product.imagen && (
                  <div className="product-thumb">
                    <img
                      src={product.imagen}
                      alt={product.nombre}
                      onError={(e) => {
                        e.currentTarget.parentElement.style.display = "none";
                      }}
                    />
                  </div>
                )}

                <div className="product-body">
                  <div className="product-meta">
                    <span className="category-tag">
                      {product.categorias?.nombre || "General"}
                    </span>
                    <span
                      className={`stock-label ${unavailable ? "empty" : ""}`}
                    >
                      {inactive
                        ? "Inactivo"
                        : stock <= 0
                          ? "Agotado"
                          : `Stock: ${stock}`}
                    </span>
                  </div>

                  <h2 className="product-name">{product.nombre}</h2>
                  <p className="product-desc">
                    {product.descripcion || "Sin descripción."}
                  </p>
                </div>

                <div className="product-footer">
                  <div className="product-price">
                    {formatCurrency(product.precio)}
                  </div>

                  <div className="product-actions">
                    <input
                      type="number"
                      min={1}
                      max={Math.max(1, stock)}
                      disabled={unavailable || isBusy}
                      value={getQty(product.id_producto)}
                      onChange={(e) =>
                        setQty(product.id_producto, e.target.value, stock)
                      }
                      aria-label={`Cantidad para ${product.nombre}`}
                      className="qty-input"
                    />
                    <button
                      type="button"
                      className="btn-primary"
                      disabled={unavailable || isBusy}
                      onClick={() => handleAdd(product)}
                    >
                      {isBusy ? "Agregando..." : "Agregar"}
                    </button>
                  </div>

                  <div className="admin-actions">
                    <button
                      type="button"
                      className="btn-secondary btn-sm"
                      disabled={isBusy}
                      onClick={() => handleViewDetail(product.id_producto)}
                    >
                      Ver
                    </button>
                    {canUpdate && (
                      <button
                        type="button"
                        className="btn-secondary btn-sm"
                        onClick={() => openEditForm(product)}
                      >
                        Editar
                      </button>
                    )}
                    {canDelete && (
                      <button
                        type="button"
                        className="btn-danger btn-sm"
                        disabled={isBusy}
                        onClick={() => handleDeleteProduct(product)}
                      >
                        Eliminar
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
