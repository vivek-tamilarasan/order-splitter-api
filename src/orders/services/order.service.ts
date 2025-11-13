import { Injectable } from "@nestjs/common";
import { v4 as uuidv4 } from "uuid";
import { Order } from "../interfaces/order.interface";
import { OrderSplitterService } from "./order-splitter.service";
import { MarketHoursUtil } from "../../common/utils/market-hours.util";
import { OrderStatus, OrderType } from "../../common/constants/app.constants";
import { StockDto } from "../dto/stock.dto";

@Injectable()
export class OrderService {
  private orders: Order[] = [];

  constructor(private readonly orderSplitter: OrderSplitterService) {}

  calculateSplit(type: OrderType, totalAmount: number, portfolio: StockDto[]) {
    const allocations = this.orderSplitter.splitOrder(totalAmount, portfolio);
    const executionTime = MarketHoursUtil.getNextExecutionTime();
    const isMarketOpen = MarketHoursUtil.isMarketOpen();

    return {
      type,
      totalAmount,
      allocations,
      executionTime: MarketHoursUtil.formatExecutionTime(executionTime),
      status: isMarketOpen ? OrderStatus.PENDING : OrderStatus.SCHEDULED,
    };
  }

  createOrder(
    type: OrderType,
    totalAmount: number,
    portfolio: StockDto[],
    requestId?: string,
  ): Order {
    const allocations = this.orderSplitter.splitOrder(totalAmount, portfolio);
    const executionTime = MarketHoursUtil.getNextExecutionTime();
    const isMarketOpen = MarketHoursUtil.isMarketOpen();

    const order: Order = {
      id: uuidv4(),
      type,
      totalAmount,
      allocations,
      executionTime: MarketHoursUtil.formatExecutionTime(executionTime),
      status: isMarketOpen ? OrderStatus.EXECUTED : OrderStatus.SCHEDULED,
      createdAt: new Date().toISOString(),
      requestId,
    };

    this.orders.push(order);
    return order;
  }

  findAll(page: number = 1, limit: number = 10) {
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;

    const paginatedOrders = this.orders.slice(startIndex, endIndex);
    const total = this.orders.length;
    const totalPages = Math.ceil(total / limit);

    return {
      data: paginatedOrders,
      meta: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  findOne(id: string): Order | undefined {
    return this.orders.find((order) => order.id === id);
  }
}
