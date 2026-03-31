import { useEffect, useState } from "react";

import http from "../api/http.js";
import AdminPageHeader from "../components/AdminPageHeader.jsx";
import fileToDataUrl from "../utils/fileToDataUrl.js";

const initialForm = {
  restaurant: "",
  name: "",
  description: "",
  category: "",
  image: "",
  price: 0,
  discountPrice: 0,
  isVeg: false,
  isAvailable: true,
  spiceLevel: "medium",
  prepTime: 20,
  tags: "",
};

const fieldClassName =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-[#1e293b] outline-none transition placeholder:text-[#94a3b8] focus:border-red-300 focus:bg-white focus:ring-4 focus:ring-red-100";

const getRestaurantId = (restaurant) => {
  if (!restaurant) {
    return "";
  }

  if (typeof restaurant === "string") {
    return restaurant;
  }

  return restaurant._id || restaurant.id || "";
};

const MenuPage = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);

  const fetchData = async () => {
    setLoadError("");

    try {
      const [restaurantsResponse, menuResponse] = await Promise.all([
        http.get("/restaurants/admin/list"),
        http.get("/menu", { params: { available: "false" } }),
      ]);

      setRestaurants(restaurantsResponse.data.restaurants);
      setMenuItems(menuResponse.data.menuItems);
    } catch (requestError) {
      setRestaurants([]);
      setMenuItems([]);
      setLoadError(requestError.response?.data?.message || "Unable to load restaurants and menu items.");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const updateField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleImageChange = async (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setError("");
    setMessage("");
    setUploadingImage(true);

    try {
      const image = await fileToDataUrl(file);
      updateField("image", image);
    } catch (requestError) {
      setError(requestError.message || "Unable to read image.");
    } finally {
      setUploadingImage(false);
      event.target.value = "";
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    const payload = {
      ...form,
      restaurant: getRestaurantId(form.restaurant),
      price: Number(form.price),
      discountPrice: Number(form.discountPrice),
      prepTime: Number(form.prepTime),
      tags: form.tags
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    };

    if (editingId && !payload.restaurant) {
      delete payload.restaurant;
    }

    try {
      if (editingId) {
        await http.put(`/menu/${editingId}`, payload);
      } else {
        await http.post("/menu", payload);
      }

      setMessage(editingId ? "Menu item updated." : "Menu item created.");
      setForm(initialForm);
      setEditingId("");
      await fetchData();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to save menu item.");
    }
  };

  const startEdit = (item) => {
    setMessage("");
    setError("");
    setEditingId(item._id);
    setForm({
      restaurant: getRestaurantId(item.restaurant),
      name: item.name,
      description: item.description,
      category: item.category,
      image: item.image,
      price: item.price,
      discountPrice: item.discountPrice,
      isVeg: item.isVeg,
      isAvailable: item.isAvailable,
      spiceLevel: item.spiceLevel,
      prepTime: item.prepTime,
      tags: item.tags.join(", "),
    });
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId("");
    setMessage("");
    setError("");
  };

  const removeItem = async (id) => {
    setMessage("");
    setError("");

    try {
      await http.delete(`/menu/${id}`);
      setMessage("Menu item removed.");
      await fetchData();

      if (editingId === id) {
        resetForm();
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to delete menu item.");
    }
  };

  return (
    <section className="space-y-6">
      <AdminPageHeader
        title="Menu items"
        description="Manage dishes, pricing, imagery, and availability across your restaurant catalog."
        badge={`${menuItems.length} dishes tracked`}
      />

      <div className="grid gap-6 xl:grid-cols-[440px_1fr]">
        <form className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-md sm:p-8" onSubmit={handleSubmit}>
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <h2 className="text-2xl font-semibold text-[#1e293b]">
                {editingId ? "Edit menu item" : "Add menu item"}
              </h2>
              <p className="text-sm leading-6 text-[#64748b]">
                Update pricing, availability, and food photography with one clean form.
              </p>
            </div>
            {editingId ? (
              <button
                type="button"
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-[#1e293b] transition hover:bg-slate-50"
                onClick={resetForm}
              >
                Cancel
              </button>
            ) : null}
          </div>

          <div className="mt-6 grid gap-5">
            {message ? (
              <p className="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                {message}
              </p>
            ) : null}
            {error ? (
              <p className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
                {error}
              </p>
            ) : null}
            {loadError ? (
              <p className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
                {loadError}
              </p>
            ) : null}

            <label className="grid gap-2">
              <span className="text-sm font-semibold text-[#1e293b]">Restaurant</span>
              <select
                className={fieldClassName}
                value={form.restaurant}
                onChange={(event) => updateField("restaurant", event.target.value)}
              >
                <option value="">Select restaurant</option>
                {restaurants.map((restaurant) => (
                  <option key={restaurant._id} value={restaurant._id}>
                    {restaurant.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="grid gap-2">
              <span className="text-sm font-semibold text-[#1e293b]">Dish name</span>
              <input
                className={fieldClassName}
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
              />
            </label>

            <label className="grid gap-2">
              <span className="text-sm font-semibold text-[#1e293b]">Description</span>
              <textarea
                className={`${fieldClassName} min-h-32 resize-y`}
                rows="4"
                value={form.description}
                onChange={(event) => updateField("description", event.target.value)}
                placeholder="Highlight flavor, ingredients, and texture."
              />
            </label>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="grid gap-2">
                <span className="text-sm font-semibold text-[#1e293b]">Category</span>
                <input
                  className={fieldClassName}
                  value={form.category}
                  onChange={(event) => updateField("category", event.target.value)}
                  placeholder="Pizza, Biryani, Dessert"
                />
              </label>

              <label className="grid gap-2">
                <span className="text-sm font-semibold text-[#1e293b]">Preparation time</span>
                <input
                  className={fieldClassName}
                  type="number"
                  min="0"
                  value={form.prepTime}
                  onChange={(event) => updateField("prepTime", event.target.value)}
                />
              </label>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="grid gap-2">
                <span className="text-sm font-semibold text-[#1e293b]">Price</span>
                <input
                  className={fieldClassName}
                  type="number"
                  min="0"
                  value={form.price}
                  onChange={(event) => updateField("price", event.target.value)}
                />
              </label>

              <label className="grid gap-2">
                <span className="text-sm font-semibold text-[#1e293b]">Discount price</span>
                <input
                  className={fieldClassName}
                  type="number"
                  min="0"
                  value={form.discountPrice}
                  onChange={(event) => updateField("discountPrice", event.target.value)}
                />
              </label>
            </div>

            <label className="grid gap-2">
              <span className="text-sm font-semibold text-[#1e293b]">Tags</span>
              <input
                className={fieldClassName}
                value={form.tags}
                onChange={(event) => updateField("tags", event.target.value)}
                placeholder="Best Seller, Chef Pick, New"
              />
            </label>

            <label className="grid gap-2">
              <span className="text-sm font-semibold text-[#1e293b]">Image URL</span>
              <input
                className={fieldClassName}
                value={form.image}
                onChange={(event) => updateField("image", event.target.value)}
                placeholder="Paste an image URL or upload a file below"
              />
            </label>

            <label className="grid gap-2">
              <span className="text-sm font-semibold text-[#1e293b]">Upload dish image</span>
              <input
                className="block w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-[#64748b] file:mr-4 file:rounded-lg file:border-0 file:bg-[#ff4d4f] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-red-600"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
              />
              <small className="text-sm text-[#64748b]">
                {uploadingImage ? "Preparing image preview..." : "Use square or wide food photos for the best result."}
              </small>
            </label>

            {form.image ? (
              <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-[120px_1fr]">
                <img src={form.image} alt={form.name || "Dish preview"} className="h-28 w-full rounded-2xl object-cover" />
                <div className="space-y-2">
                  <strong className="text-base font-semibold text-[#1e293b]">Preview</strong>
                  <p className="text-sm leading-6 text-[#64748b]">
                    This image appears on customer menu cards and restaurant pages.
                  </p>
                </div>
              </div>
            ) : null}

            <label className="grid gap-2">
              <span className="text-sm font-semibold text-[#1e293b]">Spice level</span>
              <select
                className={fieldClassName}
                value={form.spiceLevel}
                onChange={(event) => updateField("spiceLevel", event.target.value)}
              >
                <option value="mild">Mild</option>
                <option value="medium">Medium</option>
                <option value="hot">Hot</option>
              </select>
            </label>

            <div className="grid gap-3">
              <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <input
                  className="h-4 w-4 rounded border-slate-300 text-[#ff4d4f] focus:ring-red-200"
                  type="checkbox"
                  checked={form.isVeg}
                  onChange={(event) => updateField("isVeg", event.target.checked)}
                />
                <span className="text-sm font-medium text-[#1e293b]">Vegetarian item</span>
              </label>

              <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <input
                  className="h-4 w-4 rounded border-slate-300 text-[#ff4d4f] focus:ring-red-200"
                  type="checkbox"
                  checked={form.isAvailable}
                  onChange={(event) => updateField("isAvailable", event.target.checked)}
                />
                <span className="text-sm font-medium text-[#1e293b]">Available to order</span>
              </label>
            </div>

            <button className="inline-flex items-center justify-center rounded-lg bg-[#ff4d4f] px-6 py-3 text-sm font-semibold text-white shadow transition hover:bg-red-600">
              {editingId ? "Update menu item" : "Create menu item"}
            </button>
          </div>
        </form>

        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-md sm:p-8">
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <h2 className="text-2xl font-semibold text-[#1e293b]">Catalog</h2>
              <p className="text-sm leading-6 text-[#64748b]">
                Review menu items, prices, availability, and associated restaurants.
              </p>
            </div>
          </div>

          {loadError ? (
            <div className="rounded-2xl border border-red-100 bg-red-50 px-6 py-10 text-center text-red-600">
              {loadError}
            </div>
          ) : menuItems.length ? (
            <div className="overflow-hidden">
              <table className="w-full table-fixed text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase tracking-[0.18em] text-[#64748b]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Item</th>
                    <th className="w-32 px-4 py-3 font-semibold">Restaurant</th>
                    <th className="w-24 px-4 py-3 font-semibold">Price</th>
                    <th className="w-28 px-4 py-3 font-semibold">Status</th>
                    <th className="w-24 px-4 py-3 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {menuItems.map((item) => (
                    <tr key={item._id} className="border-b border-slate-100 last:border-b-0">
                      <td className="px-4 py-4">
                        <div className="flex min-w-0 items-center gap-3">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-12 w-12 shrink-0 rounded-2xl object-cover"
                          />
                          <div className="min-w-0 space-y-1">
                            <div className="truncate font-semibold text-[#1e293b]">{item.name}</div>
                            <div className="truncate text-xs text-[#64748b]">
                              {item.category} • {item.prepTime} min
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-[#64748b]">
                        <div className="truncate">{item.restaurant?.name}</div>
                      </td>
                      <td className="px-4 py-4 font-semibold text-[#1e293b]">
                        Rs. {item.discountPrice || item.price}
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            item.isAvailable ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-[#64748b]"
                          }`}
                        >
                          {item.isAvailable ? "Available" : "Paused"}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-col items-start gap-2">
                          <button
                            className="text-sm font-semibold text-[#2563eb] transition hover:text-blue-700"
                            onClick={() => startEdit(item)}
                          >
                            Edit
                          </button>
                          <button
                            className="text-sm font-semibold text-red-600 transition hover:text-red-700"
                            onClick={() => removeItem(item._id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center text-[#64748b]">
              No menu items yet. Create one from the form to start building the catalog.
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default MenuPage;
