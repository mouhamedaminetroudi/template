import { lazy } from 'react'
import authRoute from './authRoute'
import type { Routes } from '@/@types/routes'

export const publicRoutes: Routes = [...authRoute]

export const protectedRoutes = [
    {
        key: 'home',
        path: '/home',
        component: lazy(() => import('@/views/Home')),
        authority: [],
    },

    {
        key: 'singleMenuItem',
        path: '/Users',
        component: lazy(() => import('@/views/demo/Users')),
        authority: [],
    },
    {
        key: 'collapseMenu.item1',
        path: '/AdminProfile',
        component: lazy(() => import('@/views/demo/AdminProfile')),
        authority: [],
    },
    
    // Product routes - EL SA7I7IN
    {
        key: 'productList',
        path: '/app/sales/product-list',
        component: lazy(() => import('@/views/ProductList/ProductList')),
        authority: [],
    },
    {
        key: 'productNew',
        path: '/app/sales/product-new',
        component: lazy(() => import('@/views/demo/ProductNew/ProductNew')),
        authority: [],
    },
    {
        key: 'productEdit',
        path: '/app/sales/product-edit/:id',
        component: lazy(() => import('@/views/demo/ProductEdit/ProductEdit')),
        authority: [],
    },
    {
        key: 'category',
        path: '/app/sales/category',
        component: lazy(() => import('@/views/demo/Category/Category')),
        authority: [],
    },
]