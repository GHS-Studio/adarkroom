import express from 'express';

const PORT = 8080;

const app = express();

// Echo the request's Accept-Language header so the in-browser language
// detector can use it as one of its signals. On a pure static host this
// endpoint won't exist; the client gracefully skips that signal.
app.get('/api/accept-language', (req, res) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Cache-Control', 'no-store');
  res.json({ acceptLanguage: req.headers['accept-language'] || '' });
});

app.use(express.static('.'));

app.listen(PORT, () => console.log(`Listening on port ${PORT}`));
