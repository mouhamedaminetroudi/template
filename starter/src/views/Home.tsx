import React from 'react'
import ProductList from "./ProductList/ProductList"

const Home = () => {
  return (
    <div className="min-h-screen flex flex-col items-center p-4 sm:p-6 md:p-8 gap-6">
      <div className="w-full max-w-7xl">
        <ProductList />
      </div>
    </div>
  )
}

export default Home