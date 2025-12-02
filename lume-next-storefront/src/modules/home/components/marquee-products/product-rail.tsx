import { listProducts } from "@lib/data/products"
import { HttpTypes } from "@medusajs/types"
import MarqueeProductPreview from "./marquee-product-preview"

export default async function ProductRail({
    region,
}: {
    region: HttpTypes.StoreRegion
}) {
    const {
        response: { products: pricedProducts },
    } = await listProducts({
        regionId: region.id,
    })

    if (!pricedProducts) {
        return null
    }

    return (
        <div className="flex gap-x-6">
            {pricedProducts &&
                pricedProducts.map((product) => (
                    <div key={product.id} className="w-[300px] h-[300px] flex-shrink-0">
                        <MarqueeProductPreview product={product} region={region} />
                    </div>
                ))}
        </div>
    )
}
