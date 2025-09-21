import { Module } from "@nestjs/common"
import { HttpModule } from "@nestjs/axios"
import { GovarroProductsController } from "./govarro-products.controller"
import { GovarroProductsService } from "./govarro-products.service"

@Module({
    imports: [HttpModule],
    controllers: [GovarroProductsController],
    providers: [GovarroProductsService],
})
export class GovarroProductsModule { }
