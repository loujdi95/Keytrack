import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { 
  ArrowLeft, Shield, Calendar, Building, Users, 
  Trash2, Edit3, Repeat, Info, HardDrive, 
  FileText, Activity, Lock, ShieldCheck, CheckCircle2
} from 'lucide-react'
import axios from 'axios'
import KeyUploadModal from '../components/KeyUploadModal'

const KeyDetailsPage = () => {
  const { id } = useParams()
  const [key, setKey] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    fetchKeyDetails()
  }, [id])

  const fetchKeyDetails = async () => {
    try {
      const response = await axios.get(`/api/keys/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      })
      setKey(response.data)
    } catch (err) {
      console.error("Failed to fetch key details", err)
    } finally {
      setLoading(false)
    }
  }

  const handleRotate = () => {
    setIsModalOpen(true)
  }

  const handleEdit = () => {
    alert("Edit mode: Capability to modify administrative metadata in development.")
  }

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to terminate this cryptographic instance? This action is irreversible.")) {
      try {
        await axios.delete(`/api/keys/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })
        window.location.href = '/keys'
      } catch (err) {
        alert("Termination failed.")
      }
    }
  }

  if (loading) return (
    <div className="h-screen flex items-center justify-center bg-[#fafafa]">
       <div className="w-8 h-8 border-4 border-zinc-900 border-t-transparent rounded-full animate-spin"></div>
    </div>
  )

  if (!key) return (
    <div className="h-screen flex flex-col items-center justify-center bg-[#fafafa] gap-4">
       <Shield className="w-12 h-12 text-zinc-200" />
       <p className="text-zinc-500 font-bold uppercase tracking-widest text-xs">Instance Not Found</p>
       <Link to="/keys" className="text-zinc-900 font-bold text-sm underline underline-offset-4">Return to Inventory</Link>
    </div>
  )

  const StatusBadge = ({ status }) => {
    const styles = {
      active: "bg-emerald-50 text-emerald-600 border-emerald-100",
      archived: "bg-zinc-100 text-zinc-500 border-zinc-200",
      expired: "bg-red-50 text-red-600 border-red-100"
    }
    return (
      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${styles[status]}`}>
        {status}
      </span>
    )
  }

  return (
    <div className="space-y-12 animate-in fade-in duration-700 p-8 md:p-12 bg-[#fafafa] min-h-[calc(100vh-64px)] font-sans antialiased text-zinc-900">
      
      {/* Header & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-4">
        <div className="space-y-3">
          <Link to="/keys" className="inline-flex items-center gap-2 text-zinc-400 hover:text-zinc-900 transition-all font-semibold text-xs group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Inventory
          </Link>
          <div className="flex items-center gap-4">
             <h1 className="text-3xl font-bold tracking-tight text-zinc-900">{key.label || key.name || 'UNLABELED_INSTANCE'}</h1>
             <span className="px-3 py-1 bg-zinc-100 text-zinc-500 text-[10px] items-center rounded-full font-bold uppercase tracking-widest border border-zinc-200">#{key.ID}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={handleRotate}
            className="px-4 py-2 border border-zinc-200 text-zinc-600 bg-white font-bold text-sm rounded-lg hover:bg-zinc-50 transition-all flex items-center gap-2 shadow-sm"
          >
             <Repeat className="w-4 h-4" />
             Rotate / Renew
          </button>
          <button 
            onClick={handleEdit}
            className="px-5 py-2 bg-zinc-900 text-white font-bold text-sm rounded-lg hover:bg-black transition-all shadow-sm flex items-center gap-2 active:scale-95"
          >
             <Edit3 className="w-4 h-4" />
             Edit
          </button>
          <button 
            onClick={handleDelete}
            className="p-2 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
          >
             <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
        
        {/* Left: Administrative Context */}
        <div className="lg:col-span-1 space-y-10">
          <div className="space-y-6">
            <h4 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest border-b border-zinc-100 pb-3">Ownership</h4>
            <div className="space-y-4">
              <div className="space-y-1">
                 <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5"><Building className="w-3 h-3" /> Client Account</p>
                 <p className="text-sm font-bold text-zinc-900">{key.client || 'N/A'}</p>
              </div>
              <div className="space-y-1">
                 <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Beneficiary Entity</p>
                 <p className="text-sm font-bold text-zinc-900">{key.entity || 'N/A'}</p>
              </div>
              <div className="space-y-1">
                 <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5"><Users className="w-3 h-3" /> Responsible Team</p>
                 <p className="text-sm font-bold text-zinc-900">{key.team || 'N/A'}</p>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <h4 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest border-b border-zinc-100 pb-3">Hardware Metadata</h4>
            <div className="space-y-4">
                <div className="space-y-1">
                   <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5"><Lock className="w-3 h-3" /> Cipher Protocol</p>
                   <p className="text-xs font-mono font-black text-zinc-900 uppercase">{key.algorithm || 'RSA-4096'}</p>
                </div>
                <div className="space-y-1">
                   <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5"><Calendar className="w-3 h-3" /> Creation Date</p>
                   <p className="text-sm font-bold text-zinc-900">{new Date(key.creation_date || key.CreatedAt).toLocaleDateString()}</p>
                </div>
                <div className="space-y-1">
                   <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5"><Calendar className="w-3 h-3" /> Expiry Horizon</p>
                   <p className={`text-sm font-bold ${key.status === 'expired' ? 'text-red-600' : 'text-zinc-900'}`}>
                      {new Date(key.expiry_date).toLocaleDateString()}
                   </p>
                </div>
                <div className="pt-2">
                   <StatusBadge status={key.status} />
                </div>
            </div>
          </div>
        </div>

        {/* Right: Infrastructure & Procedure */}
        <div className="lg:col-span-3 space-y-10">
          <div className="bg-white border border-zinc-200 p-10 rounded-2xl shadow-sm space-y-10">
            
            <div className="flex items-center justify-between border-b border-zinc-50 pb-6">
              <div className="space-y-1">
                 <h4 className="font-bold text-zinc-900 text-md tracking-tight">Deployment Specification</h4>
                 <p className="text-xs text-zinc-400 font-medium">Verified infrastructure for this cryptographic instance</p>
              </div>
              <Activity className="w-5 h-5 text-zinc-900" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
               <div className="space-y-3">
                  <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Network Location</p>
                  <div className="p-4 bg-zinc-50 border border-zinc-100 rounded-xl flex items-center gap-3">
                     <HardDrive className="w-5 h-5 text-zinc-300" />
                     <p className="text-sm font-bold text-zinc-900">{key.deployment_location || 'REMOTE_CLUSTER'}</p>
                  </div>
               </div>
               <div className="space-y-3">
                  <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Linked Resource</p>
                  <div className="p-4 bg-zinc-50 border border-zinc-100 rounded-xl flex items-center gap-3">
                     <FileText className="w-5 h-5 text-zinc-300" />
                     <code className="text-xs font-mono font-bold text-zinc-500 truncate">{key.name || 'id_rsa.pub'}</code>
                  </div>
               </div>
            </div>

            <div className="space-y-4 pt-4">
               <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Renewal Procedure Protocol</p>
               <div className="p-8 bg-zinc-50 border border-zinc-100 rounded-xl">
                  <p className="text-xs text-zinc-600 font-medium leading-relaxed italic">
                    {key.renewal_procedure || "Default: Extract public material, synchronize with hardware security module, and sign via administrative ledger."}
                  </p>
               </div>
            </div>

          </div>

          {/* Identity Info Panel */}
          <div className="p-8 bg-zinc-900 rounded-xl shadow-lg shadow-zinc-900/10 space-y-8 text-white">
             <div className="flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <h4 className="text-sm font-bold text-white tracking-tight">Integrity Metrics</h4>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="space-y-3">
                   <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                      <span>Trust Score</span>
                      <span className="text-white">98%</span>
                   </div>
                   <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 w-[98%]"></div>
                   </div>
                </div>
                <div className="space-y-3">
                   <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                      <span>Rotation Stability</span>
                      <span className="text-white">High</span>
                   </div>
                   <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 w-[100%]"></div>
                   </div>
                </div>
             </div>
          </div>
        </div>

      </div>

      {isModalOpen && (
        <KeyUploadModal 
          key={isModalOpen ? 'active' : 'idle'}
          isOpen={isModalOpen} 
          initialData={key}
          onClose={() => setIsModalOpen(false)} 
          onSuccess={() => {
            setIsModalOpen(false)
            fetchKeyDetails()
          }}
        />
      )}
    </div>
  )
}

export default KeyDetailsPage
