import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { AxiosService } from 'src/common/services/axios.service';
import { UrlService } from 'src/common/services/url/url.service';

@Module({
  controllers: [ProductsController],
  providers: [
    ProductsService,
    AxiosService,
    UrlService
  ],
})
export class ProductsModule {}
