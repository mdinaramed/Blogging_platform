require('dotenv').config()
const mongoose = require('mongoose')
const express = require('express')
const app = express()
const PORT = process.env.PORT || 3000

app.use(express.json())
app.use(express.urlencoded({extended: true}))

app.use(express.static("public"));
app.get("/", (req, res) => res.sendFile(__dirname + "/views/index.html"));

app.get('/', (req, res) => res.send("App works!"))

const BlogSchema = new mongoose.Schema({
    title: { type: String, required: true },
    body:  { type: String, required: true },
    author : {type: String, default: 'Anonymous'}},
    { timestamps: true }
);

const Blog = mongoose.model('Blog', BlogSchema);

app.post('/blogs', async (req, res) => {
    try {
        const { title, body, author } = req.body;

        if (!title || !body) {
            return res.status(400).json({ error: 'Title and body are required.' });
        }
        const created = await Blog.create({ title, body, author });
        res.status(201).json(created);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }   
});

app.get('/blogs', async (req, res) => {
    try {
        const blogs = await Blog.find().sort({ createdAt: -1 });
        return res.json(blogs);
    } catch (error) {
        return res.status(500).json({ error: 'Internal Server Error' });
    }
});

app.get('/blogs/:id', async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);
        if (!blog) return res.status(404).json({ error: 'Blog not found' });
        return res.json(blog);
        } catch (error) {
        return res.status(400).json({ error: 'Invalid Blog ID' });  
    }
});

app.put('/blogs/:id', async (req, res) => {
    try {
        const { title, body, author } = req.body;
        if (!title || !body) {
            return res.status(400).json({ error: 'Title and body are required.' });
        }
        const updated = await Blog.findByIdAndUpdate(
            req.params.id,
            { title, body, author },
            { new: true, runValidators: true } 
        );
        if (!updated) return res.status(404).json({ error: 'Blog not found' });
        return res.json(updated);
    } catch (error) {
        return res.status(400).json({ error: 'Invalid Blog ID' });
    } 
});

app.delete('/blogs/:id', async (req, res) => {
    try {
        const deleted = await Blog.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ error: 'Blog not found' });
        return res.json({ message: 'Blog deleted successfully' });
    } catch (error) {
        return res.status(400).json({ error: 'Invalid Blog ID' });
    } 
});

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("Connected to MongoDB")

        app.listen(PORT, () => console.log(`Running on http://localhost:3000`))
    })
    .catch((err) => console.log(err.message))
