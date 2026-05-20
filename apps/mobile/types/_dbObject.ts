import { eq } from "drizzle-orm";
import { getTableConfig } from "drizzle-orm/sqlite-core";
import { db } from "../../../packages/db/database";

export type DBOConstructorParams = { id: any; [key: string]: any };

export default abstract class DBObject {
  private _id: number = -1;

  public get id(): number {
    return this._id;
  }

  abstract table(): any; // Return the respective SQLite schema table

  public constructor(params: DBOConstructorParams) {
    this._id = params.id;
    this.set(params);
  }

  // { id: number, name: string } ..etc
  protected abstract columns_to_values(): { [x: string]: any };

  public abstract set(params: any): void;

  /**
   * Saves the player data to DB.
   * If id is -1, creates a new player row and gets its id.
   * Otherwise, saves player data to the existing row.
   */
  public async save(): Promise<void> {
    if (this._id === -1) {
      // Create a new row in DB.
      const { name } = getTableConfig(this.table());
      console.log(`Creating a new row to DB, table ${name}, values (${JSON.stringify(this.columns_to_values())})`);
      const [newRow] = await db.insert(this.table()).values(this.columns_to_values()).returning({ insertedId: this.table().id });
      this._id = newRow.insertedId;
    } else {
      await db.update(this.table()).set(this.columns_to_values()).where(eq(this.table().id, this._id));
    }
  }

  public async fetch(): Promise<void> {
    const row = await db.select().from(this.table()).where(eq(this.table().id, this._id));

    if (row.length != 1) throw Error(`Fetching db row by id, got ${row.length} results`);

    this.set(row[0]);
  }
}

export namespace DBO {
  /**
   * Fetches a DBObject child class (Player, Session) by Id from Database, and creates a new instance
   */
  export const fetch = async function <T extends DBObject>(
    Constructor: {
      new ({ id }: DBOConstructorParams): T;
    },
    id: number,
  ) {
    const instance = new Constructor({ id: id });
    await instance.fetch();
  };

  /**
   * Gets a DB select query and returns an array of objects
   *  */
  export const parse = async function (
    Constructor: {
      new (params: DBOConstructorParams): any;
    },
    query: any,
  ) {
    const results = await query;
    const instances = [];

    for (const result of results) {
      instances.push(new Constructor(result as DBOConstructorParams));
    }

    return instances;
  };
}

//   public static async parse(query: any) {
//     // TODO: query is almost always an array and its not managed here.
//     const result = await query;
//     const instance = new Player({ id: result.id, name: result.name });

//     return instance;
//   }
