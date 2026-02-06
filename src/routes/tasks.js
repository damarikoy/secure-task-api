const express = require("express");
const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
} = require("../controllers/taskController");
const authMiddleware = require("../middleware/authMiddleware");

module.exports = (db) => {
  const router = express.Router();

  // GET all tasks
  router.get("/", authMiddleware, (req, res) =>
    getTasks(req, res, db)
  );

  // GET task by id
  router.get("/:id", authMiddleware, (req, res) =>
    getTaskById(req, res, db)
  );

  // CREATE task
  router.post("/", authMiddleware, (req, res) =>
    createTask(req, res, db)
  );

  // UPDATE task (PUT — full update)
  router.put("/:id", authMiddleware, (req, res) =>
    updateTask(req, res, db)
  );

  // UPDATE task (PATCH — partial update)
  router.patch("/:id", authMiddleware, (req, res) =>
    updateTask(req, res, db)
  );

  // DELETE task
  router.delete("/:id", authMiddleware, (req, res) =>
    deleteTask(req, res, db)
  );

  return router;
};
