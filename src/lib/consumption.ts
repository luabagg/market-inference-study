import { AGES, EDUCATION, ZONES, type Consumer } from "@/mundo/population";
import { PRODUCTS, type ProductId, type Tier } from "@/mundo/products";

export const MIN_PUBLISHED_USERS = 10;
export type BrandShares = Record<Tier, number | null>;

/** Returns brand-listing rates for a group; groups below the publication threshold have no published rates. */
export function summarizeProducts(users: Consumer[]): Record<ProductId, BrandShares> {
  return Object.fromEntries(PRODUCTS.map((product) => [
    product.id,
    Object.fromEntries((["premium", "popular", "outra"] as const).map((tier) => [
      tier,
      users.length < MIN_PUBLISHED_USERS ? null : users.filter((user) => user.listed[product.id][tier]).length / users.length,
    ])),
  ])) as Record<ProductId, BrandShares>;
}

export type CustomerProfile = {
  users: number;
  age: { label: string; value: number | null }[];
  education: { label: string; value: number | null }[];
  zone: { label: string; value: number | null }[];
};

export const getProductCustomers = (users: Consumer[], product: ProductId) =>
  users.filter((user) => user.listed[product].premium || user.listed[product].popular);

/** Describes households that listed either company brand in each category, counting each household once. */
export function summarizeCustomerProfiles(users: Consumer[]): Record<ProductId, CustomerProfile> {
  return Object.fromEntries(PRODUCTS.map((product) => {
    const customers = getProductCustomers(users, product.id);
    const distribution = (field: "age" | "education" | "zone", labels: Record<string, string>) =>
      Object.entries(labels).map(([key, label]) => ({
        label,
        value: customers.length < MIN_PUBLISHED_USERS ? null : customers.filter((user) => user[field] === key).length / customers.length,
      }));
    return [product.id, {
      users: customers.length,
      age: distribution("age", AGES),
      education: distribution("education", EDUCATION),
      zone: distribution("zone", ZONES),
    }];
  })) as Record<ProductId, CustomerProfile>;
}
