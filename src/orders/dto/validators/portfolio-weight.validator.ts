import { registerDecorator, ValidationOptions } from "class-validator";
import { APP_CONSTANTS } from "../../../common/constants/app.constants";

export function ValidatePortfolioWeight(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: "validatePortfolioWeight",
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: unknown) {
          if (!Array.isArray(value)) return false;

          const totalWeight = value.reduce<number>(
            (sum, stock: { weight?: number }) => sum + (stock.weight || 0),
            0,
          );

          return totalWeight === APP_CONSTANTS.EXPECTED_PORTFOLIO_WEIGHT_SUM;
        },
        defaultMessage() {
          return `Portfolio weights must sum to ${APP_CONSTANTS.EXPECTED_PORTFOLIO_WEIGHT_SUM}%`;
        },
      },
    });
  };
}
