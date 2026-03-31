import dotenv from "dotenv";
import { fileURLToPath } from "url";

import connectDB from "../config/db.js";
import MenuItem from "../models/MenuItem.js";
import Restaurant from "../models/Restaurant.js";
import { menuByRestaurant, restaurants } from "./catalogData.js";

dotenv.config();

export const seedRestaurants = async () => {
  try {
    await connectDB();

    await Promise.all([MenuItem.deleteMany(), Restaurant.deleteMany()]);

    const createdRestaurants = await Restaurant.insertMany(restaurants);

    const menuItems = createdRestaurants.flatMap((restaurant) =>
      (menuByRestaurant[restaurant.slug] || []).map((item) => ({
        ...item,
        restaurant: restaurant._id,
      })),
    );

    await MenuItem.insertMany(menuItems);

    console.log(
      `Seeded ${createdRestaurants.length} restaurants and ${menuItems.length} menu items successfully.`,
    );
    return { restaurants: createdRestaurants.length, menuItems: menuItems.length };
  } catch (error) {
    console.error("Restaurant seed failed", error);
    throw error;
  }
};

const runSeed = async () => {
  try {
    await seedRestaurants();
    process.exit(0);
  } catch {
    process.exit(1);
  }
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runSeed();
}

export { restaurants, menuByRestaurant } from "./catalogData.js";

export default seedRestaurants;
