import React, { useState, useEffect } from 'react'
import { Bell, ShieldAlert, Trash2, Calendar, Key, AlertTriangle, CheckCircle } from 'lucide-react'
import axios from 'axios'
import { clsx } from 'clsx'

const AlertCard = ({ alert, onDelete }) => {
  const getTypeStyles = (type) => {
    switch (type) {
      case 'J-30': return 'bg-zinc-100 text-zinc-600 border-zinc-200'
      case 'J-7':  return 'bg-amber-50 text-amber-700 border-amber-100'
      case 'J-1':  return 'bg-red-50 text-red-700 border-red-100'
      default:     return 'bg-zinc-50 text-zinc-500 border-zinc-100'
    }
  }

  return (
    <div className="bg-white border border-zinc-200 p-6 rounded-xl shadow-sm hover:border-zinc-300 transition-all group flex flex-col md:flex-row md:items-center justify-between gap-6">
      <div className="flex items-start gap-4">
        <div className={clsx("p-3 rounded-lg border", getTypeStyles(alert.type))}>
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-3">
             <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-tight">Security Advisory: {alert.type}</h3>
             <span className={clsx("px-2 py-0.5 text-[10px] font-black rounded uppercase tracking-widest border", getTypeStyles(alert.type))}>
                {alert.type} Threshold
             </span>
          </div>
          <p className="text-xs text-zinc-500 font-medium">
             The instance <span className="font-bold text-zinc-900">"{alert.key?.name}"</span> is approaching its cryptographic expiration limit. 
             Immediate renewal procedure is recommended to maintain infrastructure integrity.
          </p>
          <div className="flex items-center gap-4 pt-2">
             <div className="flex items-center gap-1.5 text-[10px] font-bold text-zinc-400 border-r border-zinc-100 pr-4">
                <Calendar className="w-3 h-3" />
                {new Date(alert.notify_at).toLocaleString()}
             </div>
             <div className="flex items-center gap-1.5 text-[10px] font-bold text-zinc-400">
                <Key className="w-3 h-3" />
                ID: {alert.key_id}
             </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 self-end md:self-center">
        <button 
          onClick={() => onDelete(alert.ID)}
          className="p-2.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
          title="Dismiss Alert"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

const AlertsPage = () => {
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAlerts()
  }, [])

  const fetchAlerts = async () => {
    try {
      const response = await axios.get('/api/alerts', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      })
      setAlerts(response.data)
    } catch (err) {
      console.error("Failed to fetch alerts", err)
    } finally {
      setLoading(false)
    }
  }

  const deleteAlert = async (id) => {
    try {
      await axios.delete(`/api/alerts/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      })
      setAlerts(alerts.filter(a => a.ID !== id))
    } catch (err) {
      console.error("Failed to delete alert", err)
    }
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-700 p-8 md:p-12 bg-[#fafafa] min-h-[calc(100vh-64px)] font-sans antialiased">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Compliance & Alerts</h1>
          <p className="text-zinc-500 text-sm font-medium">Automatic lifecycle monitoring and security expiration notifications.</p>
        </div>
        <div className="flex items-center gap-3">
           <div className="px-4 py-2 bg-white border border-zinc-200 rounded-lg shadow-sm flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-zinc-400" />
              <span className="text-xs font-bold text-zinc-600 uppercase tracking-widest">{alerts.length} Active Notifications</span>
           </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="space-y-4">
        {loading ? (
          <div className="h-96 flex flex-col items-center justify-center gap-4 text-zinc-400 font-semibold animate-pulse">
             <Bell className="w-12 h-12 mb-2" />
             <p className="text-sm">Synchronizing Alert Ledger...</p>
          </div>
        ) : alerts.length === 0 ? (
          <div className="h-96 bg-white border border-dashed border-zinc-200 rounded-2xl flex flex-col items-center justify-center gap-6 text-zinc-300">
             <div className="p-5 bg-zinc-50 rounded-full border border-zinc-100">
                <CheckCircle className="w-10 h-10" />
             </div>
             <div className="text-center space-y-1">
                <p className="text-sm font-bold text-zinc-900 uppercase tracking-widest">System Clear</p>
                <p className="text-xs font-medium">No pending security alerts or expiration thresholds reached.</p>
             </div>
          </div>
        ) : (
          alerts.map(alert => (
            <AlertCard key={alert.ID} alert={alert} onDelete={deleteAlert} />
          ))
        )}
      </div>

      {/* Protocol Legend */}
      <div className="pt-10 border-t border-zinc-200">
         <div className="flex flex-wrap gap-8 items-center justify-center opacity-50">
            <div className="flex items-center gap-2">
               <div className="w-2 h-2 bg-zinc-400 rounded-full"></div>
               <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">J-30 Caution</span>
            </div>
            <div className="flex items-center gap-2">
               <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
               <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">J-7 Warning</span>
            </div>
            <div className="flex items-center gap-2">
               <div className="w-2 h-2 bg-red-600 rounded-full"></div>
               <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">J-1 Critical</span>
            </div>
         </div>
      </div>

    </div>
  )
}

export default AlertsPage
