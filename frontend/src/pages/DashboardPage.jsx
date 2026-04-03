import React, { useState, useEffect } from 'react'
import { Key, AlertTriangle, CheckCircle, Shield, Users, Download, Plus, Zap, TrendingUp, Activity } from 'lucide-react'
import { Bar } from 'react-chartjs-2'
import axios from 'axios'
import KeyUploadModal from '../components/KeyUploadModal'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

const StatCard = ({ icon: Icon, label, value, status }) => (
  <div className="bg-white border border-zinc-200 p-6 rounded-xl hover:border-zinc-300 transition-all group flex flex-col gap-4 shadow-sm">
    <div className="flex items-center justify-between">
      <div className={`p-2 rounded-lg ${status === 'warning' ? 'bg-red-50 text-red-600' : 'bg-zinc-50 text-zinc-600'}`}>
         <Icon className="w-5 h-5" />
      </div>
      <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">{label}</p>
    </div>
    <div className="flex items-baseline gap-2">
      <h3 className="text-3xl font-bold text-zinc-900 tracking-tight">{value}</h3>
      <span className="text-zinc-400 font-medium text-xs">Total</span>
    </div>
  </div>
)

const DashboardPage = () => {
  const [stats, setStats] = useState({ active: 0, archived: 0, expiring_soon: 0 })
  const [teamStats, setTeamStats] = useState([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/dashboard/stats', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      })
      setStats(response.data.stats)
      setTeamStats(response.data.team_distribution || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const downloadReport = async () => {
    try {
      const response = await axios.get('/api/reports/pdf', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        responseType: 'blob'
      })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', 'audit_report.pdf')
      document.body.appendChild(link)
      link.click()
    } catch (err) {
      console.error("Failed to download report", err)
    }
  }

  const chartData = {
    labels: teamStats.map(t => t.team),
    datasets: [{
      label: 'Inventory',
      data: teamStats.map(t => t.count),
      backgroundColor: '#18181b', // Zinc 900
      hoverBackgroundColor: '#000000',
      borderRadius: 4,
      barThickness: 32,
    }]
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-700 p-8 md:p-12 font-sans antialiased bg-[#fafafa] min-h-[calc(100vh-64px)]">
      
      {/* Header Context */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-zinc-900 tracking-tight">Overview</h1>
          <p className="text-zinc-500 text-sm font-medium">Monitoring and security infrastructure for cryptographic instances.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={downloadReport}
            className="px-4 py-2 border border-zinc-200 text-zinc-600 bg-white font-bold text-sm rounded-lg hover:bg-zinc-50 transition-all flex items-center gap-2 shadow-sm"
          >
            <Download className="w-4 h-4" />
            Audit Report
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="px-5 py-2 bg-zinc-900 text-white font-bold text-sm rounded-lg hover:bg-black transition-all shadow-sm flex items-center gap-2 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            New Instance
          </button>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard icon={Shield} label="Active Protection" value={stats.active} />
        <StatCard icon={AlertTriangle} label="Critical Alerts" value={stats.expiring_soon} status={stats.expiring_soon > 0 ? 'warning' : 'ok'} />
        <StatCard icon={CheckCircle} label="Archived Vaults" value={stats.archived} />
      </div>

      {/* Visualization Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 p-8 bg-white border border-zinc-200 rounded-xl shadow-sm flex flex-col transition-all">
          <div className="flex items-center justify-between mb-12">
            <div className="space-y-1">
               <h4 className="font-bold text-zinc-900 text-md tracking-tight">Inventory Distribution</h4>
               <p className="text-xs text-zinc-400 font-medium">Cluster & Hardware allocation matrix</p>
            </div>
            <Users className="w-5 h-5 text-zinc-300" />
          </div>
          <div className="flex-1 min-h-[300px]">
            {teamStats.length > 0 ? (
              <Bar data={chartData} options={{ 
                maintainAspectRatio: false, 
                plugins: { legend: { display: false } }, 
                scales: { 
                    y: { border: { display: false }, grid: { color: 'rgba(0,0,0,0.02)' }, ticks: { color: '#a1a1aa', font: { weight: 'bold', size: 10 } } }, 
                    x: { border: { display: false }, grid: { display: false }, ticks: { color: '#71717a', font: { weight: 'bold', size: 10 } } } 
                } 
              }} />
            ) : (
                <div className="h-full flex items-center justify-center italic text-zinc-300 text-sm font-semibold">Loading Dataset...</div>
            )}
          </div>
        </div>

        <div className="lg:col-span-2 p-8 bg-white border border-zinc-200 rounded-xl shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-8 pb-6 border-b border-zinc-100">
            <div className="space-y-1">
               <h4 className="font-bold text-zinc-900 text-md tracking-tight">Real-time Stream</h4>
               <p className="text-xs text-zinc-400 font-medium">Valid security protocols and system events</p>
            </div>
            <Activity className="w-5 h-5 text-zinc-900 animate-pulse" />
          </div>
          <div className="space-y-6 flex-1 overflow-y-auto pr-2">
            {[1, 2, 3, 4, 5].map((_, i) => (
              <div key={i} className="flex items-center gap-4 group cursor-default">
                <div className="w-2 h-2 bg-zinc-200 rounded-full group-hover:bg-zinc-900 transition-colors shrink-0"></div>
                <div className="flex-1 space-y-1 min-w-0">
                  <p className="text-xs font-bold text-zinc-900 truncate">System Log // KEY-ID-0{i}844</p>
                  <p className="text-[11px] text-zinc-400 font-medium truncate">Cluster: Root-Zone-West // Success</p>
                </div>
                <p className="text-[10px] text-zinc-400 font-bold shrink-0">{i+1}m ago</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {isModalOpen && (
        <KeyUploadModal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
          onSuccess={() => {
            setIsModalOpen(false)
            fetchStats()
          }}
        />
      )}
    </div>
  )
}

export default DashboardPage
