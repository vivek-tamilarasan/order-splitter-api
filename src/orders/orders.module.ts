import { Module } from '@nestjs/common';
import { OrderController } from './controllers/order.controller';
import { OrderService } from './services/order.service';
import { OrderSplitterService } from './services/order-splitter.service';
import { AppConfig } from '../common/config/app.config';

@Module({
  controllers: [OrderController],
  providers: [OrderService, OrderSplitterService, AppConfig],
})
export class OrdersModule {}
