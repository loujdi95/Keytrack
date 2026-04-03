import React, { useState, useEffect } from 'react'
import { Plus, Trash2, Users, Network, Shield, Loader2, Building, FolderOpen } from 'lucide-react'
import axios from 'axios'
import { clsx } from 'clsx'

const TABS = [
  { key: 'teams',     label: 'Teams',     icon: Users,       api: '/api/teams' },
  { key: 'locations', label: 'Locations', icon: Network,     api: '/api/locations' },
  { key: 'clients',   label: 'Clients',   icon: Building,    api: '/api/clients' },
  { key: 'projects',  label: 'Projects',  icon: FolderOpen,  api: '/api/projects' },
]

const EntitiesPage = () => {
  const [data, setData] = useState({ teams: [], locations: [], clients: [], projects: [] })
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('teams')
  const [newItemName, setNewItemName] = useState('')
  const [adding, setAdding] = useState(false)

  const token = localStorage.getItem('token')
  const headers = { Authorization: `Bearer ${token}` }
  const currentTab = TABS.find(t => t.key === activeTab)

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const results = await Promise.all(TABS.map(t => axios.get(t.api, { headers })))
      setData({
        teams:     results[0].data || [],
        locations: results[1].data || [],
        clients:   results[2].data || [],
        projects:  results[3].data || [],
      })
    } catch (err) {
      console.error("Failed to fetch entities", err)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!newItemName.trim()) return
    setAdding(true)
    try {
      await axios.post(currentTab.api, { name: newItemName }, { headers })
      setNewItemName('')
      fetchData()
    } catch (err) {
      alert(err.response?.data?.error || "Creation failed.")
    } finally {
      setAdding(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this entity?")) return
    try {
      await axios.delete(`${currentTab.api}/${id}`, { headers })
      fetchData()
    } catch {
      alert("Deletion failed.")
    }
  }

  const currentList = data[activeTab] || []
  const Icon = currentTab.icon

  return (
    <div className="space-y-8 max-w-5xl mx-auto py-8">

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Entity Governance</h1>
        <p className="text-zinc-500 text-sm mt-1">Manage organizational units for structured resource allocation.</p>
      </div>

      {/* Tabs + Create Form */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-2 rounded-2xl border border-zinc-200 shadow-sm">
        <div className="flex gap-1 p-1 bg-zinc-100 rounded-xl flex-wrap">
          {TABS.map(tab => {
            const TabIcon = tab.icon
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={clsx(
                  "flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-xs uppercase tracking-widest transition-all",
                  activeTab === tab.key ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-400 hover:text-zinc-600"
                )}
              >
                <TabIcon className="w-3.5 h-3.5" /> {tab.label}
              </button>
            )
          })}
        </div>

        <form onSubmit={handleCreate} className="flex gap-2 flex-1 max-w-sm px-1">
          <div className="relative flex-1">
            <Plus className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              placeholder={`New ${currentTab.label.slice(0, -1).toLowerCase()}...`}
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              className="w-full pl-8 pr-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-sm font-bold placeholder:text-zinc-400 outline-none focus:border-zinc-900 transition-all"
            />
          </div>
          <button
            disabled={adding || !newItemName.trim()}
            type="submit"
            className="px-4 py-2 bg-zinc-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-black transition-all disabled:opacity-40"
          >
            {adding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Add'}
          </button>
        </form>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="h-48 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-zinc-300" />
        </div>
      ) : currentList.length === 0 ? (
        <div className="py-16 text-center border-2 border-dashed border-zinc-100 rounded-3xl">
          <Shield className="w-10 h-10 text-zinc-100 mx-auto mb-3" />
          <p className="text-zinc-400 font-bold uppercase tracking-widest text-xs">Registry Empty</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {currentList.map((item) => (
            <div
              key={item.ID || item.id}
              className="group p-4 bg-white border border-zinc-200 rounded-xl shadow-sm hover:shadow-md hover:border-zinc-300 transition-all flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-zinc-50 flex items-center justify-center text-zinc-400 group-hover:bg-zinc-900 group-hover:text-white transition-all">
                  <Icon className="w-4 h-4" />
                </div>
                <p className="text-sm font-bold text-zinc-900">{item.name || item.Name}</p>
              </div>
              <button
                onClick={() => handleDelete(item.ID || item.id)}
                className="p-1.5 text-zinc-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Info */}
      <div className="p-6 bg-zinc-900 rounded-2xl text-white">
        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-2">Compliance Protocol</p>
        <p className="text-sm text-zinc-300 leading-relaxed">
          These entities define the <span className="text-white font-bold">cryptographic scope</span> of your certificates.
          Assigning keys to registered teams, locations, clients and projects ensures full auditability.
        </p>
      </div>

    </div>
  )
}

export default EntitiesPage
