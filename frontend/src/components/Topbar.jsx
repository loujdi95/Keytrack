import { Link } from 'react-router-dom'
import React from 'react'
import { Bell, Search, UserCircle, Menu, Shield } from 'lucide-react'

const Topbar = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  return (
    <header className="h-16 bg-white border-b border-zinc-200 flex items-center justify-between px-8 md:px-12 shrink-0 z-20 sticky top-0 font-sans antialiased">
      <div className="flex items-center gap-6">
        <button className="md:hidden text-zinc-500 hover:text-zinc-900 transition-colors">
          <Menu className="w-5 h-5" />
        </button>
        <div className="relative group hidden sm:block">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-zinc-900 transition-colors" />
          <input 
            type="text" 
            placeholder="Search resources..." 
            className="pl-9 pr-4 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm w-80 font-medium text-zinc-900 focus:border-zinc-900 focus:bg-white outline-none transition-all placeholder:text-zinc-400"
          />
        </div>
      </div>

      <div className="flex items-center gap-6">
        <button className="relative text-zinc-400 hover:text-zinc-900 transition-all p-2 hover:bg-zinc-50 rounded-lg">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-zinc-900 rounded-full border border-white"></span>
        </button>
        
        <div className="h-6 w-px bg-zinc-200"></div>

        <Link to="/settings" className="flex items-center gap-3 group cursor-pointer pl-2">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-zinc-900 leading-none group-hover:text-zinc-500 transition-colors uppercase tracking-widest">{user.username || 'Admin'}</p>
            <p className="text-[10px] text-zinc-400 font-black mt-1 uppercase tracking-widest">{user.role || 'Operator'}</p>
          </div>
          <div className="w-10 h-10 bg-zinc-100 flex items-center justify-center text-zinc-400 rounded-full border border-zinc-200 group-hover:bg-zinc-900 group-hover:text-white group-hover:border-zinc-900 transition-all">
            <UserCircle className="w-6 h-6" />
          </div>
        </Link>
      </div>
    </header>
  )
}

export default Topbar
