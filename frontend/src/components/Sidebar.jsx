import { Link, useLocation } from 'react-router-dom'
import { LayoutDashboard, Key, Shield, Settings, LogOut, History, ShieldAlert, BarChart } from 'lucide-react'
import { clsx } from 'clsx'

const SidebarItem = ({ icon: Icon, label, path, active }) => (
  <Link
    to={path}
    className={clsx(
      "flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 group relative truncate mx-2",
      active 
        ? "bg-zinc-900 text-white shadow-md shadow-zinc-900/10" 
        : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100"
    )}
  >
    <Icon className={clsx("w-4 h-4", active ? "text-white" : "group-hover:text-zinc-900 transition-colors")} />
    <span className="font-semibold text-sm leading-none">{label}</span>
  </Link>
)

const Sidebar = () => {
  const location = useLocation()

  const handleLogout = () => {
    localStorage.removeItem('token')
    window.location.href = '/login'
  }

  return (
    <aside className="hidden md:flex flex-col w-64 bg-slate-50 border-r border-zinc-200 p-0 h-screen sticky top-0 overflow-y-auto font-sans antialiased">
      <div className="pt-8"></div>

      <nav className="flex-1 py-4">
        <div className="space-y-1">
           <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-4 pl-8">Main Operations</p>
           <SidebarItem 
             icon={LayoutDashboard} 
             label="Dashboard" 
             path="/" 
             active={location.pathname === "/"} 
           />
           <SidebarItem 
             icon={BarChart} 
             label="Analytics" 
             path="/stats" 
             active={location.pathname === "/stats"} 
           />
           <SidebarItem 
             icon={Key} 
             label="Inventory" 
             path="/keys" 
             active={location.pathname === "/keys"} 
           />
        </div>

        <div className="space-y-1 mt-10">
           <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-4 pl-8">Governance</p>
           <SidebarItem 
             icon={Shield} 
             label="Entities" 
             path="/entities" 
             active={location.pathname === "/entities"} 
           />
           <SidebarItem 
             icon={History} 
             label="System Logs" 
             path="/history" 
             active={location.pathname === "/history"} 
           />
           <SidebarItem 
             icon={ShieldAlert} 
             label="Alerts Center" 
             path="/alerts" 
             active={location.pathname === "/alerts"} 
           />
        </div>
      </nav>

      <div className="border-t border-zinc-200 p-4 space-y-1">
        <SidebarItem 
          icon={Settings} 
          label="Settings" 
          path="/settings" 
          active={location.pathname === "/settings"} 
        />
        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-6 py-2.5 rounded-lg text-zinc-500 hover:text-red-600 hover:bg-red-50 transition-all group"
        >
          <LogOut className="w-4 h-4 group-hover:text-red-600 transition-colors" />
          <span className="font-semibold text-sm">Logout</span>
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
