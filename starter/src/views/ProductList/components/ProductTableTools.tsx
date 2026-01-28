import Button from '@/components/ui/Button'
import { HiDownload, HiPlusCircle } from 'react-icons/hi'
import ProductTableSearch from './ProductTableSearch'
import ProductFilter from './ProductFilter'
import { Link } from 'react-router-dom'

const ProductTableTools = () => {
    return (
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full items-stretch sm:items-center ">
            {/* Search - First element, takes more space on desktop */}
            <div className="w-full sm:flex-1">
                <ProductTableSearch />
            </div>
            
            {/* Filter */}
            <div className="w-full sm:w-auto">
                <ProductFilter />
            </div>
            
            {/* Export Button */}
            <Link
                download
                className="w-full sm:w-auto"
                to="/data/product-list.csv"
                target="_blank"
            >
                <Button 
                    block 
                    size="sm" 
                    icon={<HiDownload />}
                    className="w-full"
                >
                    Export
                </Button>
            </Link>
            
            {/* Add Product Button */}
            <Link className="w-full sm:w-auto" to="/app/sales/product-new">
                <Button 
                    block 
                    size="sm" 
                    variant="solid" 
                    icon={<HiPlusCircle />}
                    className="w-full"
                >
                    <span className="hidden sm:inline">Add Product</span>
                    <span className="sm:hidden">Add</span>
                </Button>
            </Link>
        </div>
    )
}

export default ProductTableTools