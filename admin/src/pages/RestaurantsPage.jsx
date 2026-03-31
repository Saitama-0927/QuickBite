import { useEffect, useState } from "react";

import http from "../api/http.js";
import AdminPageHeader from "../components/AdminPageHeader.jsx";
import fileToDataUrl from "../utils/fileToDataUrl.js";

const initialForm = {
  name: "",
  slug: "",
  description: "",
  image: "",
  cuisine: "",
  rating: 4.3,
  deliveryTime: "30-40 min",
  deliveryFee: 49,
  minOrder: 199,
  area: "",
  city: "",
  state: "",
  isActive: true,
};

const fieldClassName =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-[#1e293b] outline-none transition placeholder:text-[#94a3b8] focus:border-red-300 focus:bg-white focus:ring-4 focus:ring-red-100";

const RestaurantsPage = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);

  const fetchRestaurants = async () => {
    setLoadError("");

    try {
      const { data } = await http.get("/restaurants/admin/list");
      setRestaurants(data.restaurants);
    } catch (requestError) {
      setRestaurants([]);
      setLoadError(requestError.response?.data?.message || "Unable to load restaurants.");
    }
  };

  useEffect(() => {
    fetchRestaurants();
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
      name: form.name,
      slug: form.slug,
      description: form.description,
      image: form.image,
      cuisine: form.cuisine
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      rating: Number(form.rating),
      deliveryTime: form.deliveryTime,
      deliveryFee: Number(form.deliveryFee),
      minOrder: Number(form.minOrder),
      isActive: form.isActive,
      address: {
        area: form.area,
        city: form.city,
        state: form.state,
      },
    };

    try {
      if (editingId) {
        await http.put(`/restaurants/${editingId}`, payload);
      } else {
        await http.post("/restaurants", payload);
      }

      setMessage(editingId ? "Restaurant updated successfully." : "Restaurant created.");
      setForm(initialForm);
      setEditingId("");
      await fetchRestaurants();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to save restaurant.");
    }
  };

  const startEdit = (restaurant) => {
    setMessage("");
    setError("");
    setEditingId(restaurant._id);
    setForm({
      name: restaurant.name,
      slug: restaurant.slug,
      description: restaurant.description,
      image: restaurant.image,
      cuisine: restaurant.cuisine.join(", "),
      rating: restaurant.rating,
      deliveryTime: restaurant.deliveryTime,
      deliveryFee: restaurant.deliveryFee,
      minOrder: restaurant.minOrder,
      area: restaurant.address.area,
      city: restaurant.address.city,
      state: restaurant.address.state,
      isActive: restaurant.isActive,
    });
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId("");
    setMessage("");
    setError("");
  };

  const removeRestaurant = async (id) => {
    setMessage("");
    setError("");

    try {
      await http.delete(`/restaurants/${id}`);
      setMessage("Restaurant removed.");
      await fetchRestaurants();

      if (editingId === id) {
        resetForm();
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to delete restaurant.");
    }
  };

  return (
    <section className="space-y-6">
      <AdminPageHeader
        title="Restaurants"
        description="Add storefronts, upload hero photos, and keep every outlet polished and up to date."
        badge={`${restaurants.length} live entries`}
      />

      <div className="grid gap-6 xl:grid-cols-[440px_1fr]">
        <form className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-md sm:p-8" onSubmit={handleSubmit}>
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <h2 className="text-2xl font-semibold text-[#1e293b]">
                {editingId ? "Edit restaurant" : "Add restaurant"}
              </h2>
              <p className="text-sm leading-6 text-[#64748b]">
                Manage storefront content, delivery details, and listing visibility.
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
              <span className="text-sm font-semibold text-[#1e293b]">Restaurant name</span>
              <input
                className={fieldClassName}
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
              />
            </label>

            <label className="grid gap-2">
              <span className="text-sm font-semibold text-[#1e293b]">Slug</span>
              <input
                className={fieldClassName}
                value={form.slug}
                onChange={(event) => updateField("slug", event.target.value)}
                placeholder="Leave blank to generate from the name"
              />
            </label>

            <label className="grid gap-2">
              <span className="text-sm font-semibold text-[#1e293b]">Description</span>
              <textarea
                className={`${fieldClassName} min-h-32 resize-y`}
                rows="4"
                value={form.description}
                onChange={(event) => updateField("description", event.target.value)}
                placeholder="Tell customers what makes this restaurant special."
              />
            </label>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="grid gap-2">
                <span className="text-sm font-semibold text-[#1e293b]">Cuisine tags</span>
                <input
                  className={fieldClassName}
                  value={form.cuisine}
                  onChange={(event) => updateField("cuisine", event.target.value)}
                  placeholder="Pizza, Fast Food, Italian"
                />
              </label>

              <label className="grid gap-2">
                <span className="text-sm font-semibold text-[#1e293b]">Rating</span>
                <input
                  className={fieldClassName}
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  value={form.rating}
                  onChange={(event) => updateField("rating", event.target.value)}
                />
              </label>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="grid gap-2">
                <span className="text-sm font-semibold text-[#1e293b]">Delivery time</span>
                <input
                  className={fieldClassName}
                  value={form.deliveryTime}
                  onChange={(event) => updateField("deliveryTime", event.target.value)}
                  placeholder="25-35 min"
                />
              </label>

              <label className="grid gap-2">
                <span className="text-sm font-semibold text-[#1e293b]">Delivery fee</span>
                <input
                  className={fieldClassName}
                  type="number"
                  min="0"
                  value={form.deliveryFee}
                  onChange={(event) => updateField("deliveryFee", event.target.value)}
                />
              </label>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="grid gap-2">
                <span className="text-sm font-semibold text-[#1e293b]">Minimum order</span>
                <input
                  className={fieldClassName}
                  type="number"
                  min="0"
                  value={form.minOrder}
                  onChange={(event) => updateField("minOrder", event.target.value)}
                />
              </label>

              <label className="grid gap-2">
                <span className="text-sm font-semibold text-[#1e293b]">Area</span>
                <input
                  className={fieldClassName}
                  value={form.area}
                  onChange={(event) => updateField("area", event.target.value)}
                />
              </label>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="grid gap-2">
                <span className="text-sm font-semibold text-[#1e293b]">City</span>
                <input
                  className={fieldClassName}
                  value={form.city}
                  onChange={(event) => updateField("city", event.target.value)}
                />
              </label>

              <label className="grid gap-2">
                <span className="text-sm font-semibold text-[#1e293b]">State</span>
                <input
                  className={fieldClassName}
                  value={form.state}
                  onChange={(event) => updateField("state", event.target.value)}
                />
              </label>
            </div>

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
              <span className="text-sm font-semibold text-[#1e293b]">Upload restaurant image</span>
              <input
                className="block w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-[#64748b] file:mr-4 file:rounded-lg file:border-0 file:bg-[#ff4d4f] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-red-600"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
              />
              <small className="text-sm text-[#64748b]">
                {uploadingImage ? "Preparing image preview..." : "Upload JPG, PNG, or WebP files."}
              </small>
            </label>

            {form.image ? (
              <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-[120px_1fr]">
                <img
                  src={form.image}
                  alt={form.name || "Restaurant preview"}
                  className="h-28 w-full rounded-2xl object-cover"
                />
                <div className="space-y-2">
                  <strong className="text-base font-semibold text-[#1e293b]">Preview</strong>
                  <p className="text-sm leading-6 text-[#64748b]">
                    This image will be used on the QuickBite homepage and restaurant page.
                  </p>
                </div>
              </div>
            ) : null}

            <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
              <input
                className="h-4 w-4 rounded border-slate-300 text-[#ff4d4f] focus:ring-red-200"
                type="checkbox"
                checked={form.isActive}
                onChange={(event) => updateField("isActive", event.target.checked)}
              />
              <span className="text-sm font-medium text-[#1e293b]">Restaurant is active</span>
            </label>

            <button className="inline-flex items-center justify-center rounded-lg bg-[#ff4d4f] px-6 py-3 text-sm font-semibold text-white shadow transition hover:bg-red-600">
              {editingId ? "Update restaurant" : "Create restaurant"}
            </button>
          </div>
        </form>

        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-md sm:p-8">
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <h2 className="text-2xl font-semibold text-[#1e293b]">All restaurants</h2>
              <p className="text-sm leading-6 text-[#64748b]">
                Review storefronts, status, and cuisine details in one place.
              </p>
            </div>
          </div>

          {loadError ? (
            <div className="rounded-2xl border border-red-100 bg-red-50 px-6 py-10 text-center text-red-600">
              {loadError}
            </div>
          ) : restaurants.length ? (
            <div className="overflow-hidden">
              <table className="w-full table-fixed text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase tracking-[0.18em] text-[#64748b]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Name</th>
                    <th className="w-28 px-4 py-3 font-semibold">City</th>
                    <th className="w-28 px-4 py-3 font-semibold">Status</th>
                    <th className="w-24 px-4 py-3 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {restaurants.map((restaurant) => (
                    <tr key={restaurant._id} className="border-b border-slate-100 last:border-b-0">
                      <td className="px-4 py-4">
                        <div className="flex min-w-0 items-center gap-3">
                          <img
                            src={restaurant.image}
                            alt={restaurant.name}
                            className="h-12 w-12 shrink-0 rounded-2xl object-cover"
                          />
                          <div className="min-w-0 space-y-1">
                            <div className="truncate font-semibold text-[#1e293b]">{restaurant.name}</div>
                            <div className="truncate text-xs text-[#64748b]">
                              {restaurant.cuisine.join(", ")} • {restaurant.deliveryTime}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="truncate px-4 py-4 text-[#64748b]">{restaurant.address.city}</td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            restaurant.isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-[#64748b]"
                          }`}
                        >
                          {restaurant.isActive ? "Active" : "Hidden"}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-col items-start gap-2">
                          <button
                            className="text-sm font-semibold text-[#2563eb] transition hover:text-blue-700"
                            onClick={() => startEdit(restaurant)}
                          >
                            Edit
                          </button>
                          <button
                            className="text-sm font-semibold text-red-600 transition hover:text-red-700"
                            onClick={() => removeRestaurant(restaurant._id)}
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
              No restaurants yet. Create one from the form to get started.
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default RestaurantsPage;
