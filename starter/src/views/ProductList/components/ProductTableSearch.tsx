import { useRef, useEffect } from 'react'
import Input from '@/components/ui/Input'
import { HiOutlineSearch } from 'react-icons/hi'
import {
    getProducts,
    setTableData,
    useAppSelector,
    useAppDispatch,
} from '../store'
import type { TableQueries } from '@/@types/common'
import type { ChangeEvent } from 'react'

const ProductTableSearch = () => {
    const dispatch = useAppDispatch()
    const searchInput = useRef(null)
    const debounceTimer = useRef<NodeJS.Timeout>()

    const tableData = useAppSelector(
        (state) => state.salesProductList.data.tableData,
    )

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (debounceTimer.current) {
                clearTimeout(debounceTimer.current)
            }
        }
    }, [])

    const onEdit = (e: ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value

        // Clear previous timeout
        if (debounceTimer.current) {
            clearTimeout(debounceTimer.current)
        }

        // Set new timeout
        debounceTimer.current = setTimeout(() => {
            const newTableData: TableQueries = {
                ...tableData,
                query: value,
                pageIndex: 1
            }
            dispatch(setTableData(newTableData))
            dispatch(getProducts(newTableData))
        }, 500)
    }

    return (
        <Input
            ref={searchInput}
            className="max-w-md md:w-52 md:mb-0 mb-4"
            size="sm"
            placeholder="Search product"
            prefix={<HiOutlineSearch className="text-lg" />}
            onChange={onEdit}
        />
    )
}

export default ProductTableSearch