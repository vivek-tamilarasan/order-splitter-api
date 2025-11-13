import {
  IsEnum,
  IsNumber,
  IsArray,
  ValidateNested,
  ArrayMinSize,
  Min,
} from "class-validator";
import { Type } from "class-transformer";
import { OrderType } from "../../common/constants/app.constants";
import { StockDto } from "./stock.dto";
import { ValidatePortfolioWeight } from "./validators/portfolio-weight.validator";

export class CreateOrderDto {
  @IsEnum(OrderType)
  type: OrderType;

  @IsNumber()
  @Min(0.01)
  totalAmount: number;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => StockDto)
  @ValidatePortfolioWeight()
  portfolio: StockDto[];
}
