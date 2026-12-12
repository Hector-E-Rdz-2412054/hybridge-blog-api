const passport = require('passport');

// Middleware de autenticación: exige un token JWT válido en el header
// Authorization: Bearer <token>
// La estrategia 'jwt' se registra en index.js con passport.use('jwt', ...)
const requireAuth = passport.authenticate('jwt', { session: false });

module.exports = requireAuth;
