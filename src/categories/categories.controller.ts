import { Controller, Get, Param, Patch, Put, Query } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { CategoryDto } from './dto/category.dto';

@Controller('categories')
export class CategoriesController {
  constructor(
    private readonly categoriesService: CategoriesService,
  ) { }

  @Get()
  async getUrl(@Query() categoryDto: CategoryDto) {
    return await this.categoriesService.getCategories(categoryDto.main, categoryDto.sub);
  }

  @Get('id/:id')
  async getCategoryById(@Param('id') id: string) {
    return await this.categoriesService.getCategoryById(id);
  }

  @Get('replace')
  async getReplaceResults(
    @Query('oldSub') oldSub: string,
    @Query('newSub') newSub: string
  ) {
    console.log("controller triggered");

    return await this.categoriesService.getReplaceResults(oldSub, newSub)
  }

  @Get('replace-main')
  async getReplaceResultsMain(
    @Query('oldMain') oldMain: string,
    @Query('newMain') newMain: string
  ) {
    return await this.categoriesService.getReplaceResultsMain(oldMain, newMain)
  }

  @Put('replace-main')
  async putReplaceMainid(
    @Query('oldMain') oldMain: string,
    @Query('newMain') newMain: string
  ) {
    return await this.categoriesService.putReplaceMainid(oldMain, newMain)
  }

  @Put('replace')
  async replaceData(
    @Query('oldSub') oldSub: string,
    @Query('newSub') newSub: string
  ) {
    console.log("controller triggered");

    return await this.categoriesService.replaceResults(oldSub, newSub)
  }
}
