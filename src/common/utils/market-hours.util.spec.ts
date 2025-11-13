import { MarketHoursUtil } from './market-hours.util';

describe('MarketHoursUtil', () => {
  describe('isMarketOpen', () => {
    it('should return false for weekend (Saturday)', () => {
      const saturday = new Date('2025-11-15T15:00:00Z'); // Saturday 3 PM UTC
      expect(MarketHoursUtil.isMarketOpen(saturday)).toBe(false);
    });

    it('should return false for weekend (Sunday)', () => {
      const sunday = new Date('2025-11-16T15:00:00Z'); // Sunday 3 PM UTC
      expect(MarketHoursUtil.isMarketOpen(sunday)).toBe(false);
    });

    it('should return true during market hours (Wednesday 10 AM ET)', () => {
      const wednesday = new Date('2025-11-12T15:00:00Z'); // 10 AM ET = 3 PM UTC
      expect(MarketHoursUtil.isMarketOpen(wednesday)).toBe(true);
    });

    it('should return false before market open (8 AM ET)', () => {
      const beforeOpen = new Date('2025-11-12T13:00:00Z'); // 8 AM ET = 1 PM UTC
      expect(MarketHoursUtil.isMarketOpen(beforeOpen)).toBe(false);
    });

    it('should return false after market close (5 PM ET)', () => {
      const afterClose = new Date('2025-11-12T22:00:00Z'); // 5 PM ET = 10 PM UTC
      expect(MarketHoursUtil.isMarketOpen(afterClose)).toBe(false);
    });
  });

  describe('getNextExecutionTime', () => {
    it('should return current time if market is open', () => {
      const duringMarket = new Date('2025-11-12T15:00:00Z'); // Wednesday 10 AM ET
      const result = MarketHoursUtil.getNextExecutionTime(duringMarket);
      expect(result).toEqual(duringMarket);
    });

    it('should return next market open if after hours', () => {
      const afterHours = new Date('2025-11-12T22:00:00Z'); // Wednesday 5 PM ET
      const result = MarketHoursUtil.getNextExecutionTime(afterHours);
      const expectedDate = new Date(result);
      expect(expectedDate.getUTCHours()).toBe(14); // 9:30 AM ET = 14:30 UTC
      expect(expectedDate.getUTCMinutes()).toBe(30);
    });

    it('should skip weekend to Monday', () => {
      const saturday = new Date('2025-11-15T15:00:00Z');
      const result = MarketHoursUtil.getNextExecutionTime(saturday);
      const resultDate = new Date(result);
      expect(resultDate.getDay()).toBe(1); // Monday
    });
  });

  describe('formatExecutionTime', () => {
    it('should return ISO string format', () => {
      const date = new Date('2025-11-12T14:30:00Z');
      const result = MarketHoursUtil.formatExecutionTime(date);
      expect(result).toBe('2025-11-12T14:30:00.000Z');
    });
  });
});
