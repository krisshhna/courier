import { Injectable, UnauthorizedException } from "@nestjs/common";
import { PartnerService } from "../../partner/partner.service.js";
import { CourierFactory } from "../factory/courier.factory.js";
import { HttpService } from '@nestjs/axios';
import bcrypt from "bcryptjs";
import { defer, from, lastValueFrom, retry } from "rxjs";

@Injectable()
export class TokenManager{
    constructor(public _part:PartnerService, public httpserv:HttpService){}

        async checkToken(record:any, adapter:any, partner:any){
            try{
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
            }catch(error:any){
                throw error;
            }
        }

        async communicateApi(record:any, partner:any, token:any){
            return await this.httpserv.axiosRef.post(`${partner?.baseUrl}/${partner?.apiEndPoint.genOrder}`, record,{headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'}});
        }

        async communicateRefresh(record:any, partner:any, token:any){
            return await this.httpserv.axiosRef.post(`${partner?.baseUrl}/${partner?.apiEndPoint.genOrder}`, record,{headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'}});
        }
    
        async authenticate(partner: any) {
            try{
                let record = {email:partner.authDetail.userName, password: await bcrypt.compare(partner.authDetail.password,partner.authDetail.secretKey)};
                const response = await lastValueFrom(
                    defer(()=>from(this.httpserv.axiosRef.post(partner, record)).pipe(retry(4)))
                )
                await this._part.updateRecord(partner.orderId, response);
                return {
                        accessToken: response.data.access_token,
                        refreshToken: response.data.refresh_token,
                        expiresIn: response.data.expires_in
                };
            }catch(err:any){
                throw new UnauthorizedException({
                    status: false,
                    message: 'Courier authentication failed',
                    error: err.response?.data?.message ?? err.message
                });
            }
        }

        communicateAdapter(record:any, adapter:any, partner:any){
            return adapter.createShipment(record, partner); 
            // record has saved orderList, partner is the courier Partner along with token
        }
}