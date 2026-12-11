import { BadRequestException, Injectable } from "@nestjs/common";
import { Delhivery } from "../adapter/delhivery.adapter.js";
import { UrbanBolt } from "../adapter/urbanbolt.adapter.js";

@Injectable()
export class CourierFactory{
    constructor(public urban:UrbanBolt, public delhivery:Delhivery){}

    getAdapter(partnerCode:any){
        const adap = {
            URBANBOLT:this.urban,
            DELHIVERY:this.delhivery
        }
        const adapter = adap[partnerCode as keyof typeof adap];
        
        if(!adapter){
            throw new BadRequestException(`Courier partner not available ${partnerCode}`);
        }
        return adapter;
    }
}