import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { CategoriesModule } from './categories/categories.module';
import { ConfigModule } from '@nestjs/config';
import { ProductsModule } from './products/products.module';
import { RegionTransferModule } from './region-transfer/region-transfer.module';
import { HttpModule } from '@nestjs/axios';
import { GovarroProductsModule } from './govarro-products/govarro-products.module';
import { AxiosService } from './common/services/axios.service';

@Module({
  imports: [
    CategoriesModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: './.env',
    }),
    ProductsModule,
    RegionTransferModule,
    HttpModule,
    GovarroProductsModule
  ],
  controllers: [AppController],
  providers: [
    AppService,
    AxiosService
  ],
  exports: [
    AxiosService
  ]
})
export class AppModule { }
