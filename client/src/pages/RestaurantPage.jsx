import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate, useParams } from "react-router-dom";

import http from "../api/http.js";
import Badge from "../components/Badge.jsx";
import Button from "../components/Button.jsx";
import Card from "../components/Card.jsx";
import EmptyState from "../components/EmptyState.jsx";
import MenuItemCard from "../components/MenuItemCard.jsx";
import PageContainer from "../components/PageContainer.jsx";
import SectionHeader from "../components/SectionHeader.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

const RestaurantPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingItemId, setAddingItemId] = useState("");
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const fetchRestaurant = async () => {
      setLoading(true);
      setLoadError("");

      try {
        const { data } = await http.get(`/restaurants/${slug}`);
        setRestaurant(data.restaurant);
        setMenuItems(data.menuItems);
      } catch (requestError) {
        setRestaurant(null);
        setMenuItems([]);
        setLoadError(requestError.response?.data?.message || "Unable to load this restaurant right now.");
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurant();
  }, [slug]);

  const groupedMenu = useMemo(
    () =>
      menuItems.reduce((groups, item) => {
        const key = item.category || "Featured";
        groups[key] = [...(groups[key] || []), item];
        return groups;
      }, {}),
    [menuItems],
  );

  const handleAdd = async (menuItemId) => {
    if (!isAuthenticated) {
      navigate("/login", { state: { redirectTo: `/restaurants/${slug}` } });
      return;
    }

    setError("");
    setAddingItemId(menuItemId);

    try {
      await addToCart(menuItemId, 1);
      toast.success("Added to cart.");
    } catch (requestError) {
      const message = requestError.response?.data?.message || "Unable to add item right now.";
      setError(message);
      toast.error(message);
    } finally {
      setAddingItemId("");
    }
  };

  if (loading) {
    return (
      <PageContainer>
        <Card className="p-6 text-sm text-gray-600">Loading restaurant...</Card>
      </PageContainer>
    );
  }

  if (loadError) {
    return (
      <PageContainer>
        <EmptyState
          title="Unable to load restaurant"
          description={loadError}
          action={
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
            >
              Back to home
            </Link>
          }
        />
      </PageContainer>
    );
  }

  if (!restaurant) {
    return (
      <PageContainer>
        <EmptyState
          title="Restaurant not found"
          description="The restaurant you selected is unavailable right now."
          action={
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
            >
              Browse restaurants
            </Link>
          }
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="space-y-6">
      <Card className="overflow-hidden p-0">
        <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
          <img src={restaurant.image} alt={restaurant.name} className="h-72 w-full object-cover lg:h-full" />

          <div className="space-y-5 p-6 sm:p-8">
            <span className="inline-flex rounded-full bg-red-50 px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-red-500">
              QuickBite featured kitchen
            </span>

            <div className="space-y-3">
              <h1 className="text-3xl font-bold text-gray-800 sm:text-4xl">{restaurant.name}</h1>
              <p className="text-sm leading-7 text-gray-600">{restaurant.description}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {restaurant.cuisine.map((cuisine) => (
                <Badge key={cuisine} tone="gray">
                  {cuisine}
                </Badge>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-xs font-medium uppercase tracking-[0.12em] text-gray-500">Rating</p>
                <p className="mt-2 text-lg font-semibold text-gray-800">{restaurant.rating.toFixed(1)} stars</p>
              </div>
              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-xs font-medium uppercase tracking-[0.12em] text-gray-500">Delivery time</p>
                <p className="mt-2 text-lg font-semibold text-gray-800">{restaurant.deliveryTime}</p>
              </div>
              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-xs font-medium uppercase tracking-[0.12em] text-gray-500">Delivery fee</p>
                <p className="mt-2 text-lg font-semibold text-gray-800">Rs. {restaurant.deliveryFee}</p>
              </div>
              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-xs font-medium uppercase tracking-[0.12em] text-gray-500">Minimum order</p>
                <p className="mt-2 text-lg font-semibold text-gray-800">Rs. {restaurant.minOrder}</p>
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-gray-500">Location</p>
              <p className="mt-2 text-sm text-gray-600">
                {restaurant.address.area}, {restaurant.address.city}, {restaurant.address.state}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button onClick={() => document.getElementById("restaurant-menu")?.scrollIntoView({ behavior: "smooth" })}>
                Browse menu
              </Button>
              <Link
                to="/"
                className="inline-flex items-center justify-center rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
              >
                Back to home
              </Link>
            </div>
          </div>
        </div>
      </Card>

      {error ? <Card className="border-red-100 bg-red-50 p-4 text-sm font-medium text-red-600">{error}</Card> : null}

      <div id="restaurant-menu" className="space-y-6">
        {Object.entries(groupedMenu).map(([category, items]) => (
          <section key={category} className="space-y-4">
            <SectionHeader
              eyebrow="Menu section"
              title={category}
              subtitle={`${items.length} items available right now.`}
            />

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {items.map((item) => (
                <MenuItemCard
                  key={item._id}
                  item={item}
                  onAdd={handleAdd}
                  isAdding={addingItemId === item._id}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    </PageContainer>
  );
};

export default RestaurantPage;
