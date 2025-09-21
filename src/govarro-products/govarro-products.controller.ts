import { Controller, Post, Get, Logger } from "@nestjs/common"
import { GovarroProductsService } from "./govarro-products.service"
import { Product } from "./interfaces/govarro.interface"
import * as productsData from "../../data/organo.json"

@Controller("govarro/products")
export class GovarroProductsController {
    private readonly logger = new Logger(GovarroProductsController.name)

    constructor(private readonly govarroProductsService: GovarroProductsService) { }

    @Get("health")
    healthCheck() {
        return {
            status: "OK",
            message: "OrganoMED Product Uploader is running",
            timestamp: new Date().toISOString(),
        }
    }

    @Post("upload")
    async uploadProducts(products: Product[]) {
        this.logger.log(`🔥 Received request to upload ${products.length} products`)

        if (!Array.isArray(products) || products.length === 0) {
            return {
                success: false,
                message: "Invalid products array provided",
            }
        }

        try {
            const result = await this.govarroProductsService.uploadAllProducts(products)

            return {
                success: true,
                message: "Product upload process completed",
                summary: result,
            }
        } catch (error) {
            this.logger.error("❌ Upload process failed:", error.message)
            return {
                success: false,
                message: "Upload process failed",
                error: error.message,
            }
        }
    }

    @Post("upload-single")
    async uploadSingleProduct(product: Product) {
        this.logger.log(`🔥 Received request to upload single product: ${product.name || "Unnamed"}`)

        try {
            const processedProduct = await this.govarroProductsService.processProduct(product)

            if (!processedProduct) {
                return {
                    success: false,
                    message: "Product skipped due to missing image or name",
                }
            }

            const result = await this.govarroProductsService.uploadProduct(processedProduct)

            return {
                success: true,
                message: "Product uploaded successfully",
                result,
            }
        } catch (error) {
            this.logger.error("❌ Single product upload failed:", error.message)
            return {
                success: false,
                message: "Product upload failed",
                error: error.message,
            }
        }
    }

    @Post("bulk-upload-from-json")
    async bulkUploadFromJson() {
        this.logger.log("🚀 Starting bulk upload from organo.json file...")

        try {
            let products = productsData as any

            // Handle TypeScript JSON import - often wrapped in 'default' property
            if (products.default) {
                products = products.default
            }
            // Handle other possible nesting structures
            else if (products.products) {
                products = products.products
            } else if (products.data) {
                products = products.data
            }

            this.logger.log(`📦 Raw products data type: ${typeof products}`)
            this.logger.log(`📦 Is array: ${Array.isArray(products)}`)
            this.logger.log(`📦 Found ${Array.isArray(products) ? products.length : 'N/A'} products to upload from JSON file`)

            if (!Array.isArray(products)) {
                this.logger.error("❌ Products data is not an array:", typeof products)
                return {
                    success: false,
                    message: `Invalid data structure: expected array, got ${typeof products}`,
                }
            }

            if (products.length === 0) {
                return {
                    success: false,
                    message: "No products found in organo.json file",
                }
            }

            const result = await this.govarroProductsService.uploadAllProducts(products)

            this.logger.log("📊 Bulk upload completed:")
            this.logger.log(`✅ Successful: ${result.successful}`)
            this.logger.log(`❌ Failed: ${result.failed}`)
            this.logger.log(`⏭️ Skipped: ${result.skipped}`)

            if (result.errors.length > 0) {
                this.logger.log("❌ Errors occurred during bulk upload:")
                result.errors.forEach((error, index) => {
                    this.logger.error(`${index + 1}. ${error}`)
                })
            }

            return {
                success: true,
                message: "Bulk upload from JSON completed",
                summary: {
                    totalProducts: products.length,
                    successful: result.successful,
                    failed: result.failed,
                    skipped: result.skipped,
                    errors: result.errors,
                },
            }
        } catch (error) {
            this.logger.error("❌ Bulk upload failed:", error.message)
            return {
                success: false,
                message: "Bulk upload failed",
                error: error.message,
            }
        }
    }
}