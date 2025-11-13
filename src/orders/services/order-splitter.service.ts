import { Injectable } from "@nestjs/common";
import { AppConfig } from "../../common/config/app.config";
import { StockAllocation } from "../interfaces/portfolio.interface";
import { StockDto } from "../dto/stock.dto";

@Injectable()
export class OrderSplitterService {
  constructor(private readonly appConfig: AppConfig) {}

  splitOrder(totalAmount: number, portfolio: StockDto[]): StockAllocation[] {
    const decimalPrecision = this.appConfig.getDecimalPrecision();
    const defaultPrice = this.appConfig.getDefaultStockPrice();

    return portfolio.map((stock) => {
      const price = stock.price ?? defaultPrice;
      const allocation = (totalAmount * stock.weight) / 100;
      const quantity = this.calculateQuantity(
        allocation,
        price,
        decimalPrecision,
      );

      return {
        symbol: stock.symbol,
        weight: stock.weight,
        amount: parseFloat(allocation.toFixed(2)),
        quantity,
        price,
      };
    });
  }

  private calculateQuantity(
    amount: number,
    price: number,
    precision: number,
  ): number {
    const quantity = amount / price;
    return parseFloat(quantity.toFixed(precision));
  }
}
