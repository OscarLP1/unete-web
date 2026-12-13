const path = require('node:path');
const express = require('express');
const mysql = require('mysql2/promise');

const app = express();
const port = process.env.PORT || 3000;
const database = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'join_us',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'join_us',
});

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: false, limit: '8kb' }));
app.use(express.static(path.join(__dirname, 'public')));

const messages = {
  joined: { type: 'success', text: 'Listo, ya estás en la lista de espera.' },
  existing: { type: 'success', text: 'Este correo ya está en la lista de espera.' },
  invalid: { type: 'error', text: 'Escribe un correo electrónico válido.' },
};

app.get('/', async (req, res, next) => {
  try {
    const [[{ count }]] = await database.query('SELECT COUNT(*) AS count FROM users');
    const status = req.query.status;
    const message = typeof status === 'string' && Object.hasOwn(messages, status)
      ? messages[status]
      : null;

    res.render('home', { count, message });
  } catch (error) {
    next(error);
  }
});

app.post('/register', async (req, res, next) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.redirect(303, '/?status=invalid');
  }

  try {
    await database.execute('INSERT INTO users (email) VALUES (?)', [email]);
    res.redirect(303, '/?status=joined');
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.redirect(303, '/?status=existing');
    }
    next(error);
  }
});

app.get('/joke', (req, res) => {
  res.type('text').send('I do not know how to tell jokes');
});

app.get('/random_number', (req, res) => {
  res.type('text').send("You're number is " + Math.floor(Math.random() * 100));
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  const status = error.status === 400 || error.status === 413 ? error.status : 500;
  if (status === 500) console.error(error.code || error.name);

  res.status(status).type('text').send(
    status === 500 ? 'No pudimos procesar la solicitud. Inténtalo de nuevo.' : 'Solicitud no válida.'
  );
});

app.listen(port, () => {
  console.log('Únete disponible en el puerto ' + port);
});
