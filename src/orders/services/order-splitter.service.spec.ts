import { Test, TestingModule } from '@nestjs/testing';
import { OrderSplitterService } from './order-splitter.service';
import { AppConfig } from '../../common/config/app.config';

describe('OrderSplitterService', () => {
  let service: OrderSplitterService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrderSplitterService,
        {
          provide: AppConfig,
          useValue: {
            getDecimalPrecision: jest.fn().mockReturnValue(3),
            getDefaultStockPrice: jest.fn().mockReturnValue(100),
          },
        },
      ],
    }).compile();

    service = module.get<OrderSplitterService>(OrderSplitterService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('splitOrder', () => {
    it('should split order with default prices', () => {
      const portfolio = [
        { symbol: 'AAPL', weight: 60 },
        { symbol: 'TSLA', weight: 40 },
      ];

      const result = service.splitOrder(100, portfolio);

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        symbol: 'AAPL',
        weight: 60,
        amount: 60,
        quantity: 0.6,
        price: 100,
      });
      expect(result[1]).toEqual({
        symbol: 'TSLA',
        weight: 40,
        amount: 40,
        quantity: 0.4,
        price: 100,
      });
    });

    it('should use custom prices when provided', () => {
      const portfolio = [
        { symbol: 'AAPL', weight: 60, price: 150 },
        { symbol: 'TSLA', weight: 40, price: 200 },
      ];

      const result = service.splitOrder(1000, portfolio);

      expect(result[0]).toEqual({
        symbol: 'AAPL',
        weight: 60,
        amount: 600,
        quantity: 4,
        price: 150,
      });
      expect(result[1]).toEqual({
        symbol: 'TSLA',
        weight: 40,
        amount: 400,
        quantity: 2,
        price: 200,
      });
    });

    it('should handle fractional shares with precision', () => {
      const portfolio = [{ symbol: 'AAPL', weight: 100, price: 150.75 }];

      const result = service.splitOrder(500, portfolio);

      expect(result[0].quantity).toBe(3.317);
      expect(result[0].amount).toBe(500);
    });

    it('should handle multiple stocks with mixed pricing', () => {
      const portfolio = [
        { symbol: 'AAPL', weight: 50, price: 150 },
        { symbol: 'GOOGL', weight: 30 },
        { symbol: 'MSFT', weight: 20, price: 250 },
      ];

      const result = service.splitOrder(1000, portfolio);

      expect(result).toHaveLength(3);
      expect(result[0].price).toBe(150);
      expect(result[1].price).toBe(100); // default
      expect(result[2].price).toBe(250);
    });
  });
});
