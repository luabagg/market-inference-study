import type { Cadastro } from "./gerador/tipos";
import type { Consumer } from "./population";
import type { ProductId, Tier } from "./products";

export type MapCustomer = Pick<Consumer, "municipality" | "lon" | "lat" | "lists">;

export type AppDataExample = {
  cadastro: Cadastro;
  consumer: Consumer;
  lists: {
    day: number;
    value: number;
    store: number;
    items: { product: ProductId; tier: Tier; units: number }[];
  }[];
};
