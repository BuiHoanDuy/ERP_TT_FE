import { Customer } from "../customer";

export interface CustomersResponse {
  data: Customer[];
  total: number;
}
