import { OrderType, OrderStatus } from '../../common/constants/app.constants';
import { StockAllocation } from './portfolio.interface';

export interface Order {
  id: string;
  type: OrderType;
  totalAmount: number;
  allocations: StockAllocation[];
  executionTime: string;
  status: OrderStatus;
  createdAt: string;
  requestId?: string;
}
