//Configuracion de variables de entorno
require('dotenv').config({ silent: true })

const express = require('express');
const db = require('./models');
const { sequelize } = db;

const postRoutes = require('./posts');
const cors = require('cors');


//Dependencias de autenticación
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const { Strategy: JwtStrategy, ExtractJwt } = require('passport-jwt');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Inicializamos la aplicacion
const app = express();
const PORT = process.env.PORT || 3000;


//Middlewares
app.use(cors());
app.use(express.json());

// Ruta base (http://localhost:3000/)
app.get('/', (req, res) => {
    res.json({ message: 'Bienvenido a la API del Blog de Hybridge' })
});

// Rutas de posts (http://localhost:3000/api/posts)
app.use('/api/posts', postRoutes);

// Rutas de publicaciones (http://localhost:3000/api/publicaciones)
app.use('/api/publicaciones', require('./publicaciones'));

// Rutas de autores (http://localhost:3000/api/authors)
app.use('/api/authors', require('./authors'));

// Rutas de usuarios (http://localhost:3000/api/users)
app.use('/api/users', require('./users'));

passport.use('local', new LocalStrategy(
    {
        usernameField: 'email',
        passwordField: 'password'
    },
    async (email, password, done) => {
        try {
            const user = await db.User.findOne({ where: { email } });
            if (!user) {
                return done(null, false, { message: 'Usuario no encontrado.' });
            }
            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                return done(null, false, { message: 'Contraseña incorrecta.' });
            }
            return done(null, user);
        } catch (error) {
            return done(error);
        }
    }
));

// Estrategia de registro
app.post('/api/signup', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ error: 'Los campos name, email y password son obligatorios.' });
        }
    
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await db.User.create({
            name,
            email,
            password: hashedPassword
        });
        res.status(201).json(newUser);
    } catch (error) {
        res.status(500).json({ error: 'Error al registrar el usuario.', detalle: error.message });
    }
});

app.post('/api/login', (req, res, next) => {
    passport.authenticate('local', { session: false }, (err, user, info) => {
        if (err) return next(err);
        if (!user) return res.status(400).json({ error: info.message });
        const payload = { id: user.id };
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });

        res.json({ token, token_type: 'Bearer' });
    })(req, res, next);
});

passport.use('jwt', new JwtStrategy(
    {
        jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
        secretOrKey: process.env.JWT_SECRET
    },
    async (payload, done) => {
        try {
            const user = await db.User.findByPk(payload.id);
            if (!user) {
                return done(null, false);
            }
            return done(null, user);
        } catch (error) {
            return done(error, false);
        }
    }
)); 

app.get('/api/profile', 
    passport.authenticate('jwt', { session: false }), 
    (req, res) => {
        res.json({id: req.user.id, name: req.user.name, email: req.user.email,msg: 'Acceso concedido a datos privados'});
});

async function startServer() {
  try {
    await db.sequelize.authenticate();
    console.log('Database connected successfully.');
    
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Error starting server:', error);
  }
}

startServer();