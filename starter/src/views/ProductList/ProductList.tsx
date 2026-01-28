import reducer from './store'
import { injectReducer } from '@/store'
import AdaptableCard from '@/components/shared/AdaptableCard'
import ProductTable from './components/ProductTable'
import ProductTableTools from './components/ProductTableTools'

injectReducer('salesProductList', reducer)

const ProductList = () => {
    return (
        <AdaptableCard className="h-full w-full" bodyClass="h-full">
            <div className="flex flex-col gap-4 mb-4 sm:mb-6 ">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
                        Products
                    </h1>
                    <div className="w-full sm:w-auto">
                        <ProductTableTools />
                    </div>
                </div>
            </div>
            <ProductTable />
        </AdaptableCard>
    )
}

export default ProductList