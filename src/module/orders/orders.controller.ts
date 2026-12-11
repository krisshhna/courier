import { Controller, Get, Post, Body, Patch, Param, Delete, HttpException, HttpStatus, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { OrdersService } from './services/orders.service.js';
import { PartnerService } from '../partner/partner.service.js';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService, public partner:PartnerService) {}

  @Post()
  async create(@Body() rec:any) {
    return await this.ordersService.create(rec).then((res)=>({
      result:res,
      success:true,
    })).catch((err)=>{
       throw new InternalServerErrorException({
        code: 'ORDER_CREATION_FAILED',
        message: 'Unable to create order'
      })
    });
  }

  @Get('/:id/track')
  async findOne(@Param('id') id: string) {
    let partner:any = await this.ordersService.findOne(id);
    if(!partner){
        throw new NotFoundException({
          code:'ORDER_NOT_FOUND',
          message:'Order not found'
        });
    }

    return this.ordersService.trackOne(id, partner).then((res)=>({
      result:res,
      success:true
    }))
  } 

  @Post('/:id/cancel')
  update(@Param('id') id: string) {
    return this.ordersService.update(id).then((res)=>({
      message:res,
    }));
  }

  @Post('/bulk')
  async bulkUpd(@Body() body:any){
    let record = await this.ordersService.bulkOperation(body.allRecord);
    console.log(record);
    return {result:record};
    // return this.ordersService.bulkOperation(body.allRecord).then((res)=>({
    //   result:this.ordersService.findAll(),
    //   record:res
    // })).catch((err)=>{
    //   if(err instanceof HttpException){
    //     throw err;
    //   }

    //   throw new InternalServerErrorException({
    //     message:'Unable to cancel order', 
    //     code:'ORDER_CANCEL_FAILED'
    //   })
    // })
  }

  @Get('/all')
  findAll() {
    console.log('all');
    return this.ordersService.findAll().then((res)=>({
      result:res
    })).catch((err)=>{
       if (err instanceof HttpException) {
        throw err;
      }

      throw new InternalServerErrorException({
        code: 'ORDERS_FETCH_FAILED',
        message: 'Unable to fetch orders'
      });
    })
  }
}
