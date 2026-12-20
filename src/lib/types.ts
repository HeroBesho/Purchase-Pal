export type CategoryId =
  | "clothes"
  | "food"
  | "drinks"
  | "sweets"
  | "medicine"
  | "transportation"
  | "subscriptions"
  | "electronics"
  | "entertainment"
  | "school"
  | "gym"
  | "other";

export interface Product {
  id: string;
  name: string;
  category: CategoryId;
  photo?: string | undefined;
  createdAt: string;
}

export interface Purchase {
  id: string;
  productId: string;
  price: number;
  date: string; // yyyy-mm-dd
  store?: string | undefined;
  notes?: string | undefined;
  createdAt: string;
}

export interface AppData {
  products: Product[];
  purchases: Purchase[];
}

export interface ProductSummary {
  product: Product;
  purchases: Purchase[]; // newest first
  count: number;
  total: number;
  average: number;
  min: number;
  max: number;
  lastPrice: number;
  lastDate: string;
  priceDelta: number; // last price minus previous price
}
