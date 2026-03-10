import { useState, useEffect } from 'react';
import './App.css';
import MovieTicker from "./components/MovieTicker";
import Profile from "./components/Profile";

// Interface pour sécuriser les données utilisateur
interface User {
  firstname: string;
  lastname: string;
  email: string;
  favorites: any[];
}

function App() {
  const [movies, setMovies] = useState<any[]>([]);
  const [selectedMovie, setSelectedMovie] = useState<any>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [view, setView] = useState('home'); 
  const [searchTerm, setSearchTerm] = useState('');
  
  // ÉTAT UTILISATEUR
  const [user, setUser] = useState<User | null>(null);

  // 1. Charger l'utilisateur au démarrage
  useEffect(() => {
    const savedUser = localStorage.getItem('cyber_user');
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  // 2. Récupération des films (Popular / Search)
  useEffect(() => {
    const fetchMovies = async () => {
      try {
        let url = "http://localhost:5000/api/getPopularMovies";
        if (searchTerm.trim() !== '') {
          url = `http://localhost:5000/api/movies/search?q=${encodeURIComponent(searchTerm)}`;
        }
        const res = await fetch(url);
        const data = await res.json();
        setMovies(data);
      } catch (err) {
        console.error("Erreur:", err);
      }
    };
    const delayDebounce = setTimeout(() => fetchMovies(), searchTerm ? 500 : 0);
    return () => clearTimeout(delayDebounce);
  }, [searchTerm]);

  // FONCTION INSCRIPTION
  const handleRegister = async (e: any) => {
    e.preventDefault();
    const formData = {
      firstname: e.target[0].value,
      lastname: e.target[1].value,
      email: e.target[2].value,
      password: e.target[3].value,
    };

    const res = await fetch('http://localhost:5000/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });

    if (res.ok) {
      alert("Compte créé ! Connectez-vous.");
      setView('login');
    }
  };

  // FONCTION CONNEXION
  const handleLogin = async (e: any) => {
    e.preventDefault();
    const credentials = {
      email: e.target[0].value,
      password: e.target[1].value,
    };

    const res = await fetch('http://localhost:5000/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });

    if (res.ok) {
      const userData = await res.json();
      setUser(userData);
      localStorage.setItem('cyber_user', JSON.stringify(userData));
      setView('home');
    } else {
      alert("Identifiants incorrects");
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('cyber_user');
    setView('home');
  };

  const currentMovie = selectedMovie || movies[0];

  return (
    <div id="root">
      <header className="flex flex-col items-center z-10">
        <h1 className="neon-title" onClick={() => setView('home')} style={{cursor:'pointer'}}>
          VIDÉOTHÈQUE CINÉMA
        </h1>
        <nav className="flex gap-10 mt-4">
          <button className="nav-btn nav-accueil" onClick={() => setView('home')}>ACCUEIL</button>
          
          {/* AFFICHAGE CONDITIONNEL DES BOUTONS */}
          {!user ? (
            <>
              <button className="nav-btn nav-connexion" onClick={() => setView('login')}>CONNEXION</button>
              <button className="nav-btn nav-inscription" onClick={() => setView('register')}>INSCRIPTION</button>
            </>
          ) : (
            <>
              <button className="nav-btn nav-connexion uppercase" onClick={() => setView('profile')}>
                PROFIL: {user.firstname}
              </button>
              <button className="nav-btn nav-inscription" onClick={handleLogout}>DÉCONNEXION</button>
            </>
          )}
        </nav>
        
        <input 
          type="text" placeholder="RECHERCHER UN FILM..." className="search-input" 
          value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
        />
      </header>

      <main className="flex-grow">
        {view === 'home' && currentMovie && (
          !showDetails ? (
            <div className="featured-card">
              <img src={`https://image.tmdb.org/t/p/w500${currentMovie.poster_path}`} alt="" />
              <div className="featured-content">
                <p className="featured-label">À L'AFFICHE</p>
                <h2 className="featured-title">{currentMovie.title}</h2>
                <p className="featured-desc">{currentMovie.overview?.substring(0, 120)}...</p>
                <button className="btn-details" onClick={() => setShowDetails(true)}>VOIR DÉTAILS</button>
              </div>
            </div>
          ) : (
            <div className="details-overlay">
              <div className="close-btn" onClick={() => setShowDetails(false)}>[ X FERMER ]</div>
              <img src={`https://image.tmdb.org/t/p/w500${currentMovie.poster_path}`} alt="" />
              <div className="featured-content">
                <h2 className="featured-title">{currentMovie.title}</h2>
                <div className="mb-4">
                  <span className="info-cyan">NOTE: {currentMovie.vote_average}/10</span>
                  <span className="info-cyan">DATE: {currentMovie.release_date?.substring(0,4)}</span>
                </div>
                <p className="featured-desc" style={{fontSize: '20px', lineHeight: '1.6'}}>{currentMovie.overview}</p>
              </div>
            </div>
          )
        )}

        {view === 'profile' && user && (
  <Profile 
    firstName={user.firstname}
    lastName={user.lastname}
    email={user.email}
    favorites={user.favorites || []}
    onLogout={handleLogout}
    
    // SUPPRESSION DU COMPTE
    onDeleteAccount={async () => {
      if (window.confirm("Es-tu sûr de vouloir supprimer ton compte ?")) {
        const res = await fetch('http://localhost:5000/api/user/delete', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: user.email })
        });
        if (res.ok) handleLogout();
      }
    }}

    // MISE À JOUR DU PROFIL
    //onUpdateProfile={async (newData: any) => {
      //const res = await fetch('http://localhost:5000/api/user/update', {
        //method: 'PUT',
        //headers: { 'Content-Type': 'application/json' },
        //body: JSON.stringify({ ...newData, email: user.email })
      //});
      //if (res.ok) {
        //const updatedUser = { ...user, ...newData };
        //setUser(updatedUser);
        //localStorage.setItem('cyber_user', JSON.stringify(updatedUser));
        //alert("Profil mis à jour !");
      //}
    //}}

    onRemoveFavorite={() => {}}
    onShowDetails={(movie) => { setSelectedMovie(movie); setView('home'); }}
  />
)}

        {view === 'login' && (
          <div className="auth-card auth-login">
            <h2 className="auth-title">CONNEXION</h2>
            <form className="auth-form" onSubmit={handleLogin}>
              <input type="email" placeholder="EMAIL" className="auth-input" required />
              <input type="password" placeholder="MOT DE PASSE" className="auth-input" required />
              <button type="submit" className="auth-submit">VALIDER</button>
            </form>
          </div>
        )}

        {view === 'register' && (
          <div className="auth-card auth-register">
            <h2 className="auth-title">INSCRIPTION</h2>
            <form className="auth-form" onSubmit={handleRegister}>
              <input type="text" placeholder="PRÉNOM" className="auth-input" required />
              <input type="text" placeholder="NOM" className="auth-input" required />
              <input type="email" placeholder="EMAIL VALIDE" className="auth-input" required />
              <input type="password" placeholder="MOT DE PASSE" className="auth-input" required />
              <button type="submit" className="auth-submit">ENREGISTRER PROFIL</button>
            </form>
          </div>
        )}
      </main>

      <div className="bottom-area">
        {view === 'home' && movies.length > 0 && (
          <div className="ticker-container">
            <MovieTicker movies={movies} onSelectMovie={(m: any) => { setSelectedMovie(m); setShowDetails(false); }} />
          </div>
        )}
        <footer>
          <div className="footer-links">
            <a href="#">CONDITIONS GÉNÉRALES</a>
            <a href="#">MENTIONS LÉGALES</a>
          </div>
          <p className="footer-copyright">© 2026 CYBER_VOD</p>
        </footer>
      </div>
    </div>
  );
}

export default App;