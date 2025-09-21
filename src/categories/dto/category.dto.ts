import { IsOptional } from "class-validator";

export class CategoryDto {
    @IsOptional()
    main?: string;

    @IsOptional()
    sub?: string;
}