import React, { useState } from 'react'
import { Settings, User, Bell, Shield, Lock, Globe, Database, HelpCircle, Save, CheckCircle2, AlertCircle } from 'lucide-react'
import { clsx } from 'clsx'

const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState('profile')
  const [isSaving, setIsSaving] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)

  const tabs = [
    { id: 'profile', icon: User, label: "Account Profile" },
    { id: 'security', icon: Shield, label: "Compliance & Security" },
    { id: 'notifications', icon: Bell, label: "Notification Triggers" },
    { id: 'aiven', icon: Database, label: "Aiven Connectivity" },
    { id: 'api', icon: Globe, label: "API Configuration" },
    { id: 'docs', icon: HelpCircle, label: "Documentation" }
  ]

  const handleUpdate = () => {
    setIsSaving(true)
    setTimeout(() => {
      setIsSaving(false)
      setShowSuccess(true)
      setTimeout(() => setShowSuccess(false), 3000)
    }, 800)
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'profile':
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="bg-white border border-zinc-200 p-10 rounded-2xl shadow-sm space-y-10">
              <div className="flex items-center justify-between border-b border-zinc-50 pb-6">
                <div className="space-y-1">
                  <h4 className="font-bold text-zinc-900 text-md tracking-tight">Security Officer Identity</h4>
                  <p className="text-xs text-zinc-400 font-medium">Managing administrative credentials for KeyTrack v1.0</p>
                </div>
                <button 
                  onClick={handleUpdate}
                  disabled={isSaving}
                  className="px-6 py-2.5 bg-zinc-900 text-white font-bold text-xs rounded-lg hover:bg-black transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {isSaving ? 'Syncing...' : 'Update Profile'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Administrative Alias</label>
                  <input 
                    type="text" 
                    defaultValue="Administrator System" 
                    className="w-full px-4 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm font-bold text-zinc-900 outline-none focus:border-zinc-900"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Primary Secure Email</label>
                  <input 
                    type="email" 
                    defaultValue="admin@keytrack.io" 
                    className="w-full px-4 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm font-bold text-zinc-900 outline-none focus:border-zinc-900"
                  />
                </div>
              </div>

              <div className="pt-6 border-t border-zinc-50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                    <Lock className="w-4 h-4" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-zinc-900 uppercase">Multi-Factor Authentication</p>
                    <p className="text-[10px] font-medium text-zinc-400">Layered security structure is currently active.</p>
                  </div>
                </div>
                <button className="px-3 py-1.5 border border-zinc-200 rounded-lg text-xs font-bold text-zinc-600 hover:bg-zinc-50">Manage MFA</button>
              </div>
            </div>

            <div className="p-8 bg-zinc-50 border border-zinc-100 rounded-xl space-y-4">
              <div className="flex items-start gap-4">
                <Shield className="w-5 h-5 text-zinc-400 shrink-0 mt-1" />
                <div className="space-y-1">
                  <h5 className="text-sm font-bold text-zinc-900">Security Audit Notice</h5>
                  <p className="text-xs text-zinc-500 font-medium leading-relaxed">
                    All configuration changes in this sector are logged in the System Auditor. 
                    For high-level protocol modifications, please consult the security documentation.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )
      case 'security':
        return (
          <div className="bg-white border border-zinc-200 p-10 rounded-2xl shadow-sm space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <h4 className="font-bold text-zinc-900 text-md tracking-tight border-b border-zinc-50 pb-6">Compliance Policy</h4>
            <div className="space-y-6">
              {[
                { label: "Automatic Key Rotation", desc: "Forces rotation every 90 days across all clusters", status: true },
                { label: "Hardware Isolation", desc: "Prevents sharing of cryptographic hardware across teams", status: true },
                { label: "Strict PEM Validation", desc: "Validates all uploaded certificates against trust chain", status: false }
              ].map((policy, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-zinc-50 rounded-xl">
                   <div className="space-y-1">
                      <p className="text-sm font-bold text-zinc-900">{policy.label}</p>
                      <p className="text-[10px] text-zinc-400 font-medium">{policy.desc}</p>
                   </div>
                   <div className={clsx("w-10 h-5 rounded-full relative transition-all cursor-pointer", policy.status ? "bg-zinc-900" : "bg-zinc-200")}>
                      <div className={clsx("absolute top-1 w-3 h-3 bg-white rounded-full transition-all", policy.status ? "right-1" : "left-1")}></div>
                   </div>
                </div>
              ))}
            </div>
          </div>
        )
      default:
        return (
          <div className="h-64 border-2 border-dashed border-zinc-200 rounded-2xl flex flex-col items-center justify-center gap-4 text-zinc-300 animate-pulse">
             <AlertCircle className="w-8 h-8" />
             <p className="text-xs font-bold uppercase tracking-widest">Protocol Setup Pending</p>
          </div>
        )
    }
  }

  return (
    <div className="space-y-12 animate-in fade-in duration-700 p-8 md:p-12 bg-[#fafafa] min-h-[calc(100vh-64px)] font-sans antialiased text-zinc-900 relative">
      
      {showSuccess && (
        <div className="fixed top-24 right-10 z-50 bg-zinc-900 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-right-8">
           <CheckCircle2 className="w-5 h-5 text-emerald-400" />
           <p className="text-xs font-bold uppercase tracking-widest">Profile Synced with Ledger</p>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Platform Settings</h1>
          <p className="text-zinc-500 text-sm font-medium">Configure cryptographic protocols and security compliance thresholds.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
        
        {/* Navigation Sidebar */}
        <div className="lg:col-span-1 space-y-1">
           {tabs.map((item) => (
             <button 
               key={item.id} 
               onClick={() => setActiveTab(item.id)}
               className={clsx(
                 "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all border",
                 activeTab === item.id 
                   ? "bg-zinc-900 text-white border-zinc-900 shadow-md translate-x-1" 
                   : "text-zinc-500 bg-white border-zinc-200 hover:border-zinc-300 hover:text-zinc-900"
               )}
             >
                <item.icon className="w-4 h-4" />
                <span className="truncate">{item.label}</span>
             </button>
           ))}
        </div>

        {/* Content Area */}
        <div className="lg:col-span-3">
           {renderContent()}
        </div>

      </div>

    </div>
  )
}

export default SettingsPage
