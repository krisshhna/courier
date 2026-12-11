export interface CourierOrder {
  orderId: string;
  courier:any;
  shipmentStatus:string;
  requestPayload: any;
}

export interface CourierResponse {
  courierOrderId: string;
  awbNumber: string;
  status: string;
  rawResponse: any;
}

export interface CourierAdapter {
  createShipment(
    order: CourierOrder,
    config: any
  ): Promise<CourierResponse>;
}