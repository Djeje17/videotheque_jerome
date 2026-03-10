import { db as databaseClient } from "../database/client"; // Assurez-vous que l'export est bien { db }
import type { ResultSetHeader, RowDataPacket } from "mysql2";

type Movie = {
  id: number;
  Title: string;
  ReleaseYear: number | null;
  Synopsis: string;
  PosterURL: string;
  Rating: number;
  tmdb_id?: number;
  director_id: number | null;
};

class MovieRepository {
  async readAll(): Promise<Movie[]> {
    const [rows] = await databaseClient.query<RowDataPacket[]>("SELECT * FROM Movie");
    return rows as Movie[];
  }

  async read(id: number): Promise<Movie | null> {
    const [rows] = await databaseClient.query<RowDataPacket[]>(
      "SELECT * FROM Movie WHERE id = ?",
      [id]
    );
    return (rows[0] as Movie) || null;
  }

 async create(movie: Omit<Movie, "id">): Promise<number> {
  const [result] = await databaseClient.query<ResultSetHeader>(
    // Ajout de tmdb_id dans la requête INSERT
    "INSERT INTO Movie (Title, ReleaseYear, Synopsis, PosterURL, Rating, tmdb_id, director_id) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [
      movie.Title, 
      movie.ReleaseYear, 
      movie.Synopsis, 
      movie.PosterURL, 
      movie.Rating, 
      movie.tmdb_id, // Ajout de la valeur
      movie.director_id
    ]
  );
  return result.insertId;
}

  async update(movie: Movie): Promise<number> {
    const [result] = await databaseClient.query<ResultSetHeader>(
      "UPDATE Movie SET Title = ?, ReleaseYear = ?, Synopsis = ?, PosterURL = ?, Rating = ?, tmdb_id = ?, director_id = ? WHERE id = ?",
      [movie.Title, movie.ReleaseYear, movie.Synopsis, movie.PosterURL, movie.Rating, movie.tmdb_id, movie.director_id, movie.id]
    );
    return result.affectedRows;
  }

  async delete(id: number): Promise<number> {
    const [result] = await databaseClient.query<ResultSetHeader>(
      "DELETE FROM Movie WHERE id = ?",
      [id]
    );
    return result.affectedRows;
  }
  async findByTmdbId(tmdbId: number): Promise<Movie | null> {
    const [rows] = await databaseClient.query<RowDataPacket[]>(
      "SELECT * FROM Movie WHERE tmdb_id = ?",
      [tmdbId]
    );
    
    // On retourne le premier résultat trouvé, ou null s'il n'existe pas
    return (rows[0] as Movie) || null;
  }
}


export default new MovieRepository();