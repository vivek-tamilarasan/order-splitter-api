import { toZonedTime, fromZonedTime } from "date-fns-tz";
import {
  addDays,
  setHours,
  setMinutes,
  setSeconds,
  setMilliseconds,
  getDay,
  isAfter,
  isBefore,
  isEqual,
} from "date-fns";
import { APP_CONSTANTS } from "../constants/app.constants";

export class MarketHoursUtil {
  static isMarketOpen(date: Date = new Date()): boolean {
    const etDate = toZonedTime(date, APP_CONSTANTS.MARKET_TIMEZONE);
    const dayOfWeek = getDay(etDate);

    if (!APP_CONSTANTS.MARKET_DAYS.includes(dayOfWeek)) {
      return false;
    }

    const marketOpen = this.createMarketTime(
      etDate,
      APP_CONSTANTS.MARKET_OPEN_HOUR,
      APP_CONSTANTS.MARKET_OPEN_MINUTE,
    );

    const marketClose = this.createMarketTime(
      etDate,
      APP_CONSTANTS.MARKET_CLOSE_HOUR,
      APP_CONSTANTS.MARKET_CLOSE_MINUTE,
    );

    return (
      (isAfter(etDate, marketOpen) || isEqual(etDate, marketOpen)) &&
      isBefore(etDate, marketClose)
    );
  }

  static getNextExecutionTime(date: Date = new Date()): Date {
    if (this.isMarketOpen(date)) {
      return date;
    }
    return this.getNextMarketOpen(date);
  }

  static getNextMarketOpen(date: Date = new Date()): Date {
    const etDate = toZonedTime(date, APP_CONSTANTS.MARKET_TIMEZONE);
    let nextOpen = this.createMarketTime(
      etDate,
      APP_CONSTANTS.MARKET_OPEN_HOUR,
      APP_CONSTANTS.MARKET_OPEN_MINUTE,
    );

    if (isAfter(etDate, nextOpen) || !this.isWeekday(etDate)) {
      nextOpen = addDays(nextOpen, 1);
    }

    while (!this.isWeekday(nextOpen)) {
      nextOpen = addDays(nextOpen, 1);
    }

    return fromZonedTime(nextOpen, APP_CONSTANTS.MARKET_TIMEZONE);
  }

  private static isWeekday(date: Date): boolean {
    const dayOfWeek = getDay(date);
    return APP_CONSTANTS.MARKET_DAYS.includes(dayOfWeek);
  }

  private static createMarketTime(
    date: Date,
    hour: number,
    minute: number,
  ): Date {
    let result = setHours(date, hour);
    result = setMinutes(result, minute);
    result = setSeconds(result, 0);
    result = setMilliseconds(result, 0);
    return result;
  }

  static formatExecutionTime(date: Date): string {
    return date.toISOString();
  }
}
