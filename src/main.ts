import "dotenv/config";
import { NestFactory } from "@nestjs/core";
import { ValidationPipe, Logger } from "@nestjs/common";
import { AppModule } from "./app.module";
import { envConfig, validateEnvConfig } from "./common/config/env.config";

async function bootstrap() {
  validateEnvConfig();

  const logger = new Logger("Bootstrap");
  const logLevel = envConfig.logLevel as
    | "log"
    | "error"
    | "warn"
    | "debug"
    | "verbose";
  const app = await NestFactory.create(AppModule, {
    logger: [logLevel],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  await app.listen(envConfig.port);
  logger.log(`Application running on port ${envConfig.port}`);
  logger.log(`Environment: ${envConfig.nodeEnv}`);
  logger.log(`Decimal precision: ${envConfig.decimalPrecision}`);
}

void bootstrap();
