import type { HouseholdRegistration } from "./generator/types";
import type { Consumer } from "./population";
import type { ProductId, Tier } from "./products";

export type MapCustomer = Pick<Consumer, "municipality" | "lon" | "lat" | "lists">;

export type AppDataExample = {
  cadastro: HouseholdRegistration;
  consumer: Consumer;
  lists: {
    day: number;
    value: number;
    store: number;
    items: { product: ProductId; tier: Tier; units: number }[];
  }[];
};
