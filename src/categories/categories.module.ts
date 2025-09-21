import { Module } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { CategoriesController } from './categories.controller';
import { UrlService } from 'src/common/services/url/url.service';
import { AxiosService } from 'src/common/services/axios.service';

@Module({
  controllers: [CategoriesController],
  providers: [CategoriesService, UrlService, AxiosService],
})
export class CategoriesModule {}
