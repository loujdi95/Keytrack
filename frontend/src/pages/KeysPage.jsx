import React, { useState, useEffect } from 'react'
import { Plus, Search, Filter, Key as KeyIcon, Calendar, Building, Download, Trash2, Edit3, Repeat, Eye, HardDrive, Shield, MoreHorizontal } from 'lucide-react'
import { clsx } from 'clsx'
import axios from 'axios'
import { Link } from 'react-router-dom'
import KeyUploadModal from '../components/KeyUploadModal'

const StatusBadge = ({ status }) => {
  const styles = {
    active: "bg-zinc-900 text-white border-zinc-900 px-3 py-1 text-[10px] font-bold rounded-full",
    archived: "bg-zinc-100 text-zinc-500 border-zinc-200 px-3 py-1 text-[10px] font-bold rounded-full",
    expired: "bg-red-50 text-red-600 border-red-200 px-3 py-1 text-[10px] font-bold rounded-full"
  }
  return (
    <span className={clsx("border", styles[status] || styles.archived)}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  )
}

const KeysPage = () => {
  const [keys, setKeys] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    fetchKeys()
  }, [search, statusFilter])

  const fetchKeys = async () => {
    try {
      const response = await axios.get('/api/keys', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        params: { search, status: statusFilter }
      })
      setKeys(response.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const deleteKey = async (id) => {
    if (!window.confirm("CRITICAL: Permanent termination of this instance? Protocol logs will be maintained.")) return
    try {
      await axios.delete(`/api/keys/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      })
      fetchKeys()
    } catch (err) {
      alert("Termination protocol failed.")
    }
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-700 p-8 md:p-12 bg-[#fafafa] min-h-[calc(100vh-64px)] font-sans antialiased text-zinc-900">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Inventory</h1>
          <p className="text-zinc-500 text-sm font-medium">Central management and lifecycle repository for security instances.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="px-6 py-2.5 bg-zinc-900 text-white font-bold text-sm rounded-lg hover:bg-black transition-all shadow-sm active:scale-[0.98]"
        >
          Register New Instance
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-4 bg-white border border-zinc-200 p-4 rounded-xl shadow-sm">
        <div className="flex-1 relative group min-w-[300px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-zinc-900 transition-colors" />
          <input 
            type="text" 
            placeholder="Search by ID, client or cluster..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm font-medium text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white outline-none transition-all"
          />
        </div>
        <div className="flex gap-2">
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 bg-white border border-zinc-200 rounded-lg text-xs font-bold text-zinc-600 focus:text-zinc-900 outline-none cursor-pointer hover:bg-zinc-50 transition-all"
          >
            <option value="">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="archived">Archived</option>
            <option value="expired">Expired</option>
          </select>
          <button className="px-4 py-2 bg-zinc-100 border border-zinc-200 text-zinc-600 rounded-lg hover:bg-zinc-200 transition-all shadow-sm flex items-center gap-2">
            <Filter className="w-4 h-4" />
            <span className="text-xs font-bold">Filters</span>
          </button>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white border border-zinc-200 rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-zinc-100 bg-zinc-50/50">
              <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-widest">Resource Label</th>
              <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-widest hidden lg:table-cell">Client / Entity</th>
              <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-widest text-center">Cipher</th>
              <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-widest">Expiration</th>
              <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-widest text-center">Status</th>
              <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-widest text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-50">
            {loading ? (
              [1, 2, 3, 4, 5].map(i => (
                <tr key={i} className="animate-pulse">
                  <td colSpan="6" className="px-6 py-8"></td>
                </tr>
              ))
            ) : keys.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-6 py-24 text-center text-zinc-300 font-bold uppercase text-xs tracking-widest italic">Zero database matches found</td>
              </tr>
            ) : (
              keys.map((key) => (
                <tr key={key.ID} className="hover:bg-zinc-50/50 transition-all group">
                  <td className="px-6 py-6 transition-all">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 flex items-center justify-center bg-zinc-100 rounded-lg group-hover:bg-white group-hover:shadow-sm border border-transparent group-hover:border-zinc-200 transition-all text-zinc-400">
                        <HardDrive className="w-5 h-5" />
                      </div>
                      <div>
                        <Link to={`/keys/${key.ID}`} className="text-sm font-bold text-zinc-900 hover:text-zinc-500 transition-colors block">
                          {key.label || key.name || 'UNLABELED_ROOT'}
                        </Link>
                        <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-tight pt-1">{key.name || 'id_rsa'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-6 hidden lg:table-cell">
                    <div className="flex flex-col gap-0.5">
                       <span className="text-xs font-bold text-zinc-800 tracking-tight">{key.client || 'Internal Architecture'}</span>
                       <span className="text-[9px] font-bold text-zinc-300 uppercase tracking-widest">{key.entity || 'Unassigned'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-6 text-center">
                    <code className="text-xs font-mono font-bold text-zinc-400 group-hover:text-zinc-900 transition-colors uppercase">
                      {key.algorithm || 'RSA-4096'}
                    </code>
                  </td>
                  <td className="px-6 py-6">
                    <div className="flex items-center gap-2 text-xs text-zinc-500 font-bold tracking-tight">
                      <Calendar className="w-4 h-4 text-zinc-200" />
                      {new Date(key.expiry_date).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-6 text-center">
                    <StatusBadge status={key.status} />
                  </td>
                  <td className="px-6 py-6 text-right">
                    <div className="flex items-center justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Link to={`/keys/${key.ID}`} className="p-2 border border-zinc-200 text-zinc-400 hover:bg-zinc-900 hover:text-white rounded-lg transition-all">
                        <Eye className="w-4 h-4" />
                      </Link>
                      <button 
                        onClick={() => deleteKey(key.ID)}
                        className="p-2 border border-zinc-200 text-zinc-400 hover:bg-red-600 hover:text-white rounded-lg transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <KeyUploadModal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
          onSuccess={() => {
            setIsModalOpen(false)
            fetchKeys()
          }}
        />
      )}
    </div>
  )
}

export default KeysPage
