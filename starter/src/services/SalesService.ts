export type SalesProduct = {
    id: string;
    name: string;
    productCode: string;
    img: string;
    category: string;
    price: number;
    stock: number;
    status: number;
};

export type ApiResponse<T> = {
    data: T;
    message?: string;
    success: boolean;
};

export type PaginatedResponse<T> = {
    data: T[];
    total: number;
    page: number;
    pageSize: number;
};

const API_BASE_URL = 'http://localhost:8000/api';

const transformToBackendFormat = (frontendData: any) => {
    return {
        name: frontendData.name || '',
        description: frontendData.description || '',
        price: frontendData.price || 0,
        barCode: frontendData.productCode || '',
        unit: frontendData.stock?.toString() || '0',
        vat: frontendData.taxRate || 0,
        stock: frontendData.stock || 0,
        categories: frontendData.category ? [frontendData.category] : []
    };
};


const transformToFrontendFormat = (backendData: any) => {
    return {
        id: backendData.id,
        name: backendData.name,
        productCode: backendData.barCode,
        description: backendData.description,
        price: backendData.price,
        stock: backendData.stock,
        taxRate: backendData.vat,
        category: backendData.categories?.[0] || '',
        
    };
};


export const apiGetSalesProducts = async <T, R>(
    params?: R
): Promise<ApiResponse<PaginatedResponse<SalesProduct>>> => {
    try {
        const { pageIndex = 1, pageSize = 10, query = '', filterData } = params as any || {};
        
        const queryParams = new URLSearchParams({
            page: pageIndex.toString(),
            pageSize: pageSize.toString(),
            ...(query && { query }),
        });
        
        const response = await fetch(`${API_BASE_URL}/products?${queryParams}`);
        
        if (!response.ok) {
            throw new Error('Failed to fetch products');
        }
        
        const data = await response.json();
        
        return {
            success: true,
            data: data
        };
    } catch (error) {
        console.error('Error fetching products:', error);
        throw error;
    }
};


export const apiGetSalesProduct = async (
    params: { id: string }
): Promise<ApiResponse<SalesProduct>> => {
    try {
        console.log('🔍 Fetching product with params:', params);
        console.log('🔍 Product ID:', params.id);
        console.log('🔍 Full URL:', `${API_BASE_URL}/products/${params.id}`);
        
        const response = await fetch(`${API_BASE_URL}/products/${params.id}`);
        
        console.log('📬 Response status:', response.status);
        console.log('📬 Response URL:', response.url);
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error('❌ Error response:', errorText);
            throw new Error(`Product not found - Status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('✅ Product data received:', data);
        

        const transformedData = transformToFrontendFormat(data);
        
        return {
            success: true,
            data: transformedData as any,
            message: 'The product was successfully delivered'
        };
    } catch (error) {
        console.error(' Error fetching product:', error);
        throw error;
    }
};

export const apiDeleteSalesProducts = async <T, R>(
    data: R
): Promise<ApiResponse<boolean>> => {
    try {
        const { id } = data as { id: string };
        
        const response = await fetch(`${API_BASE_URL}/products/${id}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            throw new Error('Product deletion failed');
        }

        return {
            success: true,
            data: true,
            message: 'The product was successfully deleted'
        };
    } catch (error) {
        console.error('Error deleting product:', error);
        return {
            success: false,
            data: false,
            message: 'Product deletion failed'
        };
    }
};


export const apiCreateSalesProduct = async (
    productData: Partial<SalesProduct>
): Promise<ApiResponse<SalesProduct>> => {
    try {
       
        const backendData = transformToBackendFormat(productData);
        
        const response = await fetch(`${API_BASE_URL}/products`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(backendData),
        });

        if (!response.ok) {
            throw new Error('Product creation failed');
        }

        const data = await response.json();
        const transformedData = transformToFrontendFormat(data);
        
        return {
            success: true,
            data: transformedData as any,
            message: 'The product was successfully created'
        };
    } catch (error) {
        console.error('Error creating product:', error);
        throw error;
    }
};


export const apiUpdateSalesProduct = async (
    id: string,
    updates: Partial<SalesProduct>
): Promise<ApiResponse<SalesProduct>> => {
    try {

        const backendData = transformToBackendFormat(updates);
        
        const response = await fetch(`${API_BASE_URL}/products/${id}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(backendData),
        });

        if (!response.ok) {
            throw new Error('Product update failed');
        }

        const data = await response.json();
        const transformedData = transformToFrontendFormat(data);
        
        return {
            success: true,
            data: transformedData as any,
            message: 'The product has been successfully updated.'
        };
    } catch (error) {
        console.error('Error updating product:', error);
        throw error;
    }
};


export const apiPutSalesProduct = async <T, U extends Record<string, unknown>>(
    data: U
): Promise<ApiResponse<SalesProduct>> => {
    try {
        const { id, ...updates } = data as any;
        
        console.log(' apiPutSalesProduct - Original data:', data);
        
     
        const backendData = transformToBackendFormat(updates);
        
        console.log(' apiPutSalesProduct - Transformed data:', backendData);
        console.log(' API URL:', `${API_BASE_URL}/products/${id}`);
        
        const response = await fetch(`${API_BASE_URL}/products/${id}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(backendData),
        });

        console.log('📬 Response status:', response.status);

        if (!response.ok) {
            const errorText = await response.text();
            console.error(' API Error:', errorText);
            throw new Error('Product update failed');
        }

        const result = await response.json();
        console.log(' API Response:', result);
        
        const transformedResult = transformToFrontendFormat(result);
        
        return {
            success: true,
            data: transformedResult as any,
            message: 'The product has been successfully updated.'
        };
    } catch (error) {
        console.error(' Error updating product:', error);
        throw error;
    }
};