import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { AxiosService } from 'src/common/services/axios.service';
import { UrlService } from 'src/common/services/url/url.service';

@Injectable()
export class ProductsService {
  private logger = new Logger(ProductsService.name);
  private apiUrl: string;

  constructor(
    private readonly axiosService: AxiosService,
    private readonly urlService: UrlService
  ) {
    this.apiUrl = this.urlService.url('shopProductsTab');
  }

  async getProducts() {
    try {
      const product = await this.axiosService.get(this.apiUrl);

      return product
    } catch (error) {
      console.error("Error fetching: ", error);
      throw new BadRequestException(error.error.message)
    }
  }

  async getProductById(id: string) {
    try {
      const product = await this.axiosService.get(`${this.apiUrl}/${id}`);

      return product
    } catch (error) {
      console.error("Error fetching: ", error);
      throw new BadRequestException(error.error.message)
    }
  }

  async updateProducts(fields: any) {
    try {
      const response = await this.axiosService.get(this.apiUrl);

      // Filter products that:
      // 1. Are of type "shopProductsTab" (not wishlist items)
      // 2. Have status "Active" 
      // 3. Don't have orderCount property
      const productsToUpdate = response.items.filter((product: any) =>
        product.type === "shopProductsTab" &&
        product.status === "Active" &&
        !product.hasOwnProperty('orderCount')
      );

      this.logger.log(`Found ${productsToUpdate.length} products to update out of ${response.items.length} total items`);

      if (productsToUpdate.length === 0) {
        return {
          message: "No products found matching the criteria",
          updatedCount: 0,
          criteria: "type: 'shopProductsTab', status: 'Active', missing 'orderCount'"
        };
      }

      const updatePromises = productsToUpdate.map((product: any) =>
        this.axiosService.patch(`${this.apiUrl}/${product.id}`, fields)
      );

      const results = await Promise.all(updatePromises);

      return {
        message: `Successfully updated ${results.length} products`,
        updatedCount: results.length,
        updatedProductIds: productsToUpdate.map(p => p.id),
        updatedProducts: results
      };

    } catch (error) {
      console.error("Error updating products: ", error);
      throw new BadRequestException(error.error?.message || error.message)
    }
  }
}