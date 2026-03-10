
import { db } from "../../../database/client.ts"
import type { IUser } from "./userController";
import { ResultSetHeader } from "mysql2";
import type { RowDataPacket } from "mysql2";
export default class UserModel {
  
    
    static async getAll() {
        // Le résultat d'un SELECT est RowDataPacket[]
        const [rows] = await db.query<RowDataPacket[]>("SELECT * FROM user");
        return rows;
    }

    static async getUserByEmail(email: string) {
        // On attend la promesse avec 'await' ici
        const [rows] = await db.query<RowDataPacket[]>(
            "SELECT * FROM user WHERE email = ?",
            [email]
        );
        return rows;
    }

    static async createUser(user: IUser) {
        const [result] = await db.query<ResultSetHeader>(
            "INSERT INTO user (firstname, lastname, email, password) VALUES (?, ?, ?, ?)",
            [user.firstname, user.lastname, user.email, user.password]
        );
        return result.insertId;
    }
}