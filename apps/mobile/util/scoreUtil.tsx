// // Utility functions for processing GameScore type.
// // All functions should return a new GameScore object instead of changing the previous.

// import { Category, Player, Session } from "@/types/gamescore";
// import { GameTemplate } from "@/types/gameTemplate";

// const categories = [
//   "Bird points",
//   "Bonus Cards",
//   "Round-end Goals",
//   "Eggs",
//   "Cached Food",
//   "Tucked Cards",
//   "Nectar Points",
//   "Hummingbird Tracks",
// ];

// const fakeNames = [
//   "Canard",
//   "Hibou",
//   "Poulet",
//   "Aigle",
//   "Colibri",
//   "Flamant",
//   "Autruche",
// ];

// // const get_category = (value: string | Category) : Category =>  {
// //     if (isCategory(value)) return value;
// // }

// // const isCategory = (value: any) : boolean {
// //     return value && value.type == "category"
// // }

// // Create a dummy object for comparison purposes
// // Should include all properties necessary for equality check.
// const dummyPlayer = (name: string): Player => ({
//   type: "player",
//   name: name,
//   scores: [],
// });

// export class ScoreUtil {
//   // Create empty score object
//   static init(players: string[], categories: string[]): Session {
//     let data: Session = {
//       type: "gamescore",
//       categories: [],
//       players: [],
//     };

//     return data;
//   }

//   static create(template: GameTemplate | null = null): Session {
//     let cats: Category[];
//     if (typeof template == "undefined") cats = [];
//     else cats = template?.categories ?? [];

//     let score: Session = {
//       type: "gamescore",
//       categories: [...cats],
//       players: [],
//     };
//     return score;
//   }

//   static playerEquals(p1: Player, p2: Player): boolean {
//     return p1.name == p2.name;
//   }

//   static categoryEquals(c1: Category, c2: Category): boolean {
//     return c1 == c2;
//   }

//   static addPlayer(data: Session, player: string): Session {
//     return {
//       type: "gamescore",
//       categories: data.categories,
//       players: [
//         ...data.players,
//         {
//           type: "player",
//           name: player,
//           scores: data.categories.map((c) => null),
//         },
//       ],
//     };
//   }

//   static deletePlayer(data: Session, player: Player): Session {
//     let copy = { ...data };
//     copy.players.splice(this.getPlayerIndex(copy, player), 1);
//     return copy;
//   }

//   static addCategory(data: Session, category: Category): Session {
//     return {
//       type: "gamescore",
//       categories: [...data.categories, { ...category }],
//       players: data.players.map((player) => ({
//         type: "player",
//         name: player.name,
//         scores: [...player.scores, null],
//       })),
//     };
//   }

//   static deleteCategory(data: Session, category: Category): Session {
//     let copy = { ...data };
//     copy.categories.splice(this.getCategoryIndex(copy, category), 1);
//     return copy;
//   }

//   static getPlayerCount(data: Session): number {
//     return data.players.length;
//   }
//   static getCategoryCount(data: Session): number {
//     return data.categories.length;
//   }

//   static getPlayer(data: Session, player: Player) {
//     let p = data.players.find((entry) => this.playerEquals(entry, player));
//     if (typeof p == "undefined")
//       throw new Error("Fetching non-existent player");
//     return p;
//   }

//   static getPlayerScores(data: Session, player: Player) {
//     return this.getPlayer(data, player).scores;
//   }

//   // Get scores for a category by player
//   static getCategoryScores(data: Session, category: Category) {
//     const i = this.getCategoryIndex(data, category);
//     return data.players.map((player) => ({
//       player: player.name,
//       score: player.scores[i],
//     }));
//   }

//   static getScore(
//     data: Session,
//     player: Player,
//     category: Category,
//   ): number | null {
//     const cat_i = this.getCategoryIndex(data, category);
//     return this.getPlayerScores(data, player)[cat_i];
//   }

//   static updateScore(
//     data: Session,
//     player: Player,
//     category: Category,
//     value: number | null,
//   ): Session {
//     const cat_i = this.getCategoryIndex(data, category);
//     const p_i = this.getPlayerIndex(data, player);

