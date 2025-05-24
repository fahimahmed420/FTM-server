const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB setup
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@assignment-10.7fsywgg.mongodb.net/?retryWrites=true&w=majority&appName=assignment-10`;
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

let taskCollection;

async function connectDB() {
  if (!client.topology || !client.topology.isConnected()) {
    await client.connect();
    console.log('✅ Connected to MongoDB');
  }
  const db = client.db('taskDB');
  taskCollection = db.collection('tasks');
}

// Middleware to ensure DB is connected
app.use(async (req, res, next) => {
  try {
    if (!taskCollection) await connectDB();
    next();
  } catch (err) {
    console.error(' DB connection error', err);
    res.status(500).send('Database connection error');
  }
});

// Routes

app.get('/', (req, res) => {
  res.send('server is live.');
});

app.get('/addtask', async (req, res) => {
  const result = await taskCollection.find().toArray();
  res.send(result);
});

app.get('/addtask/:id', async (req, res) => {
  const id = req.params.id;
  if (!ObjectId.isValid(id)) return res.status(400).send({ error: 'Invalid ID' });
  const task = await taskCollection.findOne({ _id: new ObjectId(id) });
  task ? res.send(task) : res.status(404).send({ error: 'Not found' });
});

app.get('/mytasks', async (req, res) => {
  const email = req.query.email;
  if (!email) return res.status(400).send({ error: 'Email required' });
  const tasks = await taskCollection.find({ email }).toArray();
  res.send(tasks);
});

app.delete('/task/:id', async (req, res) => {
  const { id } = req.params;
  if (!ObjectId.isValid(id)) return res.status(400).send({ error: 'Invalid ID' });
  const result = await taskCollection.deleteOne({ _id: new ObjectId(id) });
  result.deletedCount === 1
    ? res.send({ success: true })
    : res.status(404).send({ error: 'Not found' });
});

app.put('/task/:id', async (req, res) => {
  const { id } = req.params;
  const updatedTask = req.body;
  const result = await taskCollection.updateOne(
    { _id: new ObjectId(id) },
    { $set: updatedTask }
  );
  res.send(result);
});

app.get('/task/:id', async (req, res) => {
  const { id } = req.params;
  const task = await taskCollection.findOne({ _id: new ObjectId(id) });
  res.send(task);
});

app.post('/addTask/:id/bid', async (req, res) => {
  const id = req.params.id;
  const bid = req.body;
  const result = await taskCollection.updateOne(
    { _id: new ObjectId(id) },
    { $push: { bids: bid } }
  );
  res.send(result);
});

app.get('/recent-tasks', async (req, res) => {
  const tasks = await taskCollection
    .find()
    .sort({ deadline: 1 })
    .limit(6)
    .toArray();
  res.send(tasks);
});

app.post('/addtask', async (req, res) => {
  const newTask = req.body;
  const result = await taskCollection.insertOne(newTask);
  res.send(result);
});

app.get('/tasks/:id/bidders', async (req, res) => {
  const { id } = req.params;
  if (!ObjectId.isValid(id)) return res.status(400).send({ error: 'Invalid task ID' });

  const task = await taskCollection.findOne({ _id: new ObjectId(id) });
  if (!task) return res.status(404).send({ error: 'Task not found' });

  const bidders = task.bids || [];
  res.send(bidders);
});

module.exports = app;
