import { IsString, IsNumber, Min, Max, IsOptional } from 'class-validator';

export class StockDto {
  @IsString()
  symbol: string;

  @IsNumber()
  @Min(0)
  @Max(100)
  weight: number;

  @IsOptional()
  @IsNumber()
  @Min(0.01)
  price?: number;
}
