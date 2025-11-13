export const APP_CONSTANTS = {
  MARKET_TIMEZONE: 'America/New_York', // US Eastern Time

  // Market hours: 9:30 AM - 4:00 PM ET
  MARKET_OPEN_HOUR: 9,
  MARKET_OPEN_MINUTE: 30,
  MARKET_CLOSE_HOUR: 16,
  MARKET_CLOSE_MINUTE: 0,

  MARKET_DAYS: [1, 2, 3, 4, 5], // Monday = 1, Friday = 5

  EXPECTED_PORTFOLIO_WEIGHT_SUM: 100,
};

export enum OrderType {
  BUY = 'BUY',
  SELL = 'SELL',
}

export enum OrderStatus {
  PENDING = 'PENDING',
  EXECUTED = 'EXECUTED',
  SCHEDULED = 'SCHEDULED',
}
