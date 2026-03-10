import type { Request, Response } from "express";
import movieRepository from "./movieRepository";

export const addMovieToLibrary = async (req: Request, res: Response) => {
  try {
    const { tmdbId, title, posterPath, releaseDate, overview, voteAverage } = req.body;

    if (!tmdbId || !title) {
      return res.status(400).json({ error: "Données manquantes" });
    }

    // 1. Vérifier si le film existe déjà
    const existingMovie = await movieRepository.findByTmdbId(tmdbId);
    if (existingMovie) {
        return res.status(200).json({ id: existingMovie.id, message: "Film déjà dans la bibliothèque" });
    }

    // 2. Création
    const newMovieId = await movieRepository.create({
      Title: title,
      ReleaseYear: releaseDate ? parseInt(releaseDate.slice(0, 4)) : null,
      Synopsis: overview || "",
      PosterURL: posterPath || "",
      Rating: voteAverage || 0,
      tmdb_id: tmdbId, // Assurez-vous que votre interface accepte ce champ
      director_id: null,
    });

    res.status(201).json({ id: newMovieId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur" });
  }
};