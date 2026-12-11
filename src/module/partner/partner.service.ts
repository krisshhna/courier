import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Partner } from './partner.schema.js';
import { Model } from 'mongoose';
import bcrypt from 'bcryptjs';

@Injectable()
export class PartnerService {
  constructor(@InjectModel(Partner.name) public _partner:Model<Partner>){}

  async create(rec: any) {
    rec.authDetail.password = await bcrypt.hash(rec.authDetail.password, 10);
    return await this._partner.create(rec);
  }

  async findAll() {
    return await this._partner.find().exec();
  }

  async findSingle(name:string){
    return await this._partner.findOne({partnerCode:name}).exec();
  }

  async findOne(id: string) {
    return await this._partner.findOne({_id:id}).exec();
  }

  async update(id: string, rec: any) {
    return await this._partner.updateOne({_id:id}, rec);
  }

  async remove(id: string) {
    return await this._partner.updateOne({_id:id},{status:'INACTIVE'});
  }

  async updateToken(id:any, rec:any){
        return await this._partner.findByIdAndUpdate(id,rec,{ new: true });
  }

  async updateRecord(orderId:string, rec:any){
    return await this._partner.updateOne({orderId},{authenticate:rec});
  }
}
