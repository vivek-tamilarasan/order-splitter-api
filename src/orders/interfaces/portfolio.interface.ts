export interface Stock {
  symbol: string;
  weight: number;
  price?: number;
}

export interface Portfolio {
  stocks: Stock[];
}

export interface StockAllocation {
  symbol: string;
  weight: number;
  amount: number;
  quantity: number;
  price: number;
}
