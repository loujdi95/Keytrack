import React, { useState, useEffect } from 'react'
import { X, Upload, Shield, AlertCircle, FileText, ChevronRight, Save, Network, Users, BookOpen, Building, Calendar, FolderOpen, PenLine } from 'lucide-react'
import axios from 'axios'
import SearchableSelect from './SearchableSelect'

const KeyUploadModal = ({ isOpen, onClose, onSuccess, initialData }) => {
  const [step, setStep] = useState(initialData ? 2 : 1)
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [dragActive, setDragActive] = useState(false)

  const [teams, setTeams] = useState([])
  const [locations, setLocations] = useState([])
  const [clients, setClients] = useState([])
  const [projects, setProjects] = useState([])

  const defaultExpiry = new Date(Date.now() + 365*24*60*60*1000).toISOString().split('T')[0]
  const defaultToday = new Date().toISOString().split('T')[0]

  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    label: initialData?.label || '',
    client: initialData?.client || '',
    entity: initialData?.entity || '',
    team: initialData?.team || '',
    deployment_location: initialData?.deployment_location || '',
    renewal_procedure: initialData?.renewal_procedure || '',
    algorithm: initialData?.algorithm || '',
    expiry_date: initialData?.expiry_date ? new Date(initialData.expiry_date).toISOString().split('T')[0] : defaultExpiry,
    creation_date: defaultToday,
    previous_key_id: initialData?.ID || null,
  })

  const set = (field) => (v) => setFormData(prev => ({ ...prev, [field]: typeof v === 'string' ? v : v.target.value }))

  useEffect(() => {
    if (isOpen) fetchEntities()
  }, [isOpen])

  const fetchEntities = async () => {
    const token = localStorage.getItem('token')
    try {
      const [tRes, lRes, cRes, pRes] = await Promise.all([
        axios.get('/api/teams', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/locations', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/clients', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/projects', { headers: { Authorization: `Bearer ${token}` } }),
      ])
      setTeams(tRes.data || [])
      setLocations(lRes.data || [])
      setClients(cRes.data || [])
      setProjects(pRes.data || [])
    } catch (err) {
      console.error("Failed to load entities", err)
    }
  }

  const reset = () => {
    setStep(1); setFile(null); setError(null)
    setFormData({ name: '', label: '', client: '', entity: '', team: '', deployment_location: '', renewal_procedure: '', algorithm: '', expiry_date: defaultExpiry, creation_date: defaultToday, previous_key_id: null })
  }

  const handleDrag = (e) => {
    e.preventDefault(); e.stopPropagation()
    setDragActive(e.type === 'dragenter' || e.type === 'dragover')
  }
  const handleDrop = (e) => {
    e.preventDefault(); e.stopPropagation(); setDragActive(false)
    if (e.dataTransfer.files?.[0]) setFile(e.dataTransfer.files[0])
  }
  const handleFileChange = (e) => { if (e.target.files?.[0]) setFile(e.target.files[0]) }

  const handleExtract = async () => {
    if (!file) return
    setLoading(true); setError(null)
    const form = new FormData()
    form.append('file', file)
    try {
      const { data } = await axios.post('/api/keys/extract', form, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      })
      setStep(2); setLoading(false)
      // Ghost typing effect
      setTimeout(() => setFormData(prev => ({ ...prev, name: file.name, algorithm: data.algorithm || 'RSA-2048' })), 300)
      setTimeout(() => {
        const safeExpiry = data.expiry_date && !data.expiry_date.startsWith('0001')
          ? new Date(data.expiry_date).toISOString().split('T')[0] : defaultExpiry
        setFormData(prev => ({ ...prev, expiry_date: safeExpiry }))
      }, 600)
      setTimeout(() => {
        const safeCreation = data.creation_date && !data.creation_date.startsWith('0001')
          ? new Date(data.creation_date).toISOString().split('T')[0] : defaultToday
        setFormData(prev => ({ ...prev, creation_date: safeCreation }))
      }, 900)
    } catch (err) {
      setError(err.response?.data?.error || "Parsing error: corrupt or unsupported file.")
      setLoading(false)
    }
  }

  const handleSave = async () => {
    setLoading(true); setError(null)
    if (!formData.label || !formData.client) {
      setError("Label and Client are required."); setLoading(false); return
    }
    const toISO = (d) => d ? new Date(d + 'T00:00:00Z').toISOString() : new Date().toISOString()
    const payload = { ...formData, expiry_date: toISO(formData.expiry_date), creation_date: toISO(formData.creation_date) }
    try {
      await axios.post('/api/keys', payload, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
      onSuccess(); reset()
    } catch (err) {
      setError(err.response?.data?.error || "Registration failed.")
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/30 backdrop-blur-sm font-sans">
      <div className="bg-white max-w-xl w-full border border-zinc-200 shadow-2xl rounded-2xl flex flex-col max-h-[92vh]">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100">
          <div>
            <h3 className="text-base font-bold text-zinc-900">{step === 1 ? 'Register Instance' : 'Finalize Documentation'}</h3>
            <p className="text-[10px] text-zinc-400 font-black uppercase tracking-widest">{step === 1 ? 'Cryptographic Extraction' : 'Administrative Context'}</p>
          </div>
          <button onClick={() => { reset(); onClose(); }} className="p-1.5 text-zinc-300 hover:text-zinc-900 hover:bg-zinc-50 rounded-lg transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-5 overflow-y-auto">

          {step === 1 ? (
            <div className="space-y-4">
              {/* Compact drop zone */}
              <div
                onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}
                className={`relative border-2 border-dashed p-8 rounded-xl flex flex-col items-center justify-center gap-3 transition-all cursor-pointer ${dragActive ? 'border-zinc-900 bg-zinc-50' : 'border-zinc-200 hover:border-zinc-300'}`}
              >
                <div className={`p-3 rounded-xl transition-all ${file ? 'bg-zinc-900 text-white' : 'bg-zinc-50 text-zinc-400'}`}>
                  {file ? <FileText className="w-6 h-6" /> : <Upload className="w-6 h-6" />}
                </div>
                <div className="text-center">
                  <p className="text-sm font-bold text-zinc-900">{file ? file.name : 'Drop file or click to browse'}</p>
                  <p className="text-[10px] text-zinc-400 font-black uppercase tracking-widest mt-0.5">PEM · CRT · DER · SSH_PUB</p>
                </div>
                <input type="file" onChange={handleFileChange} className="absolute inset-0 opacity-0 cursor-pointer" />
              </div>

              {/* Manual fill option */}
              <button
                onClick={() => setStep(2)}
                className="w-full flex items-center justify-center gap-2 py-2.5 border border-zinc-200 rounded-xl text-xs font-bold text-zinc-500 hover:text-zinc-900 hover:border-zinc-400 transition-all"
              >
                <PenLine className="w-3.5 h-3.5" /> Fill manually without a file
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">

              {/* Label */}
              <div className="col-span-2 space-y-1">
                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest flex items-center gap-1.5"><Shield className="w-3 h-3" /> Label</label>
                <input type="text" placeholder="e.g. SSL Production Web-Server" value={formData.label} onChange={set('label')}
                  className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm font-bold text-zinc-900 outline-none focus:border-zinc-900 transition-all" />
              </div>

              {/* Client — Autocomplete */}
              <SearchableSelect label="Client" icon={Building} options={clients} value={formData.client} onChange={set('client')} placeholder="Select client..." />

              {/* Project (replaces Entity) — Autocomplete */}
              <SearchableSelect label="Project" icon={FolderOpen} options={projects} value={formData.entity} onChange={set('entity')} placeholder="Select project..." />

              {/* Team — Autocomplete */}
              <SearchableSelect label="Team" icon={Users} options={teams} value={formData.team} onChange={set('team')} placeholder="Select team..." />

              {/* Location — Autocomplete */}
              <SearchableSelect label="Location" icon={Network} options={locations} value={formData.deployment_location} onChange={set('deployment_location')} placeholder="Select location..." />

              {/* Expiry Date */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest flex items-center gap-1.5"><Calendar className="w-3 h-3" /> Expiry Date</label>
                <input type="date" value={formData.expiry_date} onChange={set('expiry_date')}
                  className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm font-bold text-zinc-900 outline-none focus:border-zinc-900 transition-all" />
              </div>

              {/* Algorithm (read-only if extracted, editable if manual) */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Algorithm</label>
                <input type="text" placeholder="RSA-2048, ECDSA..." value={formData.algorithm} onChange={set('algorithm')}
                  className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm font-bold font-mono text-zinc-900 outline-none focus:border-zinc-900 transition-all" />
              </div>

              {/* Renewal Procedure */}
              <div className="col-span-2 space-y-1">
                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest flex items-center gap-1.5"><BookOpen className="w-3 h-3" /> Renewal Procedure</label>
                <textarea placeholder="Step-by-step renewal instructions..." value={formData.renewal_procedure} onChange={set('renewal_procedure')} rows={2}
                  className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm text-zinc-900 outline-none focus:border-zinc-900 transition-all resize-none" />
              </div>
            </div>
          )}

          {error && (
            <div className="p-3 bg-red-50 text-red-600 rounded-xl flex items-center gap-2 border border-red-100">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <p className="text-xs font-bold">{error}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-zinc-100 bg-zinc-50/50 flex justify-end gap-2">
          <button onClick={() => { reset(); onClose(); }} className="px-4 py-2 text-zinc-400 font-bold text-sm hover:text-zinc-900 transition-colors">Cancel</button>
          {step === 1 ? (
            <button onClick={handleExtract} disabled={!file || loading}
              className={`px-6 py-2 font-bold text-sm rounded-xl flex items-center gap-2 transition-all ${!file || loading ? 'bg-zinc-200 text-zinc-400 cursor-not-allowed' : 'bg-zinc-900 text-white hover:bg-black'}`}>
              {loading ? 'Analyzing...' : 'Extract & Document'} <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button onClick={handleSave} disabled={loading}
              className={`px-6 py-2 font-bold text-sm rounded-xl flex items-center gap-2 transition-all ${loading ? 'bg-zinc-200 text-zinc-400 cursor-not-allowed' : 'bg-zinc-900 text-white hover:bg-black'}`}>
              {loading ? 'Saving...' : 'Seal & Register'} <Save className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default KeyUploadModal
