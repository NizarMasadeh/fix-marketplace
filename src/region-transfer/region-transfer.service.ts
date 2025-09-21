// src/region-transfer/region-transfer.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { ConfigService } from '@nestjs/config';

interface Region {
  region_id: number;
  parent_region_id: number;
  region_name: string;
  region_short_name: string;
  postcode_list: any[];
}

@Injectable()
export class RegionTransferService {
  private readonly logger = new Logger(RegionTransferService.name);
  private readonly temuApiUrl = 'https://www.temu.com/api/bg/huygens/region';
  private readonly targetApiUrl = 'http://xapis.net:9010/v1';

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) { }

  private getTemuHeaders() {
    return {
      'accept': 'application/json, text/plain, */*',
      'accept-language': 'en-US,en;q=0.9',
      'anti-content': '0aqWfqlvdjTby9vdPpwHIQ-Q7FG9OS1Y-XHxwFSLJ9nPSxgC4EVmH7x-JZZoWoeBq7Zw4F1Lp5Z1DGUAj2aXa9ZyzxX6w-6WwzLWO8NMpClYgqxv4URHKLGOzf1oIGHVNs9vYd1DLsnig3Eek-slnlZdnnY8zADH2GRt3CiGtwdF9Z2h7OhtIebACyTy5PAt5K5Sf0vGdSjFM7sfslev21ZgFznnpFPXXA3u5x2YqVzX-DW8LoUhkOoUDXQOVFc9jeZnMaGBUin2jFBIczIIBmmWRTzbTI1ie8n845CSmNCi1oqS6sQAtwkKlaFP_lt3osTO4Fv3794Vlj0g90da4m4dVzbDuH1nWjOnLvULBZaBkpJBLJMYSC98_FsBjnEsW06MvqKmFfmnLe00OFfqA56ksaQyIwE1T3F8Nn9rEv45AO6DbZhESdIzzQcKjne85jRAT-13cEpCjoPe3MMd6dxlnEJ9MrSCWBJrp_goemoWXojy8QocRzjECAhbDsbXWCjkC_eW9TmgkrPTmukDVX',
      'cache-control': 'no-cache',
      'content-type': 'application/json;charset=UTF-8',
      'origin': 'https://www.temu.com',
      'pragma': 'no-cache',
      'priority': 'u=1, i',
      'referer': 'https://www.temu.com/bgt_order_checkout.html',
      'sec-ch-ua': '"Chromium";v="134", "Not:A-Brand";v="24", "Google Chrome";v="134"',
      'sec-ch-ua-mobile': '?0',
      'sec-ch-ua-model': '""',
      'sec-ch-ua-platform': '"macOS"',
      'sec-ch-ua-platform-version': '"14.4.0"',
      'sec-fetch-dest': 'empty',
      'sec-fetch-mode': 'cors',
      'sec-fetch-site': 'same-origin',
      'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36',
      'x-document-referer': 'https://www.temu.com/shopping_cart.html',
      'x-phan-data': '0aeJxNzLkRgDAMBdEZTDkE0tddC0NjlOdKcAIifMHuHDvxHPd2chjICaWkfrSK8EpIVaRl5T-lwj7x6rJlKX0B1qclHn1Bhcn1AHaeHyk',
    };
  }

  private getTargetApiHeaders() {
    return {
      'Authorization': 'Anonymous=mada',
      'Content-Type': 'application/json',
    };
  }

  private async getRegions(parentId: string): Promise<Region[]> {
    try {
      const url = `${this.temuApiUrl}/children`;
      const payload = {
        region_id1: '101',
        parent_id: parentId,
        scene: 'shipping_address',
      };

      const response = await firstValueFrom(
        this.httpService.post(url, payload, { headers: this.getTemuHeaders() }),
      );

      if (response.data?.success && response.data?.result?.regions) {
        return response.data.result.regions;
      }
      throw new Error('Invalid response structure from Temu API');
    } catch (error) {
      this.logger.error(`Failed to fetch regions for parent ${parentId}: ${error.message}`);
      throw error;
    }
  }

  private async postState(state: Region): Promise<void> {
    try {
      const url = `${this.targetApiUrl}/states`;
      const payload = {
        name: state.region_name,
        region_id: state.region_id.toString(),
      };

      await firstValueFrom(
        this.httpService.post(url, payload, { headers: this.getTargetApiHeaders() }),
      );
      this.logger.log(`Successfully posted state: ${state.region_name}`);
    } catch (error) {
      this.logger.error(`Failed to post state ${state.region_name}: ${error.message}`);
      throw error;
    }
  }

  private async postCity(city: Region, stateId: string): Promise<void> {
    try {
      const url = `${this.targetApiUrl}/cities`;
      const payload = {
        name: city.region_name,
        state_id: stateId,
        region_id: city.region_id.toString(),
      };

      await firstValueFrom(
        this.httpService.post(url, payload, { headers: this.getTargetApiHeaders() }),
      );
      this.logger.log(`Successfully posted city: ${city.region_name} for state ${stateId}`);
    } catch (error) {
      this.logger.error(`Failed to post city ${city.region_name}: ${error.message}`);
      throw error;
    }
  }

  public async transferRegions(): Promise<void> {
    try {
      this.logger.log('Starting region transfer process...');

      const states = await this.getRegions('101');
      this.logger.log(`Found ${states.length} states to transfer`);

      for (const state of states) {
        await this.postState(state);

        const cities = await this.getRegions(state.region_id.toString());
        this.logger.log(`Found ${cities.length} cities for state ${state.region_name}`);

        for (const city of cities) {
          await this.postCity(city, state.region_id.toString());
        }
      }

      this.logger.log('Region transfer process completed successfully');
    } catch (error) {
      this.logger.error(`Region transfer failed: ${error.message}`);
      throw error;
    }
  }
}