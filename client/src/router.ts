import express from "express";

// --- IMPORTS ---
import { userController } from "./auth/module/user/userController";
import { authController } from "./auth/controller/authController";
import { verifyToken } from "./middlewares/verifyToken";
import { movieDetailsController } from "./item/detailMovie";
import { getLibrary } from "./item/getLibrairie";
import { addMovieToLibrary } from "./item/library";
import { popularMovies } from "./item/popular";
import { searchMoviesController } from "./item/search";
import userMovieActions from "./item/userMovieActions";
import movieActions from "./item/movieActions";
import userActions from "./item/userActions";

export const router = express.Router();

// --- ROUTES AUTHENTIFICATION ---
router.post('/login', authController.login as express.RequestHandler);
router.post("/register", userActions.add);
router.get('/me', verifyToken, (req, res) => {
    userController.getOneUser(req as any, res);
});

// --- ROUTES UTILISATEURS ---
router.get('/users', (userController.getAllUser as unknown) as express.RequestHandler);
router.post('/users', userController.create as express.RequestHandler);

// --- ROUTES API FILMS ---
router.get("/api/library", getLibrary);
router.post("/api/library", addMovieToLibrary as express.RequestHandler);
router.get("/api/movies/:id/tmdb", movieDetailsController);
router.get("/getPopularMovies", popularMovies);
router.get("/movies/search", searchMoviesController);

// --- ROUTES CRUD MOVIES ---
router.get("/api/movies", movieActions.browse);
router.get("/api/movies/:id", movieActions.read);
router.post("/api/movies", movieActions.add);
router.put("/api/movies/:id", movieActions.edit);
router.delete("/api/movies/:id", movieActions.destroy);

// --- ROUTES FAVORIS ---
router.post("/favorites", userMovieActions.addFavorite);
router.get("/users/:userId/favorites", userMovieActions.getFavorites);

export default router;