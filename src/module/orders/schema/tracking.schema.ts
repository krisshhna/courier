import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";

@Schema({collection:'tracking', timestamps:{createdAt:true, updatedAt:false}})
export class Tracking{
    @Prop({type:String, required:true}) orderId:string;
    @Prop({type:String, required:true}) shipmentStatus:string;
    @Prop({type:String}) message:string;
}
export const TrackFactory = SchemaFactory.createForClass(Tracking);