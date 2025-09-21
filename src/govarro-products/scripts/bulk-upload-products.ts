import { NestFactory } from "@nestjs/core"
import * as productsData from "../../../data/organo.json"
import { GovarroProductsService } from "../govarro-products.service"
import { AppModule } from "../../app.module"
import { Product } from "../interfaces/govarro.interface"

async function uploadProducts() {
    console.log("🚀 Starting OrganoMED Product Upload Script...")

    const app = await NestFactory.createApplicationContext(AppModule)
    const govarroProductsService = app.get(GovarroProductsService)

    try {
        const products = productsData as Product[]

        console.log(`📦 Found ${products.length} products to upload`)

        const result = await govarroProductsService.uploadAllProducts(products)

        console.log("\n📊 Upload Summary:")
        console.log(`✅ Successful: ${result.successful}`)
        console.log(`❌ Failed: ${result.failed}`)
        console.log(`⏭️ Skipped: ${result.skipped}`)

        if (result.errors.length > 0) {
            console.log("\n❌ Errors:")
            result.errors.forEach((error, index) => {
                console.log(`${index + 1}. ${error}`)
            })
        }
    } catch (error) {
        console.error("❌ Script failed:", error.message)
    } finally {
        await app.close()
    }
}

// Run the script
uploadProducts().catch(console.error)
