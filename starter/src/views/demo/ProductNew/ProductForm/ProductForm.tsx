/* eslint-disable */
import { useEffect, useRef } from 'react'
import ProductForm, {
    FormModel,
    SetSubmitting,
} from '@/views/demo/ProductForm/ProductForm'
import toast from '@/components/ui/toast'
import Notification from '@/components/ui/Notification'
import { useNavigate } from 'react-router-dom'

const ProductNew = () => {
    const navigate = useNavigate()
    const axiosLoaded = useRef(false)

    // Load axios if not loaded
    useEffect(() => {
        if (!axiosLoaded.current && !window.axios) {
            const script = document.createElement('script')
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/axios/1.6.2/axios.min.js'
            script.async = true
            document.body.appendChild(script)
            
            script.onload = () => {
                axiosLoaded.current = true
            }

            return () => {
                if (document.body.contains(script)) {
                    document.body.removeChild(script)
                }
            }
        }
    }, [])

    const addProduct = async (data: FormModel) => {
        try {
            const productData = {
                name: data.name,
                description: data.description || null,
                price: parseInt(data.price) || 0,
                barCode: data.productCode || null,
                unit: data.vendor || null,
                vat: data.taxRate ? parseFloat(data.taxRate) : null,
                stock: parseInt(data.stock) || 0,
                image: data.img || null,
                category: data.category || null,
                brand: data.brand || null,
                bulkDiscountPrice: data.bulkDiscountPrice ? parseFloat(data.bulkDiscountPrice) : null,
                tags: data.tags || [],
            }

            console.log('Sending product data:', productData)

            const response = await window.axios.post(
                'http://localhost:8000/api/products',
                productData,
                { 
                    headers: { 
                        'Content-Type': 'application/json', 
                        'Accept': 'application/json' 
                    } 
                }
            )
            
            console.log('Product added successfully:', response.data)
            return response.data
        } catch (error) {
            console.error('Error adding product:', error)
            console.error('Error response:', error.response?.data)
            throw error
        }
    }

    const handleFormSubmit = async (
        values: FormModel,
        setSubmitting: SetSubmitting,
    ) => {
        setSubmitting(true)
        try {
            const result = await addProduct(values)
            
            toast.push(
                <Notification
                    title={'Successfully added'}
                    type="success"
                    duration={2500}
                >
                    Product successfully added
                </Notification>,
                {
                    placement: 'top-center',
                },
            )
            
            // Navigate to product list
            navigate('/app/sales/product-list')
        } catch (error) {
            const errorMessage = error.response?.data?.message 
                || error.response?.data?.['hydra:description']
                || 'Failed to add product. Please try again.'
            
            toast.push(
                <Notification
                    title={'Error'}
                    type="danger"
                    duration={2500}
                >
                    {errorMessage}
                </Notification>,
                {
                    placement: 'top-center',
                },
            )
        } finally {
            setSubmitting(false)
        }
    }

    const handleDiscard = () => {
        navigate('/app/sales/product-list')
    }

    return (
        <ProductForm
            type="new"
            onFormSubmit={handleFormSubmit}
            onDiscard={handleDiscard}
        />
    )
}

export default ProductNew