import { dbScores } from "@/db/schema";
import getUnique from "@/util/getUnique";
import { and, eq, notInArray, or, sql } from "drizzle-orm";
import { db } from "../../../packages/db/database";
import Category from "./category";
import Player from "./player";
import Session from "./session";

type PlayerID = Player | number;
type CategoryID = Category | number;

const getPlayerId = (player: PlayerID) => {
  if (typeof player == "number") return player;
  return player.id;
};

const getCategoryId = (category: CategoryID): number => {
  if (typeof category == "number") return category;
  return category.id;
};

export class SessionScores {
  private session: Session;
  private scores: Record<number, Record<number, number | null>> = {};

  private categories: number[] = [];
  private players: number[] = [];

  public get_players(): number[] {
    return this.players;
  }

  public get_categories(): number[] {
    return this.categories;
  }

  public constructor(session: Session) {
    this.session = session;
  }

  public add(player: PlayerID, category: CategoryID, value: number | null) {
    const playerId = getPlayerId(player);
    const catId = getCategoryId(category);

    if (!(playerId in this.players)) this.addPlayer(playerId);

    if (!(catId in this.categories)) this.addCategory(catId);

    this.scores[playerId][catId] = value;
  }

  public addPlayer(player: PlayerID) {
    const id = getPlayerId(player);

    if (this.players.includes(id)) throw Error("Trying to add already existing player to SessionScores");

    this.players.push(id);

    // Create empty score entries per category.
    if (this.categories.length > 0) {
      this.scores[id] = Object.fromEntries(this.categories.map((id) => [id, null]));
    }
  }

  public addCategory(category: CategoryID) {
    const id = getCategoryId(category);

    if (this.categories.includes(id)) throw Error("Trying to add already existing category to SessionScores");

    this.categories.push(id);

    // Create empty score entries per category.
    for (const player of this.players) {
      if (!(player in this.scores)) this.scores[player] = {};
      this.scores[player][id] = null;
    }
  }

  public removePlayer(player: PlayerID) {
    const id = getPlayerId(player);

    if (!this.players.includes(id))
      throw Error(
        `Trying to remove nonexisting player from SessionScores. Player: ${id}. SessionScore has players: ${JSON.stringify(this.players)}.`,
      );

    this.players.splice(this.players.indexOf(id), 1);
    delete this.scores[id];
  }

  public removeCategory(category: CategoryID) {
    const id = getCategoryId(category);

    if (!this.categories.includes(id)) throw Error("Trying to remove nonexisting category from SessionScores");
    else console.log(`Removing category ${id} from session ${this.session.id}.`);

    this.categories.splice(this.categories.indexOf(id), 1);

    for (const player of this.players) {
      console.log(`Delete player ${player} category ${id}.`);
      delete this.scores[player][id];
    }
  }

  public set(player: PlayerID, category: CategoryID, value: number | null) {
    this.scores[getPlayerId(player)][getCategoryId(category)] = value;
  }

  public get(player: PlayerID, category: CategoryID): number | null {
    return this.scores[getPlayerId(player)][getCategoryId(category)];
  }

  public async fetch() {
    const rows = await db.select().from(dbScores).where(eq(dbScores.sessionId, this.session.id));

    console.log(`Found ${rows.length} rows in the scores table for session ${this.session.id}.`);

    let players = getUnique(rows, (row) => row.playerId);
    let categories = getUnique(rows, (row) => row.categoryId);

    this.players = [];
    this.categories = [];
    this.scores = {};

    for (let id of players) this.addPlayer(id);
    for (let id of categories) this.addCategory(id);
    for (let row of rows) this.set(row.playerId, row.categoryId, row.value);
  }

  public async save() {
    // Remove all rows that have categories or players not in the session.
    // Manages the case when user removes a player or category from a session.
    await db.delete(dbScores).where(
      and(
        eq(dbScores.sessionId, this.session.id), // Rows of this session

        or(notInArray(dbScores.playerId, this.players), notInArray(dbScores.categoryId, this.categories)),
      ),
    );

    // Get values for all rows to be added or updated in db
    let batch = [];
    for (let player in this.scores) {
      for (let category in this.scores[player]) {
        let p = Number(player);
        let c = Number(category);
        batch.push({
          sessionId: this.session.id,
          playerId: p,
          categoryId: c,
          value: this.get(p, c),
        });
      }
    }

    console.log(`Upserting ${batch.length} rows to session ${this.session.id} scores table.`);

    console.log(batch);
    if (batch.length > 0) {
      // Upsert values into db
      await db
        .insert(dbScores)
        .values(batch)
        .onConflictDoUpdate({
          target: [dbScores.sessionId, dbScores.playerId, dbScores.categoryId],
          set: { value: sql`excluded.value` },
        });
    } else console.log("Batch was empty.");
  }

  public getByCategory(category: CategoryID): {
    [player_id: number]: number | null;
  } {
    let values: { [player_id: number]: number | null } = {};
    for (let player of this.players) values[player] = this.get(player, category);
    return values;
  }

  public getByPlayer(player: PlayerID): { category: number; value: number | null }[] {
    let values = [];
    for (let category of this.categories)
      values.push({
        category: category,
        value: this.get(getPlayerId(player), category),
      });
    return values;
  }

  private nullValuesByPlayer(player: PlayerID): number {
    return this.getByPlayer(player).reduce((nulls, entry) => nulls + (entry.value === null ? 1 : 0), 0);
  }

  public getPlayerReadiness(player: PlayerID): {
    ready: number;
    empty: number;
    total: number;
  } {
    const nulls = this.nullValuesByPlayer(player);
    return {
      ready: this.categories.length - nulls,
      empty: nulls,
      total: this.categories.length,
    };
  }

  public getPlayerTotal(player: PlayerID): number {
    const id = getPlayerId(player);
    return this.categories.reduce((total, cid) => {
      return total + (this.get(id, cid) ?? 0);
    }, 0);
  }

  public getPlayerTotals(): { id: number; total: number }[] {
    return this.players.map((pid) => ({ id: pid, total: this.getPlayerTotal(pid) }));
  }
}
