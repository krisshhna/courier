import { HttpException, HttpStatus, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Orders } from '../schema/orders.schema.js';
import { Model } from 'mongoose';
import { CourierFactory } from '../factory/courier.factory.js';
import { Tracking } from '../schema/tracking.schema.js';
import { urban } from '../../../common/commont.js';
import { PartnerService } from '../../partner/partner.service.js';
import { TokenManager } from './tokenManager.service.js';
import { from } from 'rxjs';

@Injectable()
export class OrdersService {
  constructor(@InjectModel(Orders.name) public _ord:Model<Orders>, public _part:PartnerService, @InjectModel(Tracking.name) public _track:Model<Tracking>,  public courier:CourierFactory,
              public tokenMan:TokenManager){}

  async insertOrder(rec:any, partner:any){
    let id = crypto.randomUUID();
    let orId = `ORD-${id}`;
    rec.orderId = orId;
    rec.courier.courierOrderId = `${partner.prefix}-${id}`;
    rec.courier.awbNumber = `AWB-${id}`;
    rec.requestPayload.orderId = orId;
    
    let insert = await this._ord.create(rec);
    await this.createTracking(orId,'CREATED','Ready for collection');
    return {insert, rec};
  }

  async create(rec:any) {
    let partner:any = await this._part.findSingle(rec.courier.partner);
    if(!partner){
            throw new NotFoundException('Invalid record');
      }
    let {insert, rec:order} = await this.insertOrder(rec, partner);
    try{
      let factory:any = await this.courier.getAdapter(rec.courier.partner);
      // let cResponse = await this.tokenMan.checkToken(order, factory, partner); // this is used to check and respond according to authentication
      let cResponse = factory.createShipment(order, partner);
      return {success:true,insert , rec, courierResponse:cResponse};

    }catch(error:any){
      throw new HttpException({message:'Unable to create shipment'},HttpStatus.BAD_GATEWAY);
    }
  }

  async createTracking(id:string, str:any, message:string){
    let validate = await this._track.findOne({orderId:id, shipmentStatus:str});
    if(validate){
      return {
        message:'Record already present'
      }
    }
    return await this._track.create({orderId:id, shipmentStatus:str, message}).then((res)=>({id:res._id}));
  }

  async trackOne(id: string, partDet:any) {
    let partner:any = await this.courier.getAdapter(partDet.courier.partner);
    let track:any = await this.orderStatus(id);

    if(!track){
      throw new NotFoundException({
        code: 'TRACKING_NOT_FOUND',
        message: 'Order tracking record not found'
      });
    }

    let statusFinal = ['DELIVERED', 'CANCELLED', 'FAILED'];
    if(statusFinal.includes(track.shipmentStatus)){
      return await this._track.find({orderId:id}).sort({_id:-1});
    }

    let response = await partner.track(id, track.shipmentStatus);
    await this.createTracking(id, response.status.name, response.status.message);
    return await this._track.find({orderId:id}).sort({_id:-1});
  }

  orderStatus(id:string){
    return this._track.findOne({orderId:id}).sort({_id:-1}); 
  }

  async update(id: string) {
    let chkStatus:any = await this.orderStatus(id);
    if (!chkStatus) {
      throw new NotFoundException({
        code: 'TRACKING_NOT_FOUND',
        message: 'Tracking record not found'
      });
    }

    if(chkStatus.shipmentStatus === 'CANCELLED' || chkStatus.shipmentStatus === 'DELIVERED'){
      return `Order has already been ${chkStatus.shipmentStatus}`;
    }
    let response:any = urban.find((x)=>x.name ==='CANCELLED');
    if (!response) {
      throw new InternalServerErrorException(
        'Cancellation status configuration not found'
      );
    }
    return await this.createTracking(id, response.name, response.message).then((res)=>'Order has been cancelled');
  }

  findOne(id:string){
    return this._ord.findOne({orderId:id}, {courier:1, orderId:1});
  }

  async bulkOperation(rec:any){
    let bulkCount = 5;
    let result:any = [];
    for(let a=0;a<rec.length;a+=bulkCount){
      let batch = rec.slice(a,a+bulkCount);
      let res = await Promise.allSettled(
        batch.map((item:any)=>this.create(item))
      )
      
      res.forEach((item, ind)=>{
        if(item.status === 'fulfilled'){
            result.push({
              orderId: batch[ind].orderId,
              success: true,
              data: item.value
            });
        }else{
            result.push({
              orderId: batch[ind].orderId,
              success: false,
              error: item.reason?.response || item.reason?.message || 'Order prosseing failed'
            });
        }
      })
    }
    let test =  {
      totalRecords:rec.length,
      successFull:result.filter((r:any)=>r.success).length,
      failed:result.filter((r:any)=>!r.success).length,
    };
    console.log(test);
    return test;
  }

  async findAll() {
    return await this._ord.aggregate([{$sort:{_id:-1}},{ $lookup:{from:'tracking', let:{orderId:'$orderId'}, pipeline:[{$match:{$expr:{$eq:['$orderId','$$orderId']}}}], as:'tracking' }}]);
  }
}
