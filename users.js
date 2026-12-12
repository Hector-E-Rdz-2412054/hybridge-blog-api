const express = require('express');
const bcrypt = require('bcryptjs');
const { User } = require('./models');
const router = express.Router();

// Nunca regresar el hash del password en las respuestas
const PUBLIC_FIELDS = ['id', 'name', 'email', 'createdAt', 'updatedAt'];
const toPublic = (user) => {
    const data = {};
    PUBLIC_FIELDS.forEach((field) => { data[field] = user[field]; });
    return data;
};

// Operación: READ ALL (obtener todos los usuarios)
router.get('/', async (req, res) => {
    try {
        const users = await User.findAll({ attributes: PUBLIC_FIELDS });
        res.json(users);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener los usuarios.', detalle: error.message });
    }
});

// Operación: READ ONE (obtener un usuario por su ID)
router.get('/:id', async (req, res) => {
    try {
        const user = await User.findByPk(req.params.id, { attributes: PUBLIC_FIELDS });
        if (!user) {
            return res.status(404).json({ error: 'Usuario no encontrado.' });
        }
        res.json(user);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener el usuario.', detalle: error.message });
    }
});

// Operación: CREATE (crear un usuario nuevo)
router.post('/', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ error: 'Los campos name, email y password son obligatorios.' });
        }
        const exists = await User.findOne({ where: { email } });
        if (exists) {
            return res.status(409).json({ error: 'Ya existe un usuario con ese email.' });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await User.create({ name, email, password: hashedPassword });
        res.status(201).json(toPublic(newUser));
    } catch (error) {
        res.status(500).json({ error: 'Error al crear el usuario.', detalle: error.message });
    }
});

// Operación: UPDATE (actualizar un usuario)
router.put('/:id', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const user = await User.findByPk(req.params.id);
        if (!user) {
            return res.status(404).json({ error: 'Usuario no encontrado.' });
        }
        if (email !== undefined && email !== user.email) {
            const exists = await User.findOne({ where: { email } });
            if (exists) {
                return res.status(409).json({ error: 'Ya existe un usuario con ese email.' });
            }
        }
        await user.update({
            name: name !== undefined ? name : user.name,
            email: email !== undefined ? email : user.email,
            password: password !== undefined ? await bcrypt.hash(password, 10) : user.password,
        });
        res.json({ message: 'Usuario actualizado correctamente.', user: toPublic(user) });
    } catch (error) {
        res.status(500).json({ error: 'Error al actualizar el usuario.', detalle: error.message });
    }
});

// Operación: DELETE (eliminar un usuario)
router.delete('/:id', async (req, res) => {
    try {
        const user = await User.findByPk(req.params.id);
        if (!user) {
            return res.status(404).json({ error: 'Usuario no encontrado.' });
        }
        await user.destroy();
        res.json({ message: 'Usuario eliminado correctamente.' });
    } catch (error) {
        res.status(500).json({ error: 'Error al eliminar el usuario.', detalle: error.message });
    }
});

module.exports = router;
