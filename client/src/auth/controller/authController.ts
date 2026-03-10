import type { Request, Response } from "express";
import UserModel from "../module/user/userModel.ts";
import type { IUser } from "../module/user/userController.ts";
import * as argon2 from "argon2";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

export const authController = {

  // Verification des données recu
  // Chercher if user exist => mail
  // Comparer mdp / mdp bdd
  // Si Oui => connexion + JWT + Envoie JWT en cookie to user
  // Si non => erreur 401

 login: async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: "Identifiants requis" });
        }

        const [userIfExist] = await UserModel.getUserByEmail(email) as IUser[];
        
        // Ici, userIfExist est déjà votre objet IUser ou undefined
        if (!userIfExist) {
            return res.status(401).json({ message: "Identifiants non valides" });
        }

        // Accès direct sans [0]
        const isValidePassword = await argon2.verify(userIfExist.password ?? '', password);
        
        if (!isValidePassword) {
            return res.status(401).json({ message: "Identifiants non valides" });
        }

        // Utilisation directe des propriétés
        const generateToken = jwt.sign(
            { user_id: userIfExist.id, user_email: userIfExist.email, role: "user" },
            process.env.SECRET_KEY || "votre_cle_par_defaut",
            { expiresIn: "30d" }
        );

        res.cookie('access_token', generateToken, {
            expires: new Date(Date.now() + 8 * 3600000),
            httpOnly: true, // Conseil : ajoutez toujours httpOnly pour la sécurité des cookies
            secure: process.env.NODE_ENV === 'production'
        });

        return res.status(200).json({ message: "Connexion réussie" });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur' });
    }
}
}