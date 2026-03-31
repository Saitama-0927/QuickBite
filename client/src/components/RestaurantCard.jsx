import { Link } from "react-router-dom";

const RestaurantCard = ({ restaurant }) => {
  const primaryCuisine = restaurant.cuisine.slice(0, 2).join(" • ");

  return (
    <Link
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-md transition duration-200 hover:-translate-y-1 hover:shadow-lg"
      to={`/restaurants/${restaurant.slug}`}
    >
      <div className="relative">
        <img
          src={restaurant.image}
          alt={restaurant.name}
          className="h-52 w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900/70 to-transparent p-4">
          <span className="inline-flex rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-[#1e293b]">
            {restaurant.deliveryTime}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h3 className="text-lg font-semibold text-[#1e293b]">{restaurant.name}</h3>
            <p className="line-clamp-2 text-sm leading-6 text-[#64748b]">{restaurant.description}</p>
          </div>
          <span className="inline-flex shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700">
            {restaurant.rating.toFixed(1)}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {restaurant.cuisine.slice(0, 3).map((item) => (
            <span key={item} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-[#64748b]">
              {item}
            </span>
          ))}
        </div>

        <div className="space-y-2 text-sm text-[#64748b]">
          <p>{primaryCuisine}</p>
          <p>
            {restaurant.address.area}, {restaurant.address.city}
          </p>
        </div>

        <div className="mt-auto flex flex-wrap gap-2 pt-2">
          <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-[#ff4d4f]">
            Delivery Rs. {restaurant.deliveryFee}
          </span>
          <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-[#ff9f43]">
            Min Rs. {restaurant.minOrder}
          </span>
        </div>
      </div>
    </Link>
  );
};

export default RestaurantCard;
