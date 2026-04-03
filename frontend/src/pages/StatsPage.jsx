import React, { useState, useEffect } from 'react'
import { Bar, Line, Doughnut } from 'react-chartjs-2'
import { TrendingUp, PieChart, Activity, ShieldPlus, Calendar, ShieldCheck, Zap } from 'lucide-react'
import axios from 'axios'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

const StatsPage = () => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAdvancedStats()
  }, [])

  const fetchAdvancedStats = async () => {
    try {
      const response = await axios.get('/api/stats/advanced', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      })
      setData(response.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading || !data) {
    return <div className="h-96 flex items-center justify-center font-semibold text-zinc-400 text-sm animate-pulse">Synchronizing Analytics...</div>
  }

  const timelineData = {
    labels: data.timeline.map(t => t.month),
    datasets: [{
      fill: true,
      label: 'Expirations',
      data: data.timeline.map(t => t.count),
      borderColor: '#18181b', // Zinc 900
      backgroundColor: 'rgba(24, 24, 27, 0.03)',
      borderWidth: 2,
      pointBackgroundColor: '#ffffff',
      pointBorderColor: '#18181b',
      tension: 0.3,
    }]
  }

  const algoData = {
    labels: data.algorithms.map(a => a.label),
    datasets: [{
      data: data.algorithms.map(a => a.count),
      backgroundColor: ['#18181b', '#52525b', '#a1a1aa', '#e4e4e7'],
      borderWidth: 0,
    }]
  }

  return (
    <div className="space-y-12 animate-in fade-in duration-700 pb-20 p-8 md:p-12 bg-[#fafafa] min-h-[calc(100vh-64px)] font-sans antialiased text-zinc-900">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Analytics</h1>
          <p className="text-zinc-500 text-sm font-medium">Deep cryptographic health and lifecycle distribution metrics.</p>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
         <div className="bg-white border border-zinc-200 p-8 rounded-xl shadow-sm space-y-4">
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Compliance Rate</p>
            <h2 className="text-3xl font-bold text-zinc-900">98.4%</h2>
         </div>
         <div className="bg-white border border-zinc-200 p-8 rounded-xl shadow-sm space-y-4">
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Renewal Average</p>
            <h2 className="text-3xl font-bold text-zinc-900">4.2d</h2>
         </div>
         <div className="bg-white border border-zinc-200 p-8 rounded-xl shadow-sm space-y-4">
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Global Trust Index</p>
            <h2 className="text-3xl font-bold text-zinc-900">AAA</h2>
         </div>
         <div className="bg-zinc-900 border border-zinc-900 p-8 rounded-xl shadow-md space-y-4 text-white">
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Auto-Rotate</p>
            <h2 className="text-3xl font-bold text-white">ENABLED</h2>
         </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Timeline Chart */}
        <div className="lg:col-span-2 p-8 bg-white border border-zinc-200 rounded-xl shadow-sm">
           <div className="flex items-center justify-between mb-12">
              <div className="space-y-1">
                 <h4 className="font-bold text-zinc-900 text-md tracking-tight">Expiration Horizon</h4>
                 <p className="text-xs text-zinc-400 font-medium">Projected security events (12 Months)</p>
              </div>
              <Calendar className="w-5 h-5 text-zinc-300" />
           </div>
           <div className="h-[380px]">
              <Line data={timelineData} options={{ 
                maintainAspectRatio: false, 
                plugins: { legend: { display: false } },
                scales: { 
                  y: { border: { display: false }, grid: { color: 'rgba(0,0,0,0.02)' }, ticks: { color: '#a1a1aa', font: { weight: 'bold', size: 10 } } },
                  x: { border: { display: false }, grid: { display: false }, ticks: { color: '#71717a', font: { weight: 'bold', size: 10 } } }
                }
              }} />
           </div>
        </div>

        {/* Algorithm Doughnut */}
        <div className="p-10 flex flex-col items-center justify-center bg-white border border-zinc-200 rounded-xl shadow-sm">
           <div className="w-full flex items-center justify-between mb-12">
              <h4 className="font-bold text-zinc-900 text-md tracking-tight">Cipher Distribution</h4>
              <ShieldCheck className="w-5 h-5 text-zinc-300" />
           </div>
           <div className="w-full max-w-[260px] relative">
              <Doughnut data={algoData} options={{ cutout: '82%', plugins: { legend: { display: false } } }} />
              <div className="absolute inset-0 flex flex-col items-center justify-center space-y-1">
                  <span className="text-4xl font-bold text-zinc-900 tracking-tight">{data.algorithms.length}</span>
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Active Algos</span>
              </div>
           </div>
           <div className="mt-12 w-full space-y-4">
              {data.algorithms.map((a, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-zinc-50 group cursor-default">
                   <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: algoData.datasets[0].backgroundColor[i] }}></div>
                      <span className="text-[11px] font-bold uppercase text-zinc-500 group-hover:text-zinc-900 transition-colors">{a.label || 'Unknown'}</span>
                   </div>
                   <span className="text-xs font-bold text-zinc-900">{a.count}</span>
                </div>
              ))}
           </div>
        </div>

      </div>

      {/* Footer Info */}
      <div className="text-center pt-10">
         <p className="text-[10px] text-zinc-300 font-bold uppercase tracking-[0.5em]">
            Security Audit Ledger // Runtime v4 // {new Date().getFullYear()}
         </p>
      </div>

    </div>
  )
}

export default StatsPage
