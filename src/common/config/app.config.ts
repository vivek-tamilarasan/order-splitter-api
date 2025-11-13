import { Injectable } from "@nestjs/common";
import { envConfig } from "./env.config";

@Injectable()
export class AppConfig {
  getDefaultStockPrice(): number {
    return envConfig.defaultStockPrice;
  }

  getDecimalPrecision(): number {
    return envConfig.decimalPrecision;
  }

  getPort(): number {
    return envConfig.port;
  }

  getNodeEnv(): string {
    return envConfig.nodeEnv;
  }

  isProduction(): boolean {
    return envConfig.nodeEnv === "production";
  }

  isDevelopment(): boolean {
    return envConfig.nodeEnv === "development";
  }
}
