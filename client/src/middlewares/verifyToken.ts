import type { NextFunction, Request, Response, RequestHandler } from "express";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import type { IUser } from "../auth/module/user/userController.ts";
import UserModel from "../auth/module/user/userModel.ts";
import type { RowDataPacket } from "mysql2";
dotenv.config();

export interface AuthRequest extends Request {
    user?: IUser
}

export const verifyToken: RequestHandler = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const authReq = req as AuthRequest; // On caste pour accéder à .user
        const token = authReq.cookies?.access_token;
        
        if (!token) {
            res.status(401).json({ message: "Action non autorisée" });
            return; // On arrête l'exécution ici
        }

        const tokenDecode = jwt.verify(token, process.env.SECRET_KEY || "fallback") as { user_id: number, user_email: string };

        const [rows] = await UserModel.getUserByEmail(tokenDecode.user_email);
        const user = (rows as RowDataPacket[])[0];
        
        if (!user) {
            res.status(401).json({ message: "Action non autorisée" });
            return;
        }

        authReq.user = user as IUser;
        next();
    } catch (err) {
        res.status(500).json({ message: "Erreur du serveur" });
        return;
    }
};