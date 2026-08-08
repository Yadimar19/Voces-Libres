const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const app = express();

// Middleware
app.use(express.json());
app.use(cors()); // Habilita CORS para permitir peticiones desde el frontend

// Conexión a MongoDB (sin opciones obsoletas)
mongoose.connect('mongodb://localhost/voceslibres')
    .then(() => console.log('Conectado a MongoDB'))
    .catch(err => console.error('Error al conectar a MongoDB:', err));

// Schemas
const userSchema = new mongoose.Schema({
    name: String,
    email: { type: String, unique: true },
    password: String
});
const User = mongoose.model('User', userSchema);

const postSchema = new mongoose.Schema({
    title: String,
    type: String,
    tags: String,
    content: String,
    userId: String,
    date: { type: Date, default: Date.now },
    likes: { type: Number, default: 0 },
    comments: { type: Number, default: 0 }
});
const Post = mongoose.model('Post', postSchema);

// ==================== RUTAS DE USUARIOS ====================

app.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        
        // Verifica si el usuario ya existe
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).send('El usuario ya existe');
        }
        
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new User({ name, email, password: hashedPassword });
        await user.save();
        res.status(201).json({ message: 'Usuario registrado exitosamente', userId: user._id });
    } catch (error) {
        console.error('Error en registro:', error);
        res.status(500).send('Error al registrar usuario');
    }
});

app.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        const passwordMatches = user && await bcrypt.compare(password, user.password);
        
        if (passwordMatches) {
            res.json({ message: 'Inicio de sesión exitoso', userId: user._id, name: user.name });
        } else {
            res.status(401).send('Credenciales inválidas');
        }
    } catch (error) {
        console.error('Error en login:', error);
        res.status(500).send('Error al iniciar sesión');
    }
});

// ==================== RUTAS DE POSTS (CRUD COMPLETO) ====================

// CREATE - Crear post
app.post('/posts', async (req, res) => {
    try {
        const { title, type, tags, content, userId } = req.body;
        const post = new Post({ title, type, tags, content, userId });
        await post.save();
        res.status(201).json({ message: 'Publicación creada', postId: post._id });
    } catch (error) {
        console.error('Error al crear post:', error);
        res.status(500).send('Error al crear publicación');
    }
});

// READ - Obtener todos los posts
app.get('/posts', async (req, res) => {
    try {
        const posts = await Post.find()
            .sort({ date: -1 })
            .limit(50); // Limite de 50 posts más recientes
        res.json(posts);
    } catch (error) {
        console.error('Error al obtener posts:', error);
        res.status(500).send('Error al obtener publicaciones');
    }
});

// READ - Obtener un post específico por ID
app.get('/posts/:id', async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) {
            return res.status(404).send('Publicación no encontrada');
        }
        res.json(post);
    } catch (error) {
        console.error('Error al obtener post:', error);
        res.status(500).send('Error al obtener publicación');
    }
});

// UPDATE - Actualizar un post
app.put('/posts/:id', async (req, res) => {
    try {
        const { title, type, tags, content } = req.body;
        
        const post = await Post.findByIdAndUpdate(
            req.params.id,
            { title, type, tags, content },
            { new: true, runValidators: true } // Devuelve el documento actualizado
        );
        
        if (!post) {
            return res.status(404).send('Publicación no encontrada');
        }
        
        res.json({ message: 'Publicación actualizada exitosamente', post });
    } catch (error) {
        console.error('Error al actualizar post:', error);
        res.status(500).send('Error al actualizar publicación');
    }
});

// DELETE - Eliminar un post
app.delete('/posts/:id', async (req, res) => {
    try {
        const post = await Post.findByIdAndDelete(req.params.id);
        
        if (!post) {
            return res.status(404).send('Publicación no encontrada');
        }
        
        res.json({ message: 'Publicación eliminada exitosamente' });
    } catch (error) {
        console.error('Error al eliminar post:', error);
        res.status(500).send('Error al eliminar publicación');
    }
});

// READ - Obtener posts de un usuario específico
app.get('/posts/user/:userId', async (req, res) => {
    try {
        const posts = await Post.find({ userId: req.params.userId })
            .sort({ date: -1 });
        res.json(posts);
    } catch (error) {
        console.error('Error al obtener posts del usuario:', error);
        res.status(500).send('Error al obtener publicaciones del usuario');
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor corriendo en puerto ${PORT}`));