const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const { getPopularMovies, searchMovies } = require('./src/modules/item/fetchMovie'); 

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '', 
  database: 'videotheque' 
});

db.connect((err) => {
  if (err) {
    console.error('Erreur MySQL:', err.message);
    return;
  }
  console.log('Connecté à la base de données MySQL "videotheque" !');
});

// --- ROUTES FILMS (TMDB) ---
app.get('/api/getPopularMovies', async (req, res) => {
  try {
    const movies = await getPopularMovies();
    res.json(movies);
  } catch (err) {
    res.status(500).json({ error: "Erreur TMDB" });
  }
});

app.get('/api/movies/search', async (req, res) => {
  const query = req.query.q;
  if (!query) return res.json([]);
  try {
    const movies = await searchMovies(query);
    res.json(movies);
  } catch (err) {
    res.status(500).json({ error: "Erreur Recherche" });
  }
});

// --- AUTHENTIFICATION ---
app.post('/api/register', (req, res) => {
  const { firstname, lastname, email, password } = req.body;
  const sql = "INSERT INTO User (Firstname, Lastname, Email, Password) VALUES (?, ?, ?, ?)";
  db.query(sql, [firstname, lastname, email, password], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Utilisateur créé !" });
  });
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  // On récupère l'user et ses favoris via une jointure sur User_Movie et Movie
  const sql = `
    SELECT u.id, u.Firstname, u.Lastname, u.Email, m.tmdb_id as id, m.Title as title, m.PosterURL as poster_path 
    FROM User u 
    LEFT JOIN User_Movie um ON u.id = um.user_id 
    LEFT JOIN Movie m ON um.movie_id = m.id 
    WHERE u.Email = ? AND u.Password = ?`;
  
  db.query(sql, [email, password], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length > 0) {
      const user = {
        id: results[0].id,
        firstname: results[0].Firstname,
        lastname: results[0].Lastname,
        email: results[0].Email,
        favorites: results[0].id ? results.map(r => ({ id: r.id, title: r.title, poster_path: r.poster_path })) : []
      };
      res.json(user);
    } else {
      res.status(401).json({ message: "Identifiants incorrects" });
    }
  });
});

// --- GESTION DES FAVORIS (User_Movie) ---
app.post('/api/favorites/add', (req, res) => {
  const { userId, movie } = req.body;

  // 1. Vérifier/Insérer le film dans la table Movie
  const sqlCheck = "SELECT id FROM Movie WHERE tmdb_id = ?";
  db.query(sqlCheck, [movie.id], (err, results) => {
    if (err) return res.status(500).json(err);

    const linkFav = (movieId) => {
      const sqlLink = "INSERT IGNORE INTO User_Movie (user_id, movie_id) VALUES (?, ?)";
      db.query(sqlLink, [userId, movieId], (err) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Favori ajouté !" });
      });
    };

    if (results.length > 0) {
      linkFav(results[0].id);
    } else {
      const sqlInsert = "INSERT INTO Movie (Title, ReleaseYear, Synopsis, PosterURL, Rating, tmdb_id) VALUES (?, ?, ?, ?, ?, ?)";
      db.query(sqlInsert, [movie.title, movie.release_date?.substring(0,4), movie.overview, movie.poster_path, movie.vote_average, movie.id], (err, resIns) => {
        if (err) return res.status(500).json(err);
        linkFav(resIns.insertId);
      });
    }
  });
});

app.delete('/api/favorites/remove', (req, res) => {
  const { userId, tmdbId } = req.body;
  const sql = "DELETE um FROM User_Movie um JOIN Movie m ON um.movie_id = m.id WHERE um.user_id = ? AND m.tmdb_id = ?";
  db.query(sql, [userId, tmdbId], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Supprimé" });
  });
});

app.listen(5000, () => console.log(`Serveur prêt sur http://localhost:5000`));