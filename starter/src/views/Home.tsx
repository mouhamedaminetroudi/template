import React from 'react'

// demos
import Demo1 from "./demo/CollapseMenuItemView1"
import Demo2 from "./demo/CollapseMenuItemView2"
import Demo3 from "./demo/GroupCollapseMenuItemView1"
import Demo4 from "./demo/GroupCollapseMenuItemView2"
import Demo5 from "./demo/SingleMenuView"

// data



const Home = () => {
  return (
    <div className="min-h-screen flex flex-col items-center p-6 gap-10">

      {/* NAV BAR */}
      <div className="flex items-center space-x-6 bg-white/10 backdrop-blur-md p-6 rounded-2xl shadow-md">
        <Demo1 />
        <Demo2 />
        <Demo3 />
        <Demo4 />
        <Demo5 />
      </div>

      {/* PROJECTS */}
      <div>
          
      </div>

    </div>
  )
}

export default Home
