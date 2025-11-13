import { Test, TestingModule } from "@nestjs/testing";
import { OrderService } from "./order.service";
import { OrderSplitterService } from "./order-splitter.service";
import { OrderType } from "../../common/constants/app.constants";

describe("OrderService", () => {
  let service: OrderService;
  let orderSplitter: OrderSplitterService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrderService,
        {
          provide: OrderSplitterService,
          useValue: {
            splitOrder: jest.fn().mockReturnValue([
              {
                symbol: "AAPL",
                weight: 60,
                amount: 60,
                quantity: 0.6,
                price: 100,
              },
              {
                symbol: "TSLA",
                weight: 40,
                amount: 40,
                quantity: 0.4,
                price: 100,
              },
            ]),
          },
        },
      ],
    }).compile();

    service = module.get<OrderService>(OrderService);
    orderSplitter = module.get<OrderSplitterService>(OrderSplitterService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });

  describe("calculateSplit", () => {
    it("should return split calculation without saving", () => {
      const portfolio = [
        { symbol: "AAPL", weight: 60 },
        { symbol: "TSLA", weight: 40 },
      ];

      const result = service.calculateSplit(OrderType.BUY, 100, portfolio);

      expect(result).toHaveProperty("type", OrderType.BUY);
      expect(result).toHaveProperty("totalAmount", 100);
      expect(result).toHaveProperty("allocations");
      expect(result).toHaveProperty("executionTime");
      expect(result).toHaveProperty("status");
      expect(orderSplitter.splitOrder).toHaveBeenCalledWith(100, portfolio);
    });
  });

  describe("createOrder", () => {
    it("should create and save an order", () => {
      const portfolio = [
        { symbol: "AAPL", weight: 60 },
        { symbol: "TSLA", weight: 40 },
      ];

      const order = service.createOrder(
        OrderType.BUY,
        100,
        portfolio,
        "test-request-id",
      );

      expect(order).toHaveProperty("id");
      expect(order).toHaveProperty("type", OrderType.BUY);
      expect(order).toHaveProperty("totalAmount", 100);
      expect(order).toHaveProperty("allocations");
      expect(order).toHaveProperty("executionTime");
      expect(order).toHaveProperty("status");
      expect(order).toHaveProperty("createdAt");
      expect(order).toHaveProperty("requestId", "test-request-id");
    });

    it("should store created orders in memory", () => {
      const portfolio = [{ symbol: "AAPL", weight: 100 }];

      service.createOrder(OrderType.BUY, 100, portfolio);
      service.createOrder(OrderType.SELL, 200, portfolio);

      const result = service.findAll(1, 10);

      expect(result.data).toHaveLength(2);
      expect(result.meta.total).toBe(2);
    });
  });

  describe("findAll", () => {
    beforeEach(() => {
      const portfolio = [{ symbol: "AAPL", weight: 100 }];
      for (let i = 0; i < 15; i++) {
        service.createOrder(OrderType.BUY, 100, portfolio);
      }
    });

    it("should return paginated orders", () => {
      const result = service.findAll(1, 10);

      expect(result.data).toHaveLength(10);
      expect(result.meta).toEqual({
        page: 1,
        limit: 10,
        total: 15,
        totalPages: 2,
      });
    });

    it("should return second page", () => {
      const result = service.findAll(2, 10);

      expect(result.data).toHaveLength(5);
      expect(result.meta).toEqual({
        page: 2,
        limit: 10,
        total: 15,
        totalPages: 2,
      });
    });

    it("should handle empty results", () => {
      const result = service.findAll(10, 10);

      expect(result.data).toHaveLength(0);
      expect(result.meta.page).toBe(10);
    });
  });

  describe("findOne", () => {
    it("should find order by id", () => {
      const portfolio = [{ symbol: "AAPL", weight: 100 }];
      const order = service.createOrder(OrderType.BUY, 100, portfolio);

      const found = service.findOne(order.id);

      expect(found).toEqual(order);
    });

    it("should return undefined for non-existent id", () => {
      const found = service.findOne("non-existent-id");

      expect(found).toBeUndefined();
    });
  });
});
