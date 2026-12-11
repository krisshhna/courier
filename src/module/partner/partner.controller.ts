import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { PartnerService } from './partner.service.js';


@Controller('partner')
export class PartnerController {
  constructor(private readonly partnerService: PartnerService) {}

  @Post()
  create(@Body() data:any) {
    return this.partnerService.create(data);
  }

  @Get()
  findAll() {
    return this.partnerService.findAll().then((res)=>({
      result:res
    })).catch((err)=>{
      console.log(err);
    })
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.partnerService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() rec: any) {
    return this.partnerService.update(id, rec);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.partnerService.remove(id);
  }
}
