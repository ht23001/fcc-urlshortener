require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();

// Base de datos temporal en memoria
const urlDatabase = [];
let idCounter = 1;

// Basic Configuration
const port = process.env.PORT || 3000;

// MIDDLEWARES (Deben ir obligatoriamente ANTES de las rutas para procesar los datos)
app.use(cors());
app.use(express.json()); 
app.use(express.urlencoded({ extended: true })); 

app.use('/public', express.static(`${process.cwd()}/public`));

// RUTAS
app.get('/', function(req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// Your first API endpoint
app.get('/api/hello', function(req, res) {
  res.json({ greeting: 'hello API' });
});

// 1. POST: Recibe la URL larga y genera el número corto
app.post('/api/shorturl', (req, res) => {
  // Validación de seguridad por si req.body no está definido
  if (!req.body || !req.body.url) {
    return res.json({ error: 'invalid url' });
  }

  const originalUrl = req.body.url;

  // Expresión regular robusta para validar que empiece con http:// o https://
  const urlRegex = /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/;
  
  if (!urlRegex.test(originalUrl)) {
    return res.json({ error: 'invalid url' });
  }

  // Guardar en nuestra "base de datos" temporal
  const shortUrl = idCounter++;
  urlDatabase.push({ original_url: originalUrl, short_url: shortUrl });

  res.json({
    original_url: originalUrl,
    short_url: shortUrl
  });
});

// 2. GET: Recibe el número y redirecciona a la URL original
app.get('/api/shorturl/:short_url', (req, res) => {
  const shortUrlParam = parseInt(req.params.short_url);
  
  // Buscar la URL original en nuestro array
  const foundUrl = urlDatabase.find(item => item.short_url === shortUrlParam);

  if (foundUrl) {
    return res.redirect(foundUrl.original_url);
  } else {
    return res.json({ error: 'No short URL found for the given input' });
  }
});

// START SERVER
app.listen(port, function() {
  console.log(`Listening on port ${port}`);
});