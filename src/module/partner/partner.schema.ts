import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";

@Schema({collection:'partnerInfo', timestamps:true})
export class Partner{
    @Prop({type:String, required:true})partnerName:string;
    @Prop({type:String}) partnerCode:string;
    @Prop({type:String}) prefix:string;
    @Prop({type:String, default:'Api'})integration:string;
    @Prop({type:String, required:true})baseUrl:string;
    @Prop({type:{
            genOrder:{type:String}, 
            genMethod:{type:String}, 
            canOrder:{type:String}, 
            canMethod:{type:String},  
            trackOrder:{type:String}, 
            trackMethod:{type:String}, 
        }, required:true
    })apiEndPoint:{genOrder:string,canOrder:string, trackOrder:string};
    @Prop({type:{
            userName:{type:String, required:true},
            password:{type:String, required:true},
        }
    })authDetail:{userName:string,password:string};
    @Prop({type:String, enum:['ACTIVE','INACTIVE'], default:'ACTIVE'}) status:string;
}
export const PartnerFactory = SchemaFactory.createForClass(Partner);