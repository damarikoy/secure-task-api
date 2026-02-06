const { ObjectId } = require("mongodb");

async function createTask(req, res, db) {
  const { title, description } = req.body;

  if (!title || !description) {
    return res.status(400).json({ error: "Missing fields" });
  }

  const task = {
    title,
    description,
    status: "pending",
    ownerId: new ObjectId(req.user.id),
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const result = await db.collection("tasks").insertOne(task);
  res.status(201).json({ id: result.insertedId, ...task });
}

async function getTasks(req, res, db) {
  const tasks = await db.collection("tasks").find({}).toArray();
  res.json(tasks);
}

async function getTaskById(req, res, db) {
  try {
    const task = await db
      .collection("tasks")
      .findOne({ _id: new ObjectId(req.params.id) });

    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.json(task);
  } catch {
    res.status(400).json({ error: "Invalid task ID" });
  }
}

async function updateTask(req, res, db) {
  const { status } = req.body;

  if (!["pending", "completed"].includes(status)) {
    return res.status(400).json({ error: "Invalid status value" });
  }

  const task = await db
    .collection("tasks")
    .findOne({ _id: new ObjectId(req.params.id) });

  if (!task) {
    return res.status(404).json({ error: "Task not found" });
  }

  if (
    task.ownerId.toString() !== req.user.id &&
    req.user.role !== "admin"
  ) {
    return res.status(403).json({ error: "Forbidden" });
  }

  await db.collection("tasks").updateOne(
    { _id: task._id },
    {
      $set: {
        status,
        updatedAt: new Date(),
      },
    }
  );

  res.json({ message: "Task updated" });
}

async function deleteTask(req, res, db) {
  const task = await db
    .collection("tasks")
    .findOne({ _id: new ObjectId(req.params.id) });

  if (!task) {
    return res.status(404).json({ error: "Task not found" });
  }

  if (
    task.ownerId.toString() !== req.user.id &&
    req.user.role !== "admin"
  ) {
    return res.status(403).json({ error: "Forbidden" });
  }

  await db.collection("tasks").deleteOne({ _id: task._id });
  res.json({ message: "Task deleted" });
}

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
};
