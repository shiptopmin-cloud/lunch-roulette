export type Category = "전체" | "한식" | "중식" | "일식" | "양식";
export type FoodCategory = Exclude<Category, "전체">;

export interface MenuItem {
  id: number;
  name: string;
  category: FoodCategory;
  emoji: string;
}
