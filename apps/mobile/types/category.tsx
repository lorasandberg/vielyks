import { dbCategories } from "@/db/schema";
import DBObject from "./_dbObject";

export default class Category extends DBObject {
  private name!: string;

  public get Name() {
    return this.name;
  }

  table() {
    return dbCategories;
  }
  protected columns_to_values(): { [x: string]: any } {
    return { name: this.name };
  }
  public set(params: any): void {
    this.name = params.name ?? this.name;
  }

  public async rename(newName: string) {
    this.name = newName;
    await this.save();
  }
}
