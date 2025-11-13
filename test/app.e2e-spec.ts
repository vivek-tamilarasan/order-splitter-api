import { Test, TestingModule } from "@nestjs/testing";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import request from "supertest";
import { AppModule } from "../src/app.module";

describe("Order Splitter API (e2e)", () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe("/health (GET)", () => {
    it("should return health status", () => {
      return request(app.getHttpServer())
        .get("/health")
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty("status", "ok");
          expect(res.body).toHaveProperty("timestamp");
        });
    });
  });

  describe("/orders/split (POST)", () => {
    it("should calculate order split with default prices", () => {
      return request(app.getHttpServer())
        .post("/orders/split")
        .send({
          type: "BUY",
          totalAmount: 100,
          portfolio: [
            { symbol: "AAPL", weight: 60 },
            { symbol: "TSLA", weight: 40 },
          ],
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.type).toBe("BUY");
          expect(res.body.totalAmount).toBe(100);
          expect(res.body.allocations).toHaveLength(2);
          expect(res.body.allocations[0]).toMatchObject({
            symbol: "AAPL",
            weight: 60,
            amount: 60,
            quantity: 0.6,
            price: 100,
          });
          expect(res.body).toHaveProperty("executionTime");
          expect(res.body).toHaveProperty("status");
          expect(res.headers).toHaveProperty("x-request-id");
        });
    });

    it("should calculate order split with custom prices", () => {
      return request(app.getHttpServer())
        .post("/orders/split")
        .send({
          type: "BUY",
          totalAmount: 1000,
          portfolio: [
            { symbol: "AAPL", weight: 60, price: 150 },
            { symbol: "TSLA", weight: 40, price: 200 },
          ],
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.allocations[0].price).toBe(150);
          expect(res.body.allocations[0].quantity).toBe(4);
          expect(res.body.allocations[1].price).toBe(200);
          expect(res.body.allocations[1].quantity).toBe(2);
        });
    });

    it("should reject when weights do not sum to 100", () => {
      return request(app.getHttpServer())
        .post("/orders/split")
        .send({
          type: "BUY",
          totalAmount: 100,
          portfolio: [
            { symbol: "AAPL", weight: 70 },
            { symbol: "TSLA", weight: 40 },
          ],
        })
        .expect(400)
        .expect((res) => {
          expect(res.body.message).toContain(
            "Portfolio weights must sum to 100%",
          );
        });
    });

    it("should reject invalid order type", () => {
      return request(app.getHttpServer())
        .post("/orders/split")
        .send({
          type: "INVALID",
          totalAmount: 100,
          portfolio: [{ symbol: "AAPL", weight: 100 }],
        })
        .expect(400);
    });

    it("should reject negative total amount", () => {
      return request(app.getHttpServer())
        .post("/orders/split")
        .send({
          type: "BUY",
          totalAmount: -100,
          portfolio: [{ symbol: "AAPL", weight: 100 }],
        })
        .expect(400);
    });

    it("should reject empty portfolio", () => {
      return request(app.getHttpServer())
        .post("/orders/split")
        .send({
          type: "BUY",
          totalAmount: 100,
          portfolio: [],
        })
        .expect(400);
    });

    it("should reject invalid weight range", () => {
      return request(app.getHttpServer())
        .post("/orders/split")
        .send({
          type: "BUY",
          totalAmount: 100,
          portfolio: [{ symbol: "AAPL", weight: 150 }],
        })
        .expect(400);
    });
  });

  describe("/orders (POST)", () => {
    it("should create and save an order", () => {
      return request(app.getHttpServer())
        .post("/orders")
        .send({
          type: "BUY",
          totalAmount: 100,
          portfolio: [
            { symbol: "AAPL", weight: 60 },
            { symbol: "TSLA", weight: 40 },
          ],
        })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty("id");
          expect(res.body).toHaveProperty("createdAt");
          expect(res.body).toHaveProperty("requestId");
          expect(res.body.type).toBe("BUY");
          expect(res.body.totalAmount).toBe(100);
        });
    });

    it("should create SELL order", () => {
      return request(app.getHttpServer())
        .post("/orders")
        .send({
          type: "SELL",
          totalAmount: 500,
          portfolio: [
            { symbol: "AAPL", weight: 50 },
            { symbol: "GOOGL", weight: 30 },
            { symbol: "MSFT", weight: 20 },
          ],
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.type).toBe("SELL");
          expect(res.body.allocations).toHaveLength(3);
        });
    });
  });

  describe("/orders (GET)", () => {
    beforeAll(async () => {
      for (let i = 0; i < 15; i++) {
        await request(app.getHttpServer())
          .post("/orders")
          .send({
            type: "BUY",
            totalAmount: 100 * (i + 1),
            portfolio: [{ symbol: "AAPL", weight: 100 }],
          });
      }
    });

    it("should return paginated orders (default page 1)", () => {
      return request(app.getHttpServer())
        .get("/orders")
        .expect(200)
        .expect((res) => {
          expect(res.body.data).toBeDefined();
          expect(res.body.meta).toMatchObject({
            page: 1,
            limit: 10,
          });
          expect(res.body.meta.total).toBeGreaterThanOrEqual(15);
        });
    });

    it("should return specific page", () => {
      return request(app.getHttpServer())
        .get("/orders?page=2&limit=5")
        .expect(200)
        .expect((res) => {
          expect(res.body.meta).toMatchObject({
            page: 2,
            limit: 5,
          });
        });
    });

    it("should reject invalid page number", () => {
      return request(app.getHttpServer()).get("/orders?page=0").expect(400);
    });

    it("should reject invalid limit", () => {
      return request(app.getHttpServer()).get("/orders?limit=200").expect(400);
    });
  });

  describe("Integration: Create and Retrieve", () => {
    it("should create order and retrieve it", async () => {
      const createResponse = await request(app.getHttpServer())
        .post("/orders")
        .send({
          type: "BUY",
          totalAmount: 999,
          portfolio: [{ symbol: "TEST", weight: 100 }],
        })
        .expect(201);

      const orderId = createResponse.body.id;

      const getResponse = await request(app.getHttpServer())
        .get("/orders?limit=100")
        .expect(200);

      const foundOrder = getResponse.body.data.find((o) => o.id === orderId);
      expect(foundOrder).toBeDefined();
      expect(foundOrder.totalAmount).toBe(999);
    });
  });
});
