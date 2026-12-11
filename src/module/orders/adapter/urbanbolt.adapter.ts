import { Injectable } from "@nestjs/common";
import { CourierAdapter, CourierOrder, CourierResponse } from "../interface/courier.interface.js";
import { PartnerService } from "../../partner/partner.service.js";
import { HttpService } from '@nestjs/axios';
import { OrdersService } from "../services/orders.service.js";
import { urban } from "../../../common/commont.js";
import bcrypt from "bcryptjs";

@Injectable()
export class UrbanBolt implements CourierAdapter{

    constructor(public _part:PartnerService, public httpserv:HttpService){}

    async createShipment(order: CourierOrder, partner: any): Promise<CourierResponse> {
        let rec = await this._part.findSingle(order?.courier?.partner);
        let record = {
            reference_number:order.orderId,
            pickup_details:{
                sender_name: order.requestPayload.pickupAddress.name,
                sender_city: order.requestPayload.pickupAddress.city,
                sender_pincode: order.requestPayload.pickupAddress.pincode,
                sender_phone: order.requestPayload.pickupAddress.phone
            },
            delivery_details: {
                recipient_name: order.requestPayload.dropAddress.customerName,
                delivery_address: order.requestPayload.dropAddress.address,
                destination_city: order.requestPayload.dropAddress.city,
                destination_pincode: order.requestPayload.dropAddress.pincode,
                recipient_phone: order.requestPayload.dropAddress.phone
            },
            parcel_details: {
                dead_weight: order.requestPayload.package.weight,
                total_quantity: order.requestPayload.package.quanity
            }
        };
        // let accessToken = partner.tokenDetails.accessToken; 
        // let response:any = await this.communicate(record, partner, accessToken);
        // return {
        //     courierOrderId: order.orderId,
        //     awbNumber: order.courier.awbNumber,
        //     status:true,
        //     rawResponse:response.rawRecord,
        // }
        return {
            courierOrderId: order.orderId,
            awbNumber: order.courier.awbNumber,
            status:true,
            rawResponse:record,
        }
    }

    async communicate(record:any, partner:any, token:any){
        return await this.httpserv.axiosRef.post(`${partner?.baseUrl}/${partner?.apiEndPoint.genOrder}`, record,{headers:
            {
                Authorization:`Bearer ${token}`,
                'Content-Type':'application/json'
            }
        });
    }
    async track(id:string, status:string){
      let tracking = urban;
      let index = tracking.findIndex(item => item.name === status);
        return {
            courierOrderId:'first',
            status:tracking[index+1],
            record:id,
            rec:new Date()
        }
    }
}