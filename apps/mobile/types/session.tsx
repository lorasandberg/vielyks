// import { dbCategories, dbPlayers, dbSessions } from "@/db/schema";
import { eq, inArray } from "drizzle-orm";
import { db } from "../../../packages/db/database";
import DBObject, { DBO, DBOConstructorParams } from "./_dbObject";
import Category from "./category";
import Player from "./player";
import { SessionScores } from "./sessionScores";
import Template from "./template";
import { dbCategories, dbPlayers, dbSessions } from "@vielyks/db";

/**
 * Class object to manage data received from DB
 */
export default class Session extends DBObject {
  private name!: string;
  private status!: "WIP" | "Finished";
  private scores: SessionScores;
  private createdAt!: string;

  private players: Player[] = [];
  private categories: Category[] = [];

  private template: Template | null = null;

  public get Name() {
    return this.name;
  }
  public get Status() {
    return this.status;
  }

  public constructor(params: DBOConstructorParams) {
    super(params);
    this.scores = new SessionScores(this);
  }

  table() {
    return dbSessions;
  }

  protected columns_to_values(): { [x: string]: any } {
    return { name: this.name, status: this.status };
  }

  public set(params: any): void {
    this.name = params.name ?? this.name;
    this.status = params.status ?? this.status;
  }

  public async setTemplate(template: Template | null): Promise<void> {
    if (template === null) {
      const category = new Category({ id: -1, name: "New score field" });
      await category.save();
      await this.addCategories([category.id]);
    } else {
      this.template = template;
      await this.addCategories(template.Categories.map((category) => category.id));
    }
  }

  /**
   * Get data from DB.
   */
  public async fetch(): Promise<void> {
    const [result] = await db.select().from(dbSessions).where(eq(dbSessions.id, this.id));

    this.set(result);
    await this.scores.fetch();
    await this.refreshPlayers();
    await this.refreshCategories();
  }

  public override async save(): Promise<void> {
    await super.save();
    await this.scores.save();
  }

  private async refreshPlayers() {
    const ids = this.scores.get_players();
    if (ids.length > 0) {
      this.players = await DBO.parse(Player, db.select().from(dbPlayers).where(inArray(dbPlayers.id, ids)));
    }
  }
  private async refreshCategories() {
    const ids = this.scores.get_categories();
    if (ids.length > 0) {
      this.categories = await DBO.parse(Category, db.select().from(dbCategories).where(inArray(dbCategories.id, ids)));
    }
  }

  public get playerCount() {
    return this.players.length;
  }

  public getPlayers(): Player[] {
    return this.players;
  }

  public isPlayerNameTaken(name: string): boolean {
    return this.players.findIndex((player) => player.Name == name) >= 0;
  }

  public get categoryCount() {
    return this.categories.length;
  }

  public getCategory(index: number): Category {
    return this.categories[index];
  }

  public getCategories(): Category[] {
    return this.categories;
  }

  public getScoresByCategory(category_id: number) {
    return this.scores.getByCategory(category_id);
  }

  public isCategoryNameTaken(name: string): boolean {
    return this.categories.findIndex((category) => category.Name == name) >= 0;
  }

  public getScoresByPlayer(player_id: number) {
    return this.scores.getByPlayer(player_id);
  }

  public getScore(player: number, category: number): number | null {
    return this.scores.get(player, category);
  }

  public setScore(player: number, category: number, value: number | null): void {
    this.scores.set(player, category, value);
  }

  public async addPlayers(ids: number[], refresh: boolean = true) {
    for (let id of ids) this.scores.addPlayer(id);
    if (refresh) await this.refreshPlayers();
  }

  public async removePlayers(ids: number[], refresh: boolean = true) {
    for (let id of ids) this.scores.removePlayer(id);
    if (refresh) await this.refreshPlayers();
  }

  public async addCategories(ids: number[], refresh: boolean = true) {
    for (let id of ids) this.scores.addCategory(id);
    if (refresh) await this.refreshCategories();
  }

  public async removeCategories(ids: number[], refresh: boolean = true) {
    for (let id of ids) this.scores.removeCategory(id);
    if (refresh) await this.refreshCategories();
  }

  public getCategoryIndex(category: Category | number): number {
    const cid = typeof category == "number" ? category : category.id;
    return this.categories.findIndex((cat) => cat.id === cid);
  }

  public async updatePlayers(ids: number[]) {
    const playersToAdd = ids.filter((id) => this.players.findIndex((player) => player.id == id) == -1);
    const playersToRemove = this.players.map((player) => player.id).filter((i) => !ids.includes(i));

    await this.removePlayers(playersToRemove, false);
    await this.addPlayers(playersToAdd, false);
    await this.refreshPlayers();

    console.log(`Removed players: ${playersToRemove}, added: ${playersToAdd}`);
  }

  public async updateCategories(ids: number[]) {
    const catsToAdd = ids.filter((id) => this.categories.findIndex((cat) => cat.id == id) == -1);
    const catsToRemove = this.categories.map((cat) => cat.id).filter((i) => !ids.includes(i));

    await this.removeCategories(catsToRemove, false);
    await this.addCategories(catsToAdd, false);
    await this.refreshCategories();

    console.log(`Removed categories: ${catsToRemove}, added: ${catsToAdd}`);
  }

  public getPlayerReadiness(player: Player | number) {
    return this.scores.getPlayerReadiness(player);
  }

  public getPlayerTotals() {
    return this.scores.getPlayerTotals();
  }
}
