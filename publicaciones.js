const express = require('express');
const { Publicacion } = require('./models');
const router = express.Router();

// Operación: READ ALL (obtener todas las publicaciones)
router.get('/', async (req, res) => {
    try {
        const publicaciones = await Publicacion.findAll();
        res.json(publicaciones);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener las publicaciones.', detalle: error.message });
    }
});

// Operación: READ ONE (obtener una publicación por su ID)
router.get('/:id', async (req, res) => {
    try {
        const publicacion = await Publicacion.findByPk(req.params.id);
        if (!publicacion) {
            return res.status(404).json({ error: 'Publicación no encontrada.' });
        }
        res.json(publicacion);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener la publicación.', detalle: error.message });
    }
});

// Operación: CREATE (crear una publicación nueva)
router.post('/', async (req, res) => {
    try {
        const { title, content, excerpt, authorId, publishedAt } = req.body;

        if (!title || !content || !authorId) {
            return res.status(400).json({ error: 'Los campos title, content y authorId son obligatorios.' });
        }
        const nuevaPublicacion = await Publicacion.create({
            title,
            content,
            excerpt,
            authorId: parseInt(authorId),
            publishedAt
        });
        res.status(201).json(nuevaPublicacion);
    } catch (error) {
        res.status(500).json({ error: 'Error al crear la publicación.', detalle: error.message });
    }
});

// Operación: UPDATE (actualizar una publicación)
router.put('/:id', async (req, res) => {
    try {
        const { title, content, excerpt, authorId, publishedAt } = req.body;
        const publicacion = await Publicacion.findByPk(req.params.id);

        if (!publicacion) {
            return res.status(404).json({ error: 'Publicación no encontrada.' });
        }

        // Actualizar solo los campos provistos en la petición
        await publicacion.update({
            title: title !== undefined ? title : publicacion.title,
            content: content !== undefined ? content : publicacion.content,
            excerpt: excerpt !== undefined ? excerpt : publicacion.excerpt,
            authorId: authorId !== undefined ? parseInt(authorId) : publicacion.authorId,
            publishedAt: publishedAt !== undefined ? publishedAt : publicacion.publishedAt,
        });
        res.json({ message: 'Publicación actualizada correctamente.', publicacion });
    } catch (error) {
        res.status(500).json({ error: 'Error al actualizar la publicación.', detalle: error.message });
    }
});

// Operación: DELETE (eliminar una publicación)
router.delete('/:id', async (req, res) => {
    try {
        const publicacion = await Publicacion.findByPk(req.params.id);

        if (!publicacion) {
            return res.status(404).json({ error: 'Publicación no encontrada.' });
        }
        await publicacion.destroy();
        res.json({ message: 'Publicación eliminada correctamente.' });
    } catch (error) {
        res.status(500).json({ error: 'Error al eliminar la publicación.', detalle: error.message });
    }
});

module.exports = router;
