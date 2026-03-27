// ===== Load environment variables =====
require('dotenv').config();

const express = require('express');
const path = require('path');
const mongoose = require('mongoose');

const app = express();
const port = process.env.PORT || 3000;

// ===== MongoDB Connection =====
const mongoURI = process.env.MONGO_URI;

mongoose.connect(mongoURI)
  .then(() => console.log('✅ MongoDB Atlas Connected'))
  .catch(err => console.error('❌ MongoDB Atlas Connection Error:', err));

// ===== Schema =====
const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  status: { type: String, default: "Draft" },
  category: { type: String, default: "General" },
  createdAt: { type: Date, default: Date.now },
  updatedAt: Date
});

const Project = mongoose.model('Project', projectSchema);

// ===== Middleware =====
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ===== View Engine =====
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ================= ROUTES =================

// HOME
app.get('/', async (req, res) => {
  try {
    const works = await Project.find();
    res.render('home', { works });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching projects");
  }
});

// CREATE PAGE
app.get('/create', (req, res) => {
  res.render('create');
});

// CREATE PROJECT
app.post('/create', async (req, res) => {
  const { title, description, status, category } = req.body;

  if (!title || !description) {
    return res.status(400).send("Title and Description are required");
  }

  try {
    const newProject = new Project({
      title,
      description,
      status,
      category
    });

    await newProject.save();
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.status(500).send("Error creating project");
  }
});

// VIEW PAGE
app.get('/view/:id', async (req, res) => {
  try {
    const work = await Project.findById(req.params.id);

    if (!work) {
      return res.status(404).send("Project not found");
    }

    res.render('view', { work });
  } catch (err) {
    console.error(err);
    res.status(400).send("Invalid ID");
  }
});

// EDIT PAGE
app.get('/edit/:id', async (req, res) => {
  try {
    const work = await Project.findById(req.params.id);

    if (!work) {
      return res.status(404).send("Project not found");
    }

    res.render('edit', { work });
  } catch (err) {
    console.error(err);
    res.status(400).send("Invalid ID");
  }
});

// UPDATE PROJECT
app.post('/edit/:id', async (req, res) => {
  const { title, description, status, category } = req.body;

  try {
    await Project.findByIdAndUpdate(req.params.id, {
      title,
      description,
      status,
      category,
      updatedAt: new Date()
    });

    res.redirect('/view/' + req.params.id);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error updating project");
  }
});

// DELETE PROJECT
app.post('/delete/:id', async (req, res) => {
  try {
    await Project.findByIdAndDelete(req.params.id);
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.status(500).send("Error deleting project");
  }
});

// START SERVER
app.listen(port, () => {
  console.log(`🚀 Server running at http://localhost:${port}`);
});