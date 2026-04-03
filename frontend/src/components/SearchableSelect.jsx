import React, { useState, useRef, useEffect } from 'react'
import { Search, ChevronDown, Check, X } from 'lucide-react'
import { clsx } from 'clsx'

const SearchableSelect = ({ 
  options = [], 
  value = '', 
  onChange, 
  placeholder = "Select option...", 
  label = "",
  icon: Icon
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const containerRef = useRef(null)

  // Filter options based on search
  const safeSearch = (search || '').toLowerCase()
  const filteredOptions = (options || []).filter(opt => {
    const name = (opt?.name || opt?.Name || '').toLowerCase()
    return safeSearch === '' || name.includes(safeSearch)
  })

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSelect = (option) => {
    onChange(option.name || option.Name)
    setSearch('')
    setIsOpen(false)
  }

  return (
    <div className="space-y-1.5 relative" ref={containerRef}>
      {label && (
        <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
          {Icon && <Icon className="w-3 h-3" />} {label}
        </label>
      )}
      
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className={clsx(
          "w-full px-4 py-3 bg-zinc-50 border rounded-xl flex items-center justify-between cursor-pointer transition-all",
          isOpen ? "border-zinc-900 ring-4 ring-zinc-900/5 bg-white" : "border-zinc-200 hover:border-zinc-400"
        )}
      >
        <span className={clsx("text-sm font-bold", !value && "text-zinc-400")}>
          {value || placeholder}
        </span>
        <ChevronDown className={clsx("w-4 h-4 text-zinc-400 transition-transform", isOpen && "rotate-180")} />
      </div>

      {isOpen && (
        <div className="absolute z-50 top-full left-0 right-0 mt-2 bg-white border border-zinc-200 shadow-2xl rounded-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="p-2 border-b border-zinc-100 bg-zinc-50/50">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input 
                autoFocus
                type="text" 
                placeholder="Search or type..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-white border border-zinc-200 rounded-lg text-xs font-bold outline-none focus:border-zinc-900 transition-all"
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          </div>
          
          <div className="max-h-60 overflow-y-auto p-1">
            {filteredOptions.length === 0 ? (
              <div className="py-6 text-center">
                <p className="text-[10px] font-black text-zinc-300 uppercase tracking-widest">No existing match</p>
              </div>
            ) : (
              filteredOptions.map((opt) => (
                <div
                  key={opt.ID || opt.id}
                  onClick={(e) => { e.stopPropagation(); handleSelect(opt) }}
                  className={clsx(
                    "flex items-center justify-between px-3 py-2.5 rounded-lg cursor-pointer transition-colors",
                    value === (opt.name || opt.Name) ? "bg-zinc-900 text-white" : "hover:bg-zinc-50 text-zinc-600 font-bold text-xs"
                  )}
                >
                  {opt.name || opt.Name}
                  {value === (opt.name || opt.Name) && <Check className="w-3 h-3" />}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default SearchableSelect
