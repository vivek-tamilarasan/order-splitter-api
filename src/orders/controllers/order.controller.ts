import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Req,
  ValidationPipe,
} from "@nestjs/common";
import type { Request } from "express";
import { OrderService } from "../services/order.service";
import { SplitOrderDto } from "../dto/split-order.dto";
import { CreateOrderDto } from "../dto/create-order.dto";
import { PaginationQueryDto } from "../dto/pagination-query.dto";

@Controller("orders")
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post("split")
  split(@Body(ValidationPipe) splitOrderDto: SplitOrderDto) {
    return this.orderService.calculateSplit(
      splitOrderDto.type,
      splitOrderDto.totalAmount,
      splitOrderDto.portfolio,
    );
  }

  @Post()
  create(
    @Body(ValidationPipe) createOrderDto: CreateOrderDto,
    @Req() request: Request,
  ) {
    const requestId = request["requestId"] as string | undefined;
    return this.orderService.createOrder(
      createOrderDto.type,
      createOrderDto.totalAmount,
      createOrderDto.portfolio,
      requestId,
    );
  }

  @Get()
  findAll(@Query(ValidationPipe) paginationQuery: PaginationQueryDto) {
    return this.orderService.findAll(
      paginationQuery.page,
      paginationQuery.limit,
    );
  }
}
