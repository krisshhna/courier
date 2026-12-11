import { Injectable, UnauthorizedException } from "@nestjs/common";
import { PartnerService } from "../../partner/partner.service.js";
import { CourierFactory } from "../factory/courier.factory.js";
import { HttpService } from '@nestjs/axios';
import bcrypt from "bcryptjs";

@Injectable()
export class TokenManager{
    constructor(public _part:PartnerService, public httpserv:HttpService){}

        async checkToken(record:any, adapter:any, partner:any){
            let accessToken  = partner.tokenDetails.accessToken;
            let refreshToken = partner.tokenDetails.refreshToken;
            let expiresIn = partner.tokenDetails.expiresIn;
            let isValid = false;
    
            if(new Date(expiresIn).getTime() > Date.now() + 60000){
                if(accessToken){
                    let firstAttempt:any = await this.communicateApi(record, partner, accessToken);
                    isValid = firstAttempt.status;
                }

                if(!isValid && refreshToken){
                    let secondAttempt:any = await this.communicateRefresh(record, partner, refreshToken);
                    isValid = secondAttempt.status;
                }
                if(!isValid){
                    await this.authenticate(partner);
                    isValid = true;
                }
            }else{
                await this.authenticate(partner);
            }
            if(isValid){
                this.communicateAdapter(record, adapter, partner);
            }
        }

        async communicateApi(record:any, partner:any, token:any){
            return await this.httpserv.axiosRef.post(`${partner?.baseUrl}/${partner?.apiEndPoint.genOrder}`, record,{headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'}});
        }

        async communicateRefresh(record:any, partner:any, token:any){
            return await this.httpserv.axiosRef.post(`${partner?.baseUrl}/${partner?.apiEndPoint.genOrder}`, record,{headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'}});
        }
    
        async authenticate(partner: any) {
                let record = {email:partner.authDetail.userName, password: await bcrypt.compare(partner.authDetail.password,partner.authDetail.secretKey)};
                let attempt = 4;
                for(let a=0;a<attempt;a++){
                    try{
                        let  response = await this.httpserv.axiosRef.post(partner.authUrl,record);
                        if(response){
                            // this is the point where i will update the record in partnerTable 
                            this._part.updateRecord(partner.orderId, response);
                            return {
                                accessToken: response.data.access_token,
                                refreshToken: response.data.refresh_token,
                                expiresIn: response.data.expires_in
                            };
                            break;
                        }
                    }catch(err:any){
                        if(a===attempt){
                            throw new UnauthorizedException({
                                status: false,
                                message: 'Courier authentication failed',
                                error: err.response?.data?.message ?? err.message
                            });
                        }
                    }
                }
        }

        async communicateAdapter(record:any, adapter:any, partner:any){
            return await adapter.createShipment(record, partner); 
            // record has saved orderList, partner is the courier Partner along with token
        }
}