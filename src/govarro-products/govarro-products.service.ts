import { Injectable, Logger, BadRequestException } from "@nestjs/common"
import { HttpService } from "@nestjs/axios"
import { ConfigService } from "@nestjs/config"
import { firstValueFrom } from "rxjs"
import { existsSync, readFileSync } from "fs"
import { resolve, extname } from "path"
import { FileUploadResponse, ProcessedProduct, ProductUploadResponse, Product } from "./interfaces/govarro.interface"

@Injectable()
export class GovarroProductsService {
    private readonly logger = new Logger(GovarroProductsService.name)
    private readonly fileStoreUrl = "http://xapis.net:9010/v1/_filestore"
    private readonly productsUrl = "http://xapis.net:9010/v1/govarroProducts"
    private readonly authToken: string

    constructor(
        private readonly httpService: HttpService,
        private readonly configService: ConfigService,
    ) {
        this.authToken = this.configService.get<string>("ACCESS_TOKEN") || ''
        if (!this.authToken) {
            throw new Error("ACCESS_TOKEN environment variable is required")
        }
    }

    async uploadProductImage(imagePath: string): Promise<string> {
        try {
            const absolutePath = resolve(imagePath)

            if (!existsSync(absolutePath)) {
                throw new BadRequestException(`Image file not found: ${absolutePath}`)
            }

            this.logger.log(`📸 Uploading image: ${absolutePath}`)

            // Read the file as a binary buffer
            const fileBuffer = readFileSync(absolutePath)

            // Clean and determine file extension
            let ext = extname(absolutePath).toLowerCase().slice(1)
            // Handle malformed extensions like 'png_'
            if (ext.includes('_')) {
                ext = ext.split('_')[0] // Take the base extension (e.g., 'png' from 'png_')
            }

            // Map extensions to Content-Type
            let contentType: string
            switch (ext) {
                case 'png':
                    contentType = 'image/png'
                    break
                case 'jpg':
                case 'jpeg':
                    contentType = 'image/jpeg'
                    break
                case 'gif':
                    contentType = 'image/gif'
                    break
                case 'webp':
                    contentType = 'image/webp'
                    break
                default:
                    throw new BadRequestException(`Unsupported file extension: ${ext}`)
            }

            // Headers matching the cURL example
            const headers = {
                Accept: "application/json, text/plain, */*",
                "Accept-Language": "en-US,en;q=0.9,ar;q=0.8",
                Authorization: `Bearer ${this.authToken}`,
                Connection: "keep-alive",
                "Content-Type": contentType,
                Origin: "http://localhost:4400",
                Referer: "http://localhost:4400/",
                "User-Agent":
                    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Safari/537.36",
            }

            // Send raw binary data
            const response = await firstValueFrom(
                this.httpService.post<FileUploadResponse>(this.fileStoreUrl, fileBuffer, {
                    headers,
                    timeout: 30000,
                }),
            )

            if (response.data.code === 200 && response.data.result?.id) {
                this.logger.log(`✅ Image uploaded successfully. ID: ${response.data.result.id}`)
                return response.data.result.id
            } else {
                throw new BadRequestException(`Failed to upload image: ${response.data.message || 'Unknown error'}`)
            }
        } catch (error) {
            this.logger.error(`❌ Failed to upload image ${imagePath}:`, error.message)
            throw new BadRequestException(`Image upload failed: ${error.message}`)
        }
    }

    async uploadProduct(product: ProcessedProduct): Promise<ProductUploadResponse> {
        try {
            this.logger.log(`📦 Uploading product: ${product.name || "Unnamed Product"}`)

            const headers = {
                Accept: "application/json, text/plain, */*",
                "Accept-Language": "en-US,en;q=0.9,ar;q=0.8",
                Authorization: `Bearer ${this.authToken}`,
                "Content-Type": "application/json",
                Origin: "http://localhost:4400",
                Referer: "http://localhost:4400/",
                "User-Agent":
                    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Safari/537.36",
            }

            const response = await firstValueFrom(
                this.httpService.post<ProductUploadResponse>(this.productsUrl, product, {
                    headers,
                    timeout: 30000,
                }),
            )

            if (response.data.code === 200) {
                this.logger.log(`✅ Product uploaded successfully: ${product.name || "Unnamed Product"}`)
            } else {
                // Enhanced logging to capture response details
                this.logger.warn(`⚠️ Product upload warning: ${response.data.message || 'No message provided'}`)
                this.logger.warn(`Response details: ${JSON.stringify(response.data)}`)
            }

            return response.data
        } catch (error) {
            this.logger.error(`❌ Failed to upload product ${product.name || "Unnamed Product"}:`, error.message)
            throw new BadRequestException(`Product upload failed: ${error.message}`)
        }
    }

    async processProduct(product: Product): Promise<ProcessedProduct | null> {
        try {
            // Skip products without images or with empty names
            if (!product.product_images_locations || !product.name?.trim()) {
                this.logger.warn(`⏭️ Skipping product with missing image or name: ${product.barcode || "Unknown"}`)
                return null
            }

            this.logger.log(`🔄 Processing product: ${product.name}`)

            // Upload the product image
            const iconPath = await this.uploadProductImage(product.product_images_locations)

            // Create processed product without product_images_locations
            const { product_images_locations, ...productWithoutImagePath } = product

            const processedProduct: ProcessedProduct = {
                ...productWithoutImagePath,
                iconPath,
            }

            return processedProduct
        } catch (error) {
            this.logger.error(`❌ Failed to process product ${product.name || "Unnamed"}:`, error.message)
            throw error
        }
    }

    async uploadAllProducts(products: Product[]): Promise<{
        successful: number
        failed: number
        skipped: number
        errors: string[]
    }> {
        this.logger.log(`🚀 Starting upload of ${products.length} products...`)

        let successful = 0
        let failed = 0
        let skipped = 0
        const errors: string[] = []

        for (let i = 0; i < products.length; i++) {
            const product = products[i]

            try {
                this.logger.log(`📋 Processing product ${i + 1}/${products.length}`)

                const processedProduct = await this.processProduct(product)

                if (!processedProduct) {
                    skipped++
                    continue
                }

                await this.uploadProduct(processedProduct)
                successful++

                await new Promise((resolve) => setTimeout(resolve, 1000))
            } catch (error) {
                failed++
                const errorMsg = `Product ${i + 1} (${product.name || product.barcode || "Unknown"}): ${error.message}`
                errors.push(errorMsg)
                this.logger.error(`❌ ${errorMsg}`)
            }
        }

        this.logger.log(`🎉 Upload completed! ✅ ${successful} successful, ❌ ${failed} failed, ⏭️ ${skipped} skipped`)

        return {
            successful,
            failed,
            skipped,
            errors,
        }
    }
}