import { useDeferredValue, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";

import http from "../api/http.js";
import Card from "../components/Card.jsx";
import FeatureCard from "../components/FeatureCard.jsx";
import HeroSection from "../components/HeroSection.jsx";
import PageContainer from "../components/PageContainer.jsx";
import RestaurantCard from "../components/RestaurantCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

const resultTypeOptions = [
  { id: "all", label: "All results" },
  { id: "restaurants", label: "Restaurants" },
  { id: "dishes", label: "Dishes" },
];

const sortOptions = [
  { id: "relevance", label: "Best match" },
  { id: "rating", label: "Highest rated" },
  { id: "delivery", label: "Fastest delivery" },
  { id: "price-low", label: "Lowest price" },
];

const parseDeliveryMinutes = (value = "") => {
  const matches = String(value).match(/\d+/g);

  if (!matches?.length) {
    return Number.POSITIVE_INFINITY;
  }

  return Math.max(...matches.map(Number));
};

const normalizeText = (value) => String(value || "").trim().toLowerCase();

const includesSearch = (parts, searchTerm) =>
  !searchTerm || parts.some((part) => normalizeText(part).includes(searchTerm));

const filterChipClassName = (isActive) =>
  [
    "rounded-full border px-4 py-2 text-sm font-semibold transition",
    isActive
      ? "border-[#ff4d4f] bg-red-50 text-[#ff4d4f]"
      : "border-slate-200 bg-white text-[#64748b] hover:border-slate-300 hover:text-[#1e293b]",
  ].join(" ");

const HomePage = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { cartItems, addToCart } = useCart();
  const [restaurants, setRestaurants] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [search, setSearch] = useState("");
  const [resultType, setResultType] = useState("all");
  const [sortBy, setSortBy] = useState("relevance");
  const [selectedCuisine, setSelectedCuisine] = useState("All cuisines");
  const [vegOnly, setVegOnly] = useState(false);
  const [offersOnly, setOffersOnly] = useState(false);
  const [fastDeliveryOnly, setFastDeliveryOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [addingItemId, setAddingItemId] = useState("");
  const deferredSearch = useDeferredValue(search);

  // Redirect delivery persons to their dashboard
  useEffect(() => {
    if (isAuthenticated && user?.role === "delivery_person") {
      navigate("/delivery", { replace: true });
    }
  }, [isAuthenticated, user?.role, navigate]);

  useEffect(() => {
    const fetchCatalog = async () => {
      setLoading(true);
      setLoadError("");

      try {
        const [restaurantsResponse, menuResponse] = await Promise.all([
          http.get("/restaurants"),
          http.get("/menu"),
        ]);

        setRestaurants(restaurantsResponse.data.restaurants);
        setMenuItems(menuResponse.data.menuItems);
      } catch (requestError) {
        setRestaurants([]);
        setMenuItems([]);
        setLoadError(requestError.response?.data?.message || "Unable to load restaurants and dishes right now.");
      } finally {
        setLoading(false);
      }
    };

    fetchCatalog();
  }, []);

  const restaurantMap = useMemo(
    () => new Map(restaurants.map((restaurant) => [String(restaurant._id), restaurant])),
    [restaurants],
  );

  const enrichedMenuItems = useMemo(
    () =>
      menuItems
        .map((item) => {
          const restaurantId = String(item.restaurant?._id || item.restaurant || "");
          const restaurant = restaurantMap.get(restaurantId);

          if (!restaurant) {
            return null;
          }

          return {
            ...item,
            restaurant,
          };
        })
        .filter(Boolean),
    [menuItems, restaurantMap],
  );

  const restaurantInsights = useMemo(() => {
    const nextInsights = new Map();

    enrichedMenuItems.forEach((item) => {
      const restaurantId = String(item.restaurant._id);
      const current = nextInsights.get(restaurantId) || {
        hasVegOptions: false,
        hasOffers: false,
        searchableDishText: "",
      };

      current.hasVegOptions = current.hasVegOptions || item.isVeg;
      current.hasOffers = current.hasOffers || Boolean(item.discountPrice);
      current.searchableDishText = `${current.searchableDishText} ${item.name} ${item.category} ${item.tags.join(" ")}`.trim();

      nextInsights.set(restaurantId, current);
    });

    return nextInsights;
  }, [enrichedMenuItems]);

  const cuisineOptions = useMemo(() => {
    const counts = restaurants.reduce((map, restaurant) => {
      restaurant.cuisine.forEach((cuisine) => {
        map.set(cuisine, (map.get(cuisine) || 0) + 1);
      });
      return map;
    }, new Map());

    return [
      "All cuisines",
      ...Array.from(counts.entries())
        .sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0]))
        .map(([cuisine]) => cuisine),
    ];
  }, [restaurants]);

  useEffect(() => {
    if (!cuisineOptions.includes(selectedCuisine)) {
      setSelectedCuisine("All cuisines");
    }
  }, [cuisineOptions, selectedCuisine]);

  const filteredRestaurants = useMemo(() => {
    const searchTerm = normalizeText(deferredSearch);

    return restaurants.filter((restaurant) => {
      const insight = restaurantInsights.get(String(restaurant._id));

      if (selectedCuisine !== "All cuisines" && !restaurant.cuisine.includes(selectedCuisine)) {
        return false;
      }

      if (vegOnly && !insight?.hasVegOptions) {
        return false;
      }

      if (offersOnly && !insight?.hasOffers) {
        return false;
      }

      if (fastDeliveryOnly && parseDeliveryMinutes(restaurant.deliveryTime) > 30) {
        return false;
      }

      return includesSearch(
        [
          restaurant.name,
          restaurant.description,
          restaurant.cuisine.join(" "),
          restaurant.address.area,
          restaurant.address.city,
          restaurant.address.state,
          insight?.searchableDishText,
        ],
        searchTerm,
      );
    });
  }, [deferredSearch, fastDeliveryOnly, offersOnly, restaurants, restaurantInsights, selectedCuisine, vegOnly]);

  const filteredMenuItems = useMemo(() => {
    const searchTerm = normalizeText(deferredSearch);

    return enrichedMenuItems.filter((item) => {
      if (selectedCuisine !== "All cuisines" && !item.restaurant.cuisine.includes(selectedCuisine)) {
        return false;
      }

      if (vegOnly && !item.isVeg) {
        return false;
      }

      if (offersOnly && !item.discountPrice) {
        return false;
      }

      if (fastDeliveryOnly && parseDeliveryMinutes(item.restaurant.deliveryTime) > 30) {
        return false;
      }

      return includesSearch(
        [
          item.name,
          item.description,
          item.category,
          item.tags.join(" "),
          item.restaurant.name,
          item.restaurant.cuisine.join(" "),
        ],
        searchTerm,
      );
    });
  }, [deferredSearch, enrichedMenuItems, fastDeliveryOnly, offersOnly, selectedCuisine, vegOnly]);

  const sortedRestaurants = useMemo(() => {
    const nextRestaurants = [...filteredRestaurants];

    switch (sortBy) {
      case "rating":
        nextRestaurants.sort((left, right) => right.rating - left.rating || left.name.localeCompare(right.name));
        break;
      case "delivery":
        nextRestaurants.sort(
          (left, right) =>
            parseDeliveryMinutes(left.deliveryTime) - parseDeliveryMinutes(right.deliveryTime) ||
            right.rating - left.rating,
        );
        break;
      case "price-low":
        nextRestaurants.sort(
          (left, right) =>
            Number(left.minOrder || 0) - Number(right.minOrder || 0) || right.rating - left.rating,
        );
        break;
      default:
        nextRestaurants.sort((left, right) => right.rating - left.rating || left.name.localeCompare(right.name));
        break;
    }

    return nextRestaurants;
  }, [filteredRestaurants, sortBy]);

  const sortedMenuItems = useMemo(() => {
    const nextMenuItems = [...filteredMenuItems];

    switch (sortBy) {
      case "rating":
        nextMenuItems.sort(
          (left, right) =>
            right.restaurant.rating - left.restaurant.rating ||
            (left.discountPrice || left.price) - (right.discountPrice || right.price),
        );
        break;
      case "delivery":
        nextMenuItems.sort(
          (left, right) =>
            parseDeliveryMinutes(left.restaurant.deliveryTime) - parseDeliveryMinutes(right.restaurant.deliveryTime) ||
            (left.discountPrice || left.price) - (right.discountPrice || right.price),
        );
        break;
      case "price-low":
        nextMenuItems.sort(
          (left, right) =>
            (left.discountPrice || left.price) - (right.discountPrice || right.price) ||
            left.name.localeCompare(right.name),
        );
        break;
      default:
        nextMenuItems.sort(
          (left, right) =>
            Number(Boolean(right.discountPrice)) - Number(Boolean(left.discountPrice)) ||
            right.restaurant.rating - left.restaurant.rating,
        );
        break;
    }

    return nextMenuItems;
  }, [filteredMenuItems, sortBy]);

  const featuredCuisines = useMemo(() => cuisineOptions.slice(1, 7), [cuisineOptions]);

  const featuredRestaurant = sortedRestaurants[0] || restaurants[0] || null;
  const hasActiveFilters =
    Boolean(search.trim()) ||
    resultType !== "all" ||
    sortBy !== "relevance" ||
    selectedCuisine !== "All cuisines" ||
    vegOnly ||
    offersOnly ||
    fastDeliveryOnly;

  const resetFilters = () => {
    setSearch("");
    setResultType("all");
    setSortBy("relevance");
    setSelectedCuisine("All cuisines");
    setVegOnly(false);
    setOffersOnly(false);
    setFastDeliveryOnly(false);
  };

  const handleAdd = async (menuItemId, restaurantSlug) => {
    if (!isAuthenticated) {
      navigate("/login", { state: { redirectTo: `/restaurants/${restaurantSlug}` } });
      return;
    }

    setAddingItemId(menuItemId);

    try {
      await addToCart(menuItemId, 1);
      toast.success("Added to cart.");
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Unable to add item right now.");
    } finally {
      setAddingItemId("");
    }
  };

  const featureCards = [
    {
      eyebrow: "Top restaurants",
      title: "Find the best places to eat in minutes",
      description:
        "Search by restaurant, cuisine, or dish name and jump straight into menus packed with customer favorites.",
      stat: `${restaurants.length}+ restaurants serving right now`,
      accent: "red",
    },
    {
      eyebrow: "Signature dishes",
      title: "Search dishes and compare meals at a glance",
      description:
        "Find a Korean fried chicken bowl, pizza, or biryani instantly, then jump into the restaurant serving it best.",
      stat: `${menuItems.length}+ dishes ready to discover`,
      accent: "orange",
    },
    {
      eyebrow: user ? "Ready for your next meal" : "Faster repeat orders",
      title: user ? `Hi ${user.name.split(" ")[0]}, what are you craving today?` : "Save your favorites and reorder in seconds",
      description: user
        ? "Your saved account, past orders, and cart are ready whenever you want another meal delivered."
        : "Create an account to save addresses, track deliveries, and come back to the dishes you love most.",
      stat: `${cartItems.length} item${cartItems.length === 1 ? "" : "s"} waiting in your cart`,
      accent: "slate",
    },
  ];

  const showRestaurants = resultType === "all" || resultType === "restaurants";
  const showDishes = resultType === "all" || resultType === "dishes";

  return (
    <PageContainer className="flex flex-col gap-8">
      <HeroSection
        user={user}
        cartCount={cartItems.length}
        restaurantCount={restaurants.length}
        featuredRestaurant={featuredRestaurant}
        featuredCuisines={featuredCuisines}
      />

      <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {featureCards.map((card) => (
          <FeatureCard key={card.title} {...card} />
        ))}
      </section>

      <section
        id="restaurants"
        className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-md sm:p-8"
      >
        <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div className="space-y-3">
            <span className="inline-flex rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#ff9f43]">
              Search across QuickBite
            </span>
            <div className="space-y-2">
              <h2 className="text-2xl font-semibold text-[#1e293b]">Restaurants and dishes in one search</h2>
              <p className="max-w-3xl text-base leading-7 text-[#64748b]">
                Search for a restaurant, cuisine, or dish name, then narrow results with quick filters that match how
                people actually order.
              </p>
            </div>
          </div>

          <div className="w-full xl:max-w-xl">
            <label className="block text-sm font-semibold text-[#1e293b]" htmlFor="catalog-search">
              Search
            </label>
            <div className="mt-2 flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 transition focus-within:border-red-300 focus-within:bg-white focus-within:ring-4 focus-within:ring-red-100">
              <input
                id="catalog-search"
                className="w-full bg-transparent text-base text-[#1e293b] outline-none placeholder:text-[#94a3b8]"
                placeholder="Try korean fried chicken, pizza, biryani, Seoul Bowl Club..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              {search ? (
                <button
                  type="button"
                  className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-[#475569] transition hover:bg-slate-300"
                  onClick={() => setSearch("")}
                >
                  Clear
                </button>
              ) : null}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {resultTypeOptions.map((option) => (
            <button
              key={option.id}
              type="button"
              className={filterChipClassName(resultType === option.id)}
              onClick={() => setResultType(option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="text-sm font-semibold text-[#1e293b]">Sort by</span>
          {sortOptions.map((option) => (
            <button
              key={option.id}
              type="button"
              className={filterChipClassName(sortBy === option.id)}
              onClick={() => setSortBy(option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          {cuisineOptions.slice(0, 9).map((cuisine) => (
            <button
              key={cuisine}
              type="button"
              className={filterChipClassName(selectedCuisine === cuisine)}
              onClick={() => setSelectedCuisine(cuisine)}
            >
              {cuisine}
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            className={filterChipClassName(vegOnly)}
            onClick={() => setVegOnly((current) => !current)}
          >
            Veg options
          </button>
          <button
            type="button"
            className={filterChipClassName(offersOnly)}
            onClick={() => setOffersOnly((current) => !current)}
          >
            Offers available
          </button>
          <button
            type="button"
            className={filterChipClassName(fastDeliveryOnly)}
            onClick={() => setFastDeliveryOnly((current) => !current)}
          >
            30 min or less
          </button>
          {hasActiveFilters ? (
            <button
              type="button"
              className="rounded-full px-3 py-2 text-sm font-semibold text-[#475569] transition hover:text-[#1e293b]"
              onClick={resetFilters}
            >
              Reset filters
            </button>
          ) : null}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-[#64748b]">
          <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-[#1e293b]">
            {sortedRestaurants.length} restaurant{sortedRestaurants.length === 1 ? "" : "s"}
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-[#1e293b]">
            {sortedMenuItems.length} dish{sortedMenuItems.length === 1 ? "" : "es"}
          </span>
          <span>Search feels instant because filtering happens directly on the loaded catalog.</span>
        </div>

        {loadError ? (
          <Card className="mt-6 border-red-100 bg-red-50 p-4 text-sm font-medium text-red-600">
            {loadError}
          </Card>
        ) : null}

        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-md"
              >
                <div className="h-52 animate-pulse bg-slate-200" />
                <div className="space-y-3 p-6">
                  <div className="h-5 w-2/3 animate-pulse rounded bg-slate-200" />
                  <div className="h-4 w-full animate-pulse rounded bg-slate-200" />
                  <div className="h-4 w-4/5 animate-pulse rounded bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {!loading && !sortedRestaurants.length && !sortedMenuItems.length ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
            <h3 className="text-xl font-semibold text-[#1e293b]">No matches yet.</h3>
            <p className="mt-2 text-base text-[#64748b]">
              Try a different dish name, cuisine, or restaurant. You can also clear the filters to broaden the search.
            </p>
          </div>
        ) : null}

        {!loading && showRestaurants && sortedRestaurants.length ? (
          <div className="mt-8 space-y-5">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h3 className="text-xl font-semibold text-[#1e293b]">Restaurants</h3>
                <p className="text-sm text-[#64748b]">Places that match your search, cuisine, and delivery filters.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
              {sortedRestaurants.map((restaurant) => (
                <RestaurantCard key={restaurant._id} restaurant={restaurant} />
              ))}
            </div>
          </div>
        ) : null}

        {!loading && showDishes && sortedMenuItems.length ? (
          <div className="mt-8 space-y-5">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h3 className="text-xl font-semibold text-[#1e293b]">Matching dishes</h3>
                <p className="text-sm text-[#64748b]">Jump straight to the meal you already know you want.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {sortedMenuItems.map((item) => (
                <article
                  key={item._id}
                  className="overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-md transition duration-200 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="relative">
                    <img src={item.image} alt={item.name} className="h-52 w-full object-cover" />
                    <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          item.isVeg ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {item.isVeg ? "Veg" : "Non-veg"}
                      </span>
                      <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-[#1e293b]">
                        {item.prepTime} min
                      </span>
                    </div>
                  </div>

                  <div className="space-y-4 p-6">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h4 className="text-lg font-semibold text-[#1e293b]">{item.name}</h4>
                          <p className="text-sm font-medium text-[#ff4d4f]">{item.restaurant.name}</p>
                        </div>
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-[#475569]">
                          {item.category}
                        </span>
                      </div>
                      <p className="line-clamp-2 text-sm leading-6 text-[#64748b]">{item.description}</p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-[#ff9f43]">
                        {item.spiceLevel} spice
                      </span>
                      {item.tags.slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-[#64748b]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <strong className="text-lg font-bold text-[#1e293b]">
                          Rs. {item.discountPrice || item.price}
                        </strong>
                        {item.discountPrice ? (
                          <span className="ml-2 text-sm text-[#94a3b8] line-through">Rs. {item.price}</span>
                        ) : null}
                      </div>
                      <button
                        type="button"
                        className="rounded-lg bg-[#ff4d4f] px-4 py-2 text-sm font-semibold text-white shadow transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-70"
                        onClick={() => handleAdd(item._id, item.restaurant.slug)}
                        disabled={addingItemId === item._id}
                      >
                        {addingItemId === item._id ? "Adding..." : "Add"}
                      </button>
                    </div>

                    <Link
                      to={`/restaurants/${item.restaurant.slug}`}
                      className="inline-flex text-sm font-semibold text-[#2563eb] transition hover:text-blue-700"
                    >
                      View restaurant menu
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : null}
      </section>
    </PageContainer>
  );
};

export default HomePage;
