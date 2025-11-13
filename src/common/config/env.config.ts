export const envConfig = {
  port: parseInt(process.env.PORT || "3000", 10),
  nodeEnv: process.env.NODE_ENV || "development",
  logLevel: process.env.LOG_LEVEL || "log",
  defaultStockPrice: parseFloat(process.env.DEFAULT_STOCK_PRICE || "100"),
  decimalPrecision: parseInt(process.env.DECIMAL_PRECISION || "3", 10),
};

export function validateEnvConfig(): void {
  if (isNaN(envConfig.port) || envConfig.port <= 0) {
    throw new Error("Invalid PORT configuration");
  }

  if (isNaN(envConfig.defaultStockPrice) || envConfig.defaultStockPrice <= 0) {
    throw new Error("Invalid DEFAULT_STOCK_PRICE configuration");
  }

  if (
    isNaN(envConfig.decimalPrecision) ||
    envConfig.decimalPrecision < 0 ||
    envConfig.decimalPrecision > 10
  ) {
    throw new Error(
      "Invalid DECIMAL_PRECISION configuration (must be between 0 and 10)",
    );
  }

  const validLogLevels = ["error", "warn", "log", "debug", "verbose"];
  if (!validLogLevels.includes(envConfig.logLevel)) {
    throw new Error(
      `Invalid LOG_LEVEL configuration (must be one of: ${validLogLevels.join(", ")})`,
    );
  }
}
