import { db } from "../database/client"; // Import nommé de votre instance db
import type { ResultSetHeader, RowDataPacket } from "mysql2"; // Types officiels

class UserRepository {
  // INSCRIPTION : Créer un nouvel utilisateur
  async create(user: any) {
    const [result] = await db.query<ResultSetHeader>(
      "INSERT INTO User (Firstname, Lastname, Email, Password) VALUES (?, ?, ?, ?)",
      [user.firstname, user.lastname, user.email, user.password]
    );

    return result.insertId;
  }

  // CONNEXION : Trouver un utilisateur par son email
  async findByEmail(email: string) {
    const [rows] = await db.query<RowDataPacket[]>(
      "SELECT * FROM User WHERE Email = ?",
      [email]
    );

    return rows[0];
  }

  // Pour afficher le profil plus tard
  async read(id: number) {
    const [rows] = await db.query<RowDataPacket[]>(
      "SELECT id, Firstname, Lastname, Email FROM User WHERE id = ?",
      [id]
    );

    return rows[0];
  }
}

export default new UserRepository();