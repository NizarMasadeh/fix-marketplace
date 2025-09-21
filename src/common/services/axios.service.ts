import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosRequestConfig } from 'axios';

@Injectable()
export class AxiosService {
    private readonly token: any;

    constructor(private readonly configService: ConfigService) {
        this.token = process.env.TOKEN;
    }

    private getHeaders(): Record<string, string> {
        return {
            Authorization: this.token,
        };
    }

    /**
     * 
     * @description With Token
     */
    async get(url: string) {
        return (await axios.get(url, {
            headers: { ...this.getHeaders() },
        })).data;
    }

    async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
        return (await axios.post<T>(url, data, {
            ...config,
            headers: { ...this.getHeaders() },
        })).data;
    }

    async put(url: string, data?: any) {
        return (await axios.put(url, data, {
            headers: { ...this.getHeaders() },
        })).data;
    }

    async patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
        return (await axios.patch<T>(url, data, {
            ...config,
            headers: { ...this.getHeaders() },
        })).data;
    }

    async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
        return (await axios.delete<T>(url, {
            ...config,
            headers: { ...this.getHeaders() },
        })).data;
    }

    /**
     * 
     * @description No Bearer Token
     */
    async get_noauth(url: string) {
        return (await axios.get(url)).data;
    }

    async post_noauth<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
        return (await axios.post<T>(url, data, {
            ...config,
        })).data;
    }

    async put_noauth(url: string, data?: any) {
        return (await axios.put(url, data)).data;
    }

    async patch_noauth<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
        return (await axios.patch<T>(url, data, {
            ...config,
        })).data;
    }

    async delete_noauth<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
        return (await axios.delete<T>(url, {
            ...config,
        })).data;
    }
}
