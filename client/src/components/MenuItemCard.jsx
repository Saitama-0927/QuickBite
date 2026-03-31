import Badge from "./Badge.jsx";
import Button from "./Button.jsx";
import Card from "./Card.jsx";

const MenuItemCard = ({ item, onAdd, isAdding }) => (
  <Card as="article" className="overflow-hidden p-0">
    <div className="relative">
      <img src={item.image} alt={item.name} className="h-52 w-full object-cover" />
      <div className="absolute left-4 top-4 flex flex-wrap gap-2">
        <Badge tone={item.isVeg ? "green" : "red"}>{item.isVeg ? "Veg" : "Non-veg"}</Badge>
        <Badge tone="gray">{item.prepTime} min</Badge>
      </div>
    </div>

    <div className="space-y-4 p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-2">
          <h3 className="text-lg font-semibold text-gray-800">{item.name}</h3>
          <p className="line-clamp-3 text-sm leading-6 text-gray-600">{item.description}</p>
        </div>
        <Badge tone="gray" className="shrink-0">
          {item.category}
        </Badge>
      </div>

      <div className="flex flex-wrap gap-2">
        <Badge tone="yellow">{item.spiceLevel} spice</Badge>
        {item.tags.slice(0, 3).map((tag) => (
          <Badge key={tag} tone="gray">
            {tag}
          </Badge>
        ))}
      </div>

      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-lg font-bold text-gray-800">Rs. {item.discountPrice || item.price}</p>
          {item.discountPrice ? <p className="text-sm text-gray-400 line-through">Rs. {item.price}</p> : null}
        </div>

        <Button onClick={() => onAdd(item._id)} disabled={isAdding}>
          {isAdding ? "Adding..." : "Add"}
        </Button>
      </div>
    </div>
  </Card>
);

export default MenuItemCard;
