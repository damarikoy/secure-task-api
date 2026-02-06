const express = require("express");
const { register, login, logout, me } = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");

module.exports = (db) => {
  const router = express.Router();

  router.post("/register", (req, res) => register(req, res, db));
  router.post("/login", (req, res) => login(req, res, db));
  router.post("/logout", (req, res) => logout(req, res));
  router.get("/me", authMiddleware, (req, res) => me(req, res, db));

  return router;
};

