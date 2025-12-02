import { Suspense } from "react"
import { listRegions } from "@lib/data/regions"
import ProductRail from "./product-rail"

export default async function MarqueeProducts() {
    const regions = await listRegions()

    if (!regions || regions.length === 0) {
        return null
    }

    // Use the first region for now, or logic to select appropriate region
    const region = regions[0]

    return (
        <div className="w-full overflow-hidden bg-ui-bg-subtle py-12">
            <div className="flex animate-marquee whitespace-nowrap">
                <Suspense fallback={<div>Loading products...</div>}>
                    <ProductRail region={region} />
                    <ProductRail region={region} /> {/* Duplicate for seamless loop */}
                </Suspense>
            </div>
        </div>
    )
}
