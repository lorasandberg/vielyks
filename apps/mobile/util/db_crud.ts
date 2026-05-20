// import { db } from "../db/database";

// export namespace DB {
//   // CREATE -----------------------------------------------------------------------------------------------------------------
//   export async function createTemplate(
//     name: string,
//     categories: string[],
//   ): Promise<void> {
//     const result = db.runSync("INSERT INTO templates (name) VALUES(?)", [name]);
//     const template_id = result.lastInsertRowId;

//     for (const cat of categories) {
//       const category_id = await createCategory(cat);
//       createTemplateCategoryLink(category_id, template_id);
//     }
//   }

//   export async function createCategory(name: string): Promise<number> {
//     const result = await db.runAsync(
//       "INSERT INTO categories (name) VALUES(?)",
//       [name],
//     );
//     return result.lastInsertRowId;
//   }

//   // CREATE TABLE IF NOT EXISTS categories_templates (
//   // category_id INTEGER,
//   // template_id INTEGER,
//   // PRIMARY KEY(template_id, category_id),
//   // FOREIGN KEY(template_id) REFERENCES templates (id) ON DELETE CASCADE,
//   // FOREIGN KEY(category_id) REFERENCES categories (id) ON DELETE CASCADE)

//   export async function createTemplateCategoryLink(
//     category_id: number,
//     template_id: number,
//   ): Promise<void> {
//     await db.runAsync(
//       "INSERT INTO categories_templates (category_id, template_id) VALUES (?,?)",
//       [category_id, template_id],
//     );
//   }

//   export function createSession(name: string = "Game session"): number {
//     const result = db.runSync("INSERT INTO sessions (name) VALUES (?)", [name]);
//     return result.lastInsertRowId;
//   }

//   export function createPlayer(name: string) {
//     const result = db.runSync("INSERT INTO players (name) VALUES (?)", [name]);
//     return result.lastInsertRowId;
//   }

//   export async function addScore(
//     session_id: number,
//     player_id: number,
//     category_id: number,
//     value: number | null,
//   ): Promise<number> {
//     const result = await db.runAsync(
//       `INSERT INTO scores (session_id, player_id, category_id, value) VALUES (?,?,?,?)`,
//       [session_id, player_id, category_id, value],
//     );
//     return result.lastInsertRowId;
//   }

//   export function addScores(
//     session_id: number,
//     scores: { player_id: number; category_id: number; value: number | null }[],
//   ) {
//     db.withTransactionAsync(async () => {
//       for (let score of scores)
//         addScore(session_id, score.player_id, score.category_id, score.value);
//     });
//   }

//   // GET -----------------------------------------------------------------------------------------------------------------

//   // Structure of rows returned from DB from session get queries.
//   export type SessionRow = {
//     score_id: number;
//     session_name: string;
//     session_status: string;

//     // Player
//     player_id: number;
//     player_name: string;

//     // Category
//     category_id: number;
//     category_name: string;

//     //Score
//     score_value: number;
//   };

//   export type CategoryRow = {
//     name: string;
//   };

//   export type PlayerRow = {
//     name: string;
//   };

//   export type ScoreRow = {
//     id: number;
//     category_id: number;
//     player_id: number;
//     session_id: number;
//     value: number;
//   };

// //   export async function getSession(session_id: number): Promise<SessionRow[]> {
// //     const results = await db.getAllAsync<SessionRow>(`
// //         SELECT
// //         scores.id AS score_id,
// //         sessions.name AS session_name,
// //         sessions.status AS session_status,
// //         players.id AS player_id,
// //         players.name AS player_name,
// //         categories.id AS category_id,
// //         categories.name AS category_name,
// //         scores.value AS score_value
// //         FROM scores
// //         JOIN sessions ON scores.session_id = sessions.id
// //         JOIN players ON scores.player_id = players.id
// //         JOIN categories ON scores.category_id = categories.id
// //         WHERE sessions.id = ?
// //         `);

// //     return results;
// //   }

// //   export async function getAllSessions(): Promise<any[]> {
// //     const results = await db.getAllAsync(`SELECT
// //     sessions.name AS session_name,
// //     sessions.status AS session_status
// //     FROM sessions`);

// //     return results;
// //   }

// //   export async function getCategory(id: number): Promise<CategoryRow> {
// //     const results = await db.getFirstAsync<CategoryRow>(
// //       `SELECT name FROM categories WHERE id = ?`,
// //       [id],
// //     );
// //     if (results === null)
// //       throw Error(`Trying to fetch nonexistent category id (${id})`);
// //     return results;
// //   }

// //   export async function getOrCreateCategory(
// //     cat: string | number,
// //   ): Promise<number> {
// //     if (typeof cat == "string") {
// //       return await createCategory(cat);
// //     } else {
// //       // Check existing category.
// //       await getCategory(cat); // Throws error if nonexistent
// //       return cat;
// //     }
// //   }

// //   export async function getPlayer(id: number): Promise<PlayerRow> {
// //     const results = await db.getFirstAsync<PlayerRow>(
// //       `SELECT name FROM players WHERE id = ?`,
// //       [id],
// //     );
// //     if (results === null)
// //       throw Error(`Trying to fetch nonexistent player id (${id})`);
// //     return results;
// //   }

// //   export async function getOrCreatePlayer(
// //     player: string | number,
// //   ): Promise<number> {
// //     if (typeof player == "string") {
// //       return await createPlayer(player);
// //     } else {
// //       // Check existing category.
// //       await getPlayer(player); // Throws error if nonexistent
// //       return player;
// //     }
// //   }

// //   // UPDATE -----------------------------------------------------------------------------------------------------------------

// //   export async function updateScore(id: number, value: number | null) {
// //     const result = db.runAsync(`UPDATE scores SET value = ? WHERE id = ?`, [
// //       value,
// //       id,
// //     ]);
// //   }

// //   // DELETE -----------------------------------------------------------------------------------------------------------------
// // }
