import { Link } from "react-router-dom";

const HeroSection = ({ user, cartCount, restaurantCount, featuredRestaurant, featuredCuisines }) => {
  const cuisinePreview = featuredCuisines.slice(0, 4);

  return (
    <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="rounded-[28px] border border-slate-200 bg-white p-8 shadow-md sm:p-10">
        <span className="inline-flex rounded-full bg-red-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#ff4d4f]">
          Fresh meals from local restaurants
        </span>
        <div className="mt-5 space-y-4">
          <h1 className="max-w-3xl text-4xl font-bold leading-tight text-[#1e293b] sm:text-5xl">
            Order biryani, burgers, pizza, and more from the best restaurants near you.
          </h1>
          <p className="max-w-2xl text-base leading-8 text-[#64748b] sm:text-lg">
            Explore popular restaurants, discover signature dishes, and get your favorite meals
            delivered hot and fresh without the wait.
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <a
            href="#restaurants"
            className="inline-flex items-center justify-center rounded-lg bg-[#ff4d4f] px-6 py-3 text-sm font-semibold text-white shadow hover:bg-red-600"
          >
            Explore restaurants
          </a>
          <Link
            to={user ? "/orders" : "/login"}
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 px-6 py-3 text-sm font-semibold text-[#1e293b] shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
          >
            {user ? "View your orders" : "Sign in to order faster"}
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-2xl font-bold text-[#1e293b]">{restaurantCount}+</p>
            <p className="mt-1 text-sm text-[#64748b]">Restaurants ready to order</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-2xl font-bold text-[#1e293b]">{cartCount}</p>
            <p className="mt-1 text-sm text-[#64748b]">Items currently in cart</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-2xl font-bold text-[#1e293b]">24/7</p>
            <p className="mt-1 text-sm text-[#64748b]">Hunger support for every craving</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6">
        <article className="relative overflow-hidden rounded-[28px] bg-[#0f172a] p-8 text-white shadow-md">
          {featuredRestaurant?.image ? (
            <>
              <img
                src={featuredRestaurant.image}
                alt={featuredRestaurant.name}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-slate-950/55" />
            </>
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,159,67,0.35),transparent_30%),radial-gradient(circle_at_bottom_left,rgba(255,77,79,0.28),transparent_35%)]" />
          )}

          <div className="relative z-10 space-y-5">
            <span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-white">
              Spotlight kitchen
            </span>
            <div className="space-y-2">
              <h2 className="text-2xl font-semibold text-white">
                {featuredRestaurant?.name || "Your next favorite meal is waiting"}
              </h2>
              <p className="max-w-md text-sm leading-7 text-slate-200">
                {featuredRestaurant?.description ||
                  "Explore chef specials, best-selling dishes, and comforting meals from top-rated kitchens."}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {cuisinePreview.length
                ? cuisinePreview.map((cuisine) => (
                    <span
                      key={cuisine}
                      className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-sm font-medium text-white"
                    >
                      {cuisine}
                    </span>
                  ))
                : null}
            </div>
          </div>
        </article>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#64748b]">Your dining profile</p>
            <h3 className="mt-3 text-2xl font-semibold text-[#1e293b]">{user?.name || "Guest user"}</h3>
            <p className="mt-2 text-sm leading-7 text-[#64748b]">
              {user?.email || "Sign in to save delivery addresses, reorder favorite dishes, and track every meal."}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#64748b]">Why food lovers stay</p>
            <ul className="mt-3 space-y-3 text-sm leading-7 text-[#64748b]">
              <li>Popular cuisines and restaurants are easy to browse.</li>
              <li>Dish details, prices, and delivery info stay clear.</li>
              <li>Ordering works smoothly on both mobile and desktop.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
