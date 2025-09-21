import { Injectable, OnModuleInit } from '@nestjs/common';
import { AxiosService } from './common/services/axios.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AppService implements OnModuleInit {

  constructor(
    private readonly axiosService: AxiosService,
    private readonly configService: ConfigService
  ) { }

  onModuleInit() {
    const email = this.configService.get<string>('SUPERADMIN_EMAIL');
    const password = this.configService.get<string>('SUPERADMIN_PASSWORD');
    const credentials = `${email}:${password}`;
  }

  getHello(): string {
    return 'Hello World!';
  }
}
