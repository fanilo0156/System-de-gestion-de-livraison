const express = require("express");
const db = require("./config/db");
const cors = require("cors");

const app = express();

app.use(express.json());

app.use(cors({
  origin: "http://localhost:5173",
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

// test route
app.get("/", (req, res) => {
  res.send("API Livraison OK");
});

// IMPORT ROUTES
const authRoutes = require("./routes/auth.routes");
const livraisonRoutes = require("./routes/livraison.routes");
const userRoutes = require("./routes/user.routes");
const produitRoutes = require("./routes/produit.routes");

// USE ROUTES
app.use("/api", authRoutes);
app.use("/api", livraisonRoutes);
app.use("/api", userRoutes);
app.use("/api", produitRoutes);

// ERROR HANDLER (ATAO FARANY)
const errorHandler = require("./middlewares/error.middleware");
app.use(errorHandler);

module.exports = app;