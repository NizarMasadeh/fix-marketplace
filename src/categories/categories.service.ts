import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { of } from 'rxjs';
import { AxiosService } from 'src/common/services/axios.service';
import { UrlService } from 'src/common/services/url/url.service';

@Injectable()
export class CategoriesService {
  apiUrl: string;
  productUrl: string;

  constructor(
    private readonly urlService: UrlService,
    private readonly axiosService: AxiosService
  ) {
    this.apiUrl = this.urlService.url('shopCategoriesTab');
    this.productUrl = this.urlService.url('shopProductsTab');
  }

  async getCategories(main?: string, sub?: string) {
    try {
      const categories: any = await this.axiosService.get(`${this.apiUrl}`);

      if (main) {
        const data = categories.items.filter((item: any) => item?.parentId === main);
        return {
          count: data.length,
          data
        };
      }

      if (sub) {
        const data = categories.items.filter((item: any) => item?.parentId === sub);
        return {
          count: data.length,
          data
        };
      }

      return categories;
    } catch (error) {
      throw new BadRequestException('Error', error);
    }
  }

  async getCategoryById(id: string) {
    try {
      const category: any = await this.axiosService.get(`${this.apiUrl}/${id}`);

      return category;
    } catch (error) {
      throw new BadRequestException('Error', error)
    }
  }

  async getReplaceResults(oldSub: string, newSub: string) {
    console.log("Triggereddd old sub: ", oldSub);

    if (!oldSub || !newSub) {
      throw new BadRequestException('Old sub id or new sub id should be provided');
    }

    try {
      const categories: any = await this.axiosService.get(`${this.apiUrl}`);
      const subSubCategories = categories.items.filter((item: any) => item?.parentId === oldSub);

      const newSubData: any = await this.axiosService.get(`${this.apiUrl}/${newSub}`);

      if (!newSubData) {
        throw new NotFoundException('No newSub category found!');
      }

      const replacedData = subSubCategories.map(element => ({
        ...element,
        parentId: newSubData.id,
        parentCategory: {
          main: newSubData.parentCategory.main,
          sub: {
            id: newSubData.id,
            name: newSubData.name,
            type: 'sub',
            parentId: newSubData.parentCategory.main,
          },
        },
      }));


      return {
        count: replacedData.length,
        newSub: newSubData,
        replacedData,
      };
    } catch (error) {
      console.log(error?.response?.data || error);

      throw new BadRequestException('Error while replacing sub-categories');
    }
  }

  async replaceResults(oldSub: string, newSub: string) {
    console.log("Triggereddd old sub: ", oldSub);

    if (!oldSub || !newSub) {
      throw new BadRequestException('Old sub id or new sub id should be provided');
    }

    try {
      const categories: any = await this.axiosService.get(`${this.apiUrl}`);
      const subSubCategories = categories.items.filter((item: any) => item?.parentId === oldSub);

      const newSubData: any = await this.axiosService.get(`${this.apiUrl}/${newSub}`);
      if (!newSubData) {
        throw new NotFoundException('No newSub category found!');
      }

      const replacedData = subSubCategories.map(element => ({
        ...element,
        parentId: newSubData.id,
        parentCategory: {
          main: newSubData.parentCategory.main,
          sub: {
            id: newSubData.id,
            name: newSubData.name,
            type: 'sub',
            parentId: newSubData.parentCategory.main,
          },
        },
      }));

      const updateResults = await Promise.allSettled(
        replacedData.map(item =>
          this.axiosService.put(`${this.apiUrl}/${item.id}`, item)
        )
      );

      const success = updateResults
        .filter(res => res.status === 'fulfilled')
        .map((res: any) => res.value);

      const failed = updateResults
        .filter(res => res.status === 'rejected')
        .map((res: any) => res.reason);

      return {
        count: replacedData.length,
        updatedCount: success.length,
        failedCount: failed.length,
        updated: success,
        failed,
      };
    } catch (error) {
      console.error(error?.response?.data || error);
      throw new BadRequestException('Error while replacing and updating sub-sub-categories');
    }
  }

  async getReplaceResultsMain(oldMain: string, newMain: string) {
    if (!oldMain || !newMain) {
      throw new BadRequestException('old main or new main id should be provided');
    }

    try {
      const products: any = await this.axiosService.get(`${this.productUrl}?limit=10000`);
      console.log("Main id: ", newMain);

      const replacedProducts = products.items.map((item: any) => ({
        ...item,
        mainCategory: newMain
      }));

      return {
        count: replacedProducts.length,
        data: replacedProducts,
      };
    } catch (error) {
      console.log(error?.response?.data || error);
      throw new BadRequestException('Error while replacing sub-categories');
    }
  }

  async putReplaceMainid(oldMain: string, newMain: string) {
    if (!oldMain || !newMain) {
      throw new BadRequestException('old main or new main id should be provided');
    }

    try {
      const products: any = await this.axiosService.get(`${this.productUrl}?limit=10000`);
      console.log("Main id: ", newMain);

      const replacedProducts = products.items.map((item: any) => ({
        ...item,
        mainCategory: newMain
      }));

      const updateResults = await Promise.allSettled(
        replacedProducts.map(item =>
          this.axiosService.put(`${this.productUrl}/${item.id}`, item)
        )
      );

      const success = updateResults
        .filter(res => res.status === 'fulfilled')
        .map((res: any) => res.value);

      const failed = updateResults
        .filter(res => res.status === 'rejected')
        .map((res: any) => res.reason);

      return {
        count: replacedProducts.length,
        updatedCount: success.length,
        failedCount: failed.length,
        updated: success,
        failed,
      };
    } catch (error) {
      console.log(error?.response?.data || error);
      throw new BadRequestException('Error while replacing sub-categories');
    }
  }
}
