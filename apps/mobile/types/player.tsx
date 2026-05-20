import { dbPlayers } from "@/db/schema";
import DBObject from "./_dbObject";

export default class Player extends DBObject {
  private name!: string;
  private color!: string;

  public get Name() {
    return this.name;
  }

  public get Color() {
    return this.color;
  }

  override table(): any {
    return dbPlayers;
  }

  protected override columns_to_values(): { [x: string]: any } {
    return { name: this.name, color: this.color };
  }

  public override set(params: any): void {
    this.name = params.name ?? this.name;
    this.color = params.color ?? this.color;
  }
}
