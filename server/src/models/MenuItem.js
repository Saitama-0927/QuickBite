import mongoose from "mongoose";

const menuItemSchema = new mongoose.Schema(
  {
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      required: true,
    },
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    image: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    discountPrice: {
      type: Number,
      default: 0,
      min: 0,
      validate: {
        validator(value) {
          return value <= this.price;
        },
        message: "Discount price cannot exceed price",
      },
    },
    isVeg: { type: Boolean, default: false },
    isAvailable: { type: Boolean, default: true },
    spiceLevel: {
      type: String,
      enum: ["mild", "medium", "hot"],
      default: "medium",
    },
    prepTime: { type: Number, default: 20, min: 1 },
    tags: [{ type: String }],
  },
  { timestamps: true },
);

const MenuItem = mongoose.model("MenuItem", menuItemSchema);

export default MenuItem;
