import express from "express";
import cors from "cors";
import rfqRoutes from "./routes/rfqRoutes.js";
import bidRoutes from "./routes/bidRoutes.js";
import User from "./models/User.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "RFQ British Auction API is running" });
});

app.post("/api/users/seed", async (req, res) => {
  try {
    const users = await User.insertMany([
      { name: "Buyer One", email: "buyer@test.com", role: "buyer" },
      { name: "Supplier One", email: "supplier1@test.com", role: "supplier" },
      { name: "Supplier Two", email: "supplier2@test.com", role: "supplier" },
    ]);

    res.status(201).json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.use("/api/rfqs", rfqRoutes);
app.use("/api/rfqs", bidRoutes);

export default app;
