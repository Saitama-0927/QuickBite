import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

import app from "./app.js";
import connectDB from "./config/db.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
  path: path.resolve(__dirname, "../.env"),
});

const port = process.env.PORT || 5000;

await connectDB();

app.listen(port, () => {
  console.log(`API server running on port ${port}`);
});
