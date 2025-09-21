import { Injectable } from '@nestjs/common';

@Injectable()
export class UrlService {
    apiUrl = process.env.SERVER_ORIGIN;

    url(endpoint: string) {
        return this.apiUrl + endpoint;
    }
}
