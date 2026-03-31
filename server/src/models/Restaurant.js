import mongoose from "mongoose";

const restaurantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, required: true },
    cuisine: [{ type: String }],
    image: { type: String, required: true },
    rating: { type: Number, default: 4.3, min: 0, max: 5 },
    deliveryTime: { type: String, default: "30-40 min" },
    deliveryFee: { type: Number, default: 49, min: 0 },
    minOrder: { type: Number, default: 199, min: 0 },
    isActive: { type: Boolean, default: true },
    address: {
      area: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
    },
  },
  { timestamps: true },
);

const Restaurant = mongoose.model("Restaurant", restaurantSchema);

export default Restaurant;
