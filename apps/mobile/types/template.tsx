import Category from "./category";

export default class Template {
  private _id: number;
  private name: string = "Unnamed template";
  private description: string = "Lorem ipsum";
  private categories: Category[] = [];

  public get id(): number {
    return this._id;
  }

  public get Name(): string {
    return this.name;
  }
  public get Description(): string {
    return this.description;
  }
  public get Categories(): Category[] {
    return this.categories;
  }

  public constructor(
    name: string,
    description: string,
    categories: Category[],
  ) {
    this._id = -1;
    this.name = name;
    this.description = description;
    this.categories = categories;
  }
}

const wingspanTemplate = {
  name: "Wingspan All Expansions",
  description: "Lorem ipsum",
  categories: [
    { type: "category", name: "Bird Points" },
    { type: "category", name: "Bonus Cards" },
    { type: "category", name: "Round-end Goals" },
    { type: "category", name: "Eggs" },
    { type: "category", name: "Cached Food" },
    { type: "category", name: "Tucked Cards" },
    { type: "category", name: "Nectar Points" },
    { type: "category", name: "Hummingbird Tracks" },
  ],
};
