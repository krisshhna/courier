import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";

let validate = {required:true, type:String};

@Schema({collection:'orders', timestamps:true})
export class Orders{
    @Prop({type:String, required:true}) orderId:string;
    @Prop({
        type:{
            partner:validate,
            courierOrderId:validate,
            awbNumber:validate,
        }, required:true
    })courier:{partner:string, courierOrderId:string, awbNumber:string};
    @Prop({type:String, default:'CREATED'}) shipmentStatus:string;
    @Prop({
        type:{
            orderId:{type:String},
            pickupAddress:{
             name:validate, city:validate, pincode:{type:Number, required:true}, 
             phone:{type:Number, required:true}
            },
            dropAddress:{
                customerName:validate, address:validate, city:validate, pincode:{type:Number, required:true}, phone:{type:Number, required:true}
            },
            package:{
                weight:{type:Number, required:true},
                quantity:{type:Number, required:true},
            }
        }, required:true
    })requestPayload:{
        orderId:string, 
        pickupAddress:{name:string, city:string, pincode:number, phone:number}, 
        dropAddress:{customerName:string, address:string, city:string, pincode:number, phone:number},
        package:{weight:number, quanity:number}
    };
}
export const orderFactory = SchemaFactory.createForClass(Orders);