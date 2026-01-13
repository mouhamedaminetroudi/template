import { lazy } from 'react'
import authRoute from './authRoute'
import type { Routes } from '@/@types/routes'

export const publicRoutes: Routes = [
  ...authRoute,  
  // ⬇️ أزلت /products من هنا
]

export const protectedRoutes = [
    {
        key: 'home',
        path: '/home',
        component: lazy(() => import('@/views/Home')),
        authority: [],
    },
    
    {
        key: 'products',
        path: '/products',
        component: lazy(() => import('@/views/products/ProductList')),
        authority: [],  
    },
]