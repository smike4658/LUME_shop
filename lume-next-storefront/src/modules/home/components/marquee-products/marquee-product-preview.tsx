import { Text } from "@medusajs/ui"
import { getProductPrice } from "@lib/util/get-product-price"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "@modules/products/components/thumbnail"

export default function MarqueeProductPreview({
    product,
    region,
}: {
    product: HttpTypes.StoreProduct
    region: HttpTypes.StoreRegion
}) {
    const { cheapestPrice } = getProductPrice({
        product,
    })

    return (
        <LocalizedClientLink
            href={`/products/${product.handle}`}
            className="group block relative aspect-square w-full h-full"
        >
            <div className="w-full h-full relative border border-ui-border-base rounded-lg overflow-hidden bg-ui-bg-subtle">
                <Thumbnail
                    thumbnail={product.thumbnail}
                    images={product.images}
                    size="full"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />

                <div className="absolute bottom-4 left-4 z-10">
                    <div className="bg-neutral-900 text-white px-4 py-2 rounded-full flex items-center gap-x-3 shadow-lg">
                        <Text className="text-base font-semibold line-clamp-1 max-w-[150px]">
                            {product.title}
                        </Text>
                        {cheapestPrice?.calculated_price && (
                            <div className="bg-blue-600 px-3 py-1 rounded-full text-sm font-bold text-white">
                                {cheapestPrice.calculated_price}
                            </div>
                        )}
                    </div>
                </div>            </div>
        </LocalizedClientLink>
    )
}
