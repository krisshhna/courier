import { Injectable } from "@nestjs/common";
import { CourierAdapter, CourierOrder, CourierResponse } from "../interface/courier.interface.js";
import { PartnerService } from "../../partner/partner.service.js";
import { HttpService } from '@nestjs/axios';
import { OrdersService } from "../services/orders.service.js";
import { urban } from "../../../common/commont.js";
import bcrypt from "bcryptjs";

@Injectable()
export class Delhivery{
    constructor(public _part:PartnerService, public httpserv:HttpService){}

     async createShipment(order: CourierOrder, config: any): Promise<CourierResponse> {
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
            // await this.httpserv.axiosRef.post(`${rec?.baseUrl}/${rec?.apiEndPoint.genOrder}`, record,{headers:
            //     {
            //         Authorization:`Bearer ${config}`,
            //         'Content-Type':'application/json'
            //     }
            // }).then((res:any)=>{
            //     return {
            //         courierOrderId:res.data,
            //         awbNumber:res.awb,
            //         status:res.data.status,
            //         rawResponse:res.data,
            //     }
            // })
    
            return {
                courierOrderId: order.orderId,
                awbNumber: order.courier.awbNumber,
                status:'CREATED',
                rawResponse:record,
            }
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
    
        async authenticate(partner: any) {
            let record = {email:partner.authDetail.userName, password: await bcrypt.compare(partner.authDetail.password,partner.authDetail.secretKey)};
            let  response = await this.httpserv.axiosRef.post(partner.authUrl,record);
    
            return {
                accessToken: response.data.access_token,
                refreshToken: response.data.refresh_token,
                expiresIn: response.data.expires_in
            };
        }
    
         async refreshToken(refreshToken: string) {
    
            const response = await this.httpserv.axiosRef.post(`https://urbanbolt.com/api/refresh-token`,{refreshToken: refreshToken});
    
            return {
                accessToken: response.data.access_token,
                refreshToken: response.data.refresh_token
            };
      }
}