require('dotenv').config({ silent: true })
const express = require('express');
const requireAuth = require('./middlewares/middlewareAuth');
const { Post } = require('./models');
const router = express.Router();

// Operación: READ ALL (obtener todos los posts)
router.get('/', async (req, res) => {
    try {
        const posts = await Post.findAll();
        res.json(posts);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener los posts.', detalle: error.message })
    }
});

// Operación: READ ONE (Obtener un post por su ID)
router.get('/:id', async (req, res) => {
    try {
        const post = await Post.findByPk(req.params.id);
        if (!post) {
            return res.status(404).json({ error: 'Post no encontrado.' });
        }
        res.json(post);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener los posts.', detalle: error.message })
    }
});

// Operación: CREATE (Crear un Post nuevo)
router.post('/', requireAuth, async (req, res) => {
    try {
        const { title, content, authorId } = req.body;

        if (!title || !content || !authorId) {
            return res.status(400).json({ error: 'Los campos title, content y authorId son obligatorios.' })
        }
        const newPost = await Post.create({
            title,
            content,
            authorId: parseInt(authorId)
        });
        res.status(201).json(newPost)
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener los posts.', detalle: error.message })

    }
});

// Operación: UPDATE (Actualizar Post)
router.put('/:id', requireAuth, async (req, res) => {
    try {
        const { title, content, authorId } = req.body;
        const post = await Post.findByPk(req.params.id);

        if (!post) {
            return res.status(404).json({ error: 'Post no encontrado.' });
        }

        //Actualizar los campos provistos en la petición
        await post.update({
            title: title !== undefined ? title : post.title,
            content: content !== undefined ? content : post.content,
            authorId: authorId !== undefined ? parseInt(authorId) : post.authorId,
        });
        res.json({ message: 'Post actualizado correctamente.', post });
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener los posts.', detalle: error.message })
    }
});

// Operación: DELETE (Eliminar un Post)
router.delete('/:id', requireAuth, async (req, res) => {
    try {
        const post = await Post.findByPk(req.params.id);

        if (!post) {
            return res.status(404).json({ error: 'Post no encontrado.' });
        }
        
        await post.destroy();
        return res.status(204).json({ message: 'Post eliminado correctamente.' });
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener los posts.', detalle: error.message })
    }
});

module.exports = router;