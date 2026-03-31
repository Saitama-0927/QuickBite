import dotenv from "dotenv";

import connectDB from "../config/db.js";
import MenuItem from "../models/MenuItem.js";
import Restaurant from "../models/Restaurant.js";
import { menuByRestaurant, restaurants } from "./catalogData.js";

dotenv.config();

const syncCatalog = async () => {
  try {
    await connectDB();

    for (const restaurantData of restaurants) {
      const restaurant = await Restaurant.findOneAndUpdate(
        { slug: restaurantData.slug },
        { $set: restaurantData },
        {
          new: true,
          upsert: true,
          runValidators: true,
          setDefaultsOnInsert: true,
        },
      );

      const menuItems = menuByRestaurant[restaurant.slug] || [];

      for (const item of menuItems) {
        await MenuItem.findOneAndUpdate(
          { restaurant: restaurant._id, name: item.name },
          {
            $set: {
              ...item,
              restaurant: restaurant._id,
            },
          },
          {
            new: true,
            upsert: true,
            runValidators: true,
            setDefaultsOnInsert: true,
          },
        );
      }
    }

    console.log("QuickBite catalog synced successfully");
    process.exit(0);
  } catch (error) {
    console.error("QuickBite catalog sync failed", error);
    process.exit(1);
  }
};

syncCatalog();
