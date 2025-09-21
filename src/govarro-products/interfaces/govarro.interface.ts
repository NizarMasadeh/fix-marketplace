export interface ProductDimension {
    id: string
    name: string
    values: Record<string, string>
}

export interface Product {
    name: string
    description: string
    main_features: string[]
    how_to_use: string[]
    key_ingredients_benefits: string[]
    product_details: string[]
    product_images_locations: string
    barcode: string
    parentid: string
    net_weight: string
    width_cm: string
    length_cm: string
    height_cm: string
    cbm: string
    shelf_price_jd: number
    dimensions: ProductDimension[]
    allowBackorder: boolean
    trendType: string
    offerType: string
    status: string
    avgRating: number
    category: Record<string, any>
    comments: any[]
    prodColor: any[]
    hasColors: boolean
    brand_id: string
    stockQuantity: number
    images: any[],
    tags: string[]
}

export interface ProcessedProduct extends Omit<Product, "product_images_locations"> {
    iconPath: string
}

export interface FileUploadResponse {
    code: number
    oVal: number
    statusVal: string
    message: string
    result: {
        fileUrl: string
        id: string
    }
}

export interface ProductUploadResponse {
    code: number
    message: string
    result?: any
}
