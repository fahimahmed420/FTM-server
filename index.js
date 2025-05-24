<<<<<<< HEAD
require('dotenv').config();
const { MongoClient, ServerApiVersion } = require('mongodb');
const express = require('express');
const cors = require('cors');
const app = express();
=======
const express = require('express');
const cors = require('cors');
const app = express();
require('dotenv').config();
const { MongoClient, ServerApiVersion } = require('mongodb');
>>>>>>> 60f3902817e3ee90133480bfeb10307f8a33f8c3
const port = process.env.PORT || 3000;
const { ObjectId } = require('mongodb');

app.use(cors());
app.use(express.json());


const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@assignment-10.7fsywgg.mongodb.net/?retryWrites=true&w=majority&appName=assignment-10`;


const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {
    try {
<<<<<<< HEAD
        // Connect the client to the server
=======
        // Connect the client to the server	(optional starting in v4.7)
>>>>>>> 60f3902817e3ee90133480bfeb10307f8a33f8c3
       

        const taskCollection = client.db('taskDB').collection('tasks')

        // for getting tasks from server
        app.get('/addtask', async (req, res) => {
            const result = await taskCollection.find().toArray();
            res.send(result);
        })

        // getting task details
        app.get('/addtask/:id', async (req, res) => {
            const id = req.params.id;

            if (!ObjectId.isValid(id)) {
                return res.status(400).send({ error: 'Invalid ID format' });
            }

            try {
                const task = await taskCollection.findOne({ _id: new ObjectId(id) });

                if (!task) {
                    return res.status(404).send({ error: 'Task not found' });
                }

                res.send(task);
            } catch (err) {
                console.error(err);
                res.status(500).send({ error: 'Internal server error' });
            }
        });

        // getting all my posted data(for current user)
        app.get('/mytasks', async (req, res) => {
            const email = req.query.email;

            if (!email) {
                return res.status(400).send({ error: 'Email query parameter is required.' });
            }

            try {
                const tasks = await taskCollection.find({ email }).toArray();
                res.send(tasks);
            } catch (err) {
                console.error(err);
                res.status(500).send({ error: 'Internal server error' });
            }
        });


        // deleting personal task data
        app.delete('/task/:id', async (req, res) => {
            const { id } = req.params;
            const { ObjectId } = require('mongodb');

            if (!ObjectId.isValid(id)) {
                return res.status(400).send({ error: 'Invalid ID' });
            }

            try {
                const result = await taskCollection.deleteOne({ _id: new ObjectId(id) });
                if (result.deletedCount === 1) {
                    res.send({ success: true });
                } else {
                    res.status(404).send({ error: 'Task not found' });
                }
            } catch (err) {
                console.error(err);
                res.status(500).send({ error: 'Internal server error' });
            }
        });


        // updating tasks
        app.get('/task/:id', async (req, res) => {
            const { id } = req.params;
            const { ObjectId } = require('mongodb');
            const task = await taskCollection.findOne({ _id: new ObjectId(id) });
            res.send(task);
        });

        app.put('/task/:id', async (req, res) => {
            const { id } = req.params;
            const { ObjectId } = require('mongodb');
            const updatedTask = req.body;

            const result = await taskCollection.updateOne(
                { _id: new ObjectId(id) },
                { $set: updatedTask }
            );
            res.send(result);
        });


        // for bidding
        app.post('/addTask/:id/bid', async (req, res) => {
            const id = req.params.id;
            const bid = req.body;
            const result = await taskCollection.updateOne(
                { _id: new ObjectId(id) },
                { $push: { bids: bid } }
            );
            res.send(result);
        });


        // GET 6 most recent deadline tasks
        app.get('/recent-tasks', async (req, res) => {
            try {
                const tasks = await taskCollection
                    .find()
                    .sort({ deadline: 1 })
                    .limit(6)
                    .toArray();

                res.send(tasks);
            } catch (err) {
                console.error(err);
                res.status(500).send({ error: 'Failed to fetch recent tasks' });
            }
        });





        // FOR ADDING TASKS
        app.post('/addtask', async (req, res) => {
            const newTask = req.body;
            const result = await taskCollection.insertOne(newTask);
            res.send(result)
        })

        // Get all bidders for a task
        app.get('/tasks/:id/bidders', async (req, res) => {
            const { id } = req.params;

            if (!ObjectId.isValid(id)) {
                return res.status(400).send({ error: 'Invalid task ID' });
            }

            try {
                const task = await taskCollection.findOne({ _id: new ObjectId(id) });

                if (!task) {
                    return res.status(404).send({ error: 'Task not found' });
                }

                const bidders = task.bids || [];
                res.send(bidders);
            } catch (err) {
                console.error(err);
                res.status(500).send({ error: 'Internal server error' });
            }
        });




        // Send a ping to confirm a successful connection
       
        console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } finally {
        // Ensures that the client will close when you finish/error
        // await client.close();
    }
}
run().catch(console.dir);


app.get('/', (req, res) => {
    res.send('server is live.')
})


app.listen(port, () => {
    console.log(`server is running on port ${port}`);
})