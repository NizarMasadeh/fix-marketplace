import { Controller, Body, Patch, Param, Get } from '@nestjs/common';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService
  ) { }

  @Get()
  getProducts() {
    return this.productsService.getProducts()
  }

  @Get(':id')
  getProductById(@Param('id') id: string) {
    return this.productsService.getProductById(id)
  }

  @Patch('add/field')
  addFieldToAllProducts(@Body() fields: any) {
    return this.productsService.updateProducts(fields);
  }
}