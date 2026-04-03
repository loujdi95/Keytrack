import React, { useState, useEffect } from 'react'
import { Activity, Clock, Shield, Search, Terminal, AlertCircle, Info, Filter } from 'lucide-react'
import axios from 'axios'
import { clsx } from 'clsx'

const LogRow = ({ log }) => {
  const getLevelStyles = (level) => {
    switch (level) {
      case 'critical': return 'bg-red-50 text-red-600 border-red-100'
      case 'warning':  return 'bg-amber-50 text-amber-600 border-amber-100'
      default:         return 'bg-zinc-100 text-zinc-500 border-zinc-200'
    }
  }

  return (
    <div className="flex items-center gap-6 p-4 border-b border-zinc-50 hover:bg-zinc-50/50 transition-colors group">
       <div className="w-24 shrink-0 text-[10px] font-bold text-zinc-400 font-mono">
          {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
       </div>
       <div className="w-32 shrink-0">
          <span className={clsx("px-2 py-0.5 text-[9px] font-black rounded uppercase tracking-widest border", getLevelStyles(log.level))}>
             {log.level}
          </span>
       </div>
       <div className="flex-1 min-w-0">
          <p className="text-xs font-bold text-zinc-900 truncate tracking-tight">{log.event}</p>
       </div>
       <div className="w-40 shrink-0 text-[10px] font-bold text-zinc-400 text-right uppercase tracking-[0.1em]">
          {log.source}
       </div>
    </div>
  )
}

const LogsPage = () => {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    fetchLogs()
    const interval = setInterval(fetchLogs, 10000) // Poll every 10s
    return () => clearInterval(interval)
  }, [])

  const fetchLogs = async () => {
    try {
      const response = await axios.get('/api/audit-logs', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      })
      setLogs(response.data || [])
    } catch (err) {
      console.error("Audit sync failed")
    } finally {
      setLoading(false)
    }
  }

  const filteredLogs = logs.filter(l => 
    l.event.toLowerCase().includes(searchTerm.toLowerCase()) || 
    l.source.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-10 animate-in fade-in duration-700 p-8 md:p-12 bg-[#fafafa] min-h-[calc(100vh-64px)] font-sans antialiased">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">System Auditor</h1>
          <p className="text-zinc-500 text-sm font-medium">Real-time cryptographic operations and infrastructure event stream.</p>
        </div>
        <div className="flex items-center gap-3">
           <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input 
                type="text" 
                placeholder="Search protocol stream..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 bg-white border border-zinc-200 rounded-lg text-xs font-bold text-zinc-900 w-64 outline-none focus:border-zinc-900 transition-all shadow-sm"
              />
           </div>
           <button className="p-2 border border-zinc-200 bg-white rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-50 transition-all shadow-sm">
              <Filter className="w-4 h-4" />
           </button>
        </div>
      </div>

      <div className="bg-white border border-zinc-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
         {/* Table Header */}
         <div className="flex items-center gap-6 p-4 bg-zinc-50/50 border-b border-zinc-100 text-[10px] font-black text-zinc-400 uppercase tracking-widest">
            <div className="w-24 shrink-0 flex items-center gap-2"><Clock className="w-3 h-3" /> Time</div>
            <div className="w-32 shrink-0 flex items-center gap-2"><Shield className="w-3 h-3" /> Priority</div>
            <div className="flex-1 flex items-center gap-2"><Terminal className="w-3 h-3" /> Event Description</div>
            <div className="w-40 shrink-0 text-right flex items-center justify-end gap-2"><Activity className="w-3 h-3" /> Source</div>
         </div>

         {/* Table Body */}
         <div className="divide-y divide-zinc-50 max-h-[600px] overflow-y-auto">
            {loading ? (
              <div className="p-12 text-center text-zinc-300 font-bold uppercase tracking-widest animate-pulse">Syncing Secure Ledger...</div>
            ) : filteredLogs.length === 0 ? (
              <div className="p-12 text-center text-zinc-300 font-bold uppercase tracking-widest">No events captured in this sector.</div>
            ) : (
              filteredLogs.map((log, i) => <LogRow key={i} log={log} />)
            )}
         </div>

         {/* Footer */}
         <div className="p-4 bg-zinc-50/50 border-t border-zinc-100 flex items-center justify-between">
            <div className="flex items-center gap-4 text-[9px] font-bold text-zinc-400 uppercase tracking-widest">
               <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div> System Online</span>
               <span>{filteredLogs.length} Events Logged</span>
            </div>
            <div className="flex items-center gap-2">
               <button className="px-3 py-1 text-[10px] font-bold text-zinc-400 hover:text-zinc-900 transition-colors uppercase">Reload</button>
               <button className="px-3 py-1 text-[10px] font-bold text-zinc-400 hover:text-zinc-900 transition-colors uppercase">Export CSV</button>
            </div>
         </div>
      </div>

    </div>
  )
}

export default LogsPage