//     let copy: Session = { ...data };
//     copy.players[p_i].scores[cat_i] = value;
//     return copy;
//   }

//   // Get the single highest score across all data.
//   static getHighestScore(data: Session): number {
//     return data.players.reduce((highest: number, player): number => {
//       return Math.max(
//         highest,
//         player.scores.reduce((highest: number, score): number => {
//           return Math.max(highest, score ?? 0);
//         }, 0),
//       );
//     }, 0);
//   }

//   static getPlayerTotalScore(data: Session, player: Player): number {
//     return 0;
//   }

//   static getValidEntriesByPlayer(data: Session, player: Player): number {
//     return this.getPlayerScores(data, player).filter((score) => score !== null)
//       .length;
//   }

//   static getValidEntriesByCategory(data: Session, category: Category): number {
//     return this.getCategoryScores(data, category).reduce(
//       (sum, entry) => sum + (entry.score === null ? 0 : 1),
//       0,
//     );
//   }

//   // Get (x / y) string for data showing how many categories have been filled for a player.
//   static getPlayerProgress(data: Session, player: Player): string {
//     return `${this.getValidEntriesByPlayer(data, player)} / ${this.getCategoryCount(data)}`;
//   }

//   static isPlayerScoreReady(data: Session, player: Player): boolean {
//     return (
//       this.getValidEntriesByPlayer(data, player) ==
//         this.getCategoryCount(data) && this.getCategoryCount(data) > 0
//     );
//   }

//   static getPlayerIndex(data: Session, player: Player): number {
//     return data.players.findIndex((p) => this.playerEquals(p, player));
//   }

//   static playerExists(data: Session, player: Player | string): boolean {
//     const toCheck: Player =
//       typeof player == "string" ? dummyPlayer(player) : player;
//     return this.getPlayerIndex(data, toCheck) >= 0;
//   }

//   // Get (x / y) string for data showing how many players have filled this category.
//   static getCategoryProgress(data: Session, category: Category): string {
//     return `${this.getValidEntriesByCategory(data, category)} / ${this.getPlayerCount(data)}`;
//   }

//   static isCategoryScoreReady(data: Session, category: Category): boolean {
//     return (
//       this.getValidEntriesByCategory(data, category) ==
//         this.getPlayerCount(data) && this.getPlayerCount(data) > 0
//     );
//   }

//   static getCategoryIndex(data: Session, category: Category): number {
//     return data.categories.findIndex((c) => this.categoryEquals(c, category));
//   }

//   static categoryExists(data: Session, category: Category | string): boolean {
//     const toCheck: Category =
//       typeof category == "string"
//         ? { type: "category", name: category }
//         : category;
//     return this.getCategoryIndex(data, toCheck) >= 0;
//   }

//   static logScore(data: Session) {
//     console.log("Running logScore");
//     let output = "\n";

//     let columnWidths = [];

//     columnWidths.push(
//       data.categories.reduce(
//         (longest, cat) =>
//           cat.name.length > longest ? cat.name.length : longest,
//         0,
//       ),
//     );
//     for (let i in data.players) {
//       const p = data.players[i];
//       columnWidths.push(Math.max(p.name.length, 4));
//     }

//     columnWidths = columnWidths.map((n) => n + 3);
//     const totalWidth = columnWidths.reduce((sum, n) => sum + n);
//     const dividerX = "\n" + "".padStart(totalWidth, "-") + "\n";

//     const cols = data.players.length + 1;

//     output += " ".padStart(columnWidths[0]);
//     for (let i = 0; i < data.players.length; i++) {
//       output += data.players[i].name.padStart(columnWidths[i + 1]);
//     }

//     output += dividerX;

//     for (let c = 0; c < data.categories.length; c++) {
//       output += data.categories[c].name.padStart(columnWidths[0]);
//       for (let p = 0; p < data.players.length; p++) {
//         const col: number = p + 1;
//         const score =
//           data.players[p].scores[c] === null
//             ? "-"
//             : (data.players[p].scores[c] as number).toString();
//         output += score.padStart(columnWidths[col]);
//       }
//       output += dividerX;
//     }

//     console.log(output);
//   }
// }
