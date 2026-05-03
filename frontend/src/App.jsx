import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, Link, useParams } from 'react-router-dom';
import axios from 'axios';
import { Key, KeyRound, ShieldAlert, CheckCircle2, UploadCloud, LogOut, Plus, PlusCircle, X, RefreshCw, BarChart as BarChartIcon, Download, FileText, Users, Settings as SettingsIcon, Database, AlertTriangle, Search, ChevronRight, ChevronLeft, Pencil, Eye, Clock, Shield, MapPin, Cpu, Building2, Tag, ExternalLink, Calendar, Hash, Fingerprint, Globe, Layers, ArrowUpDown, ChevronDown, Filter, SlidersHorizontal, ArrowLeft, Check, TrendingUp, Activity, CalendarCheck, AlertCircle, Briefcase } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import * as XLSX from 'xlsx';

const API_URL = 'http://localhost:8080/api';

const exportToExcel = (data, filename = 'exported-data') => {
  // Flatten data for a cleaner Excel look
  const flattenedData = (data || []).map(item => ({
    'Asset Name': item.name,
    'Category': item.category,
    'Sub-Type': item.subtype,
    'Expiration Date': new Date(item.expiration_date).toLocaleDateString(),
    'Responsible Team': item.responsible_team || 'N/A',
    'Application': item.application || 'N/A',
    'Deployment Location': item.deployment_location || 'N/A',
    'Status': item.status,
    'Entities Impacted': item.associations?.map(a => a.entity).join(', ') || 'None',
    'Created At': new Date(item.created_at).toLocaleDateString()
  }));

  const ws = XLSX.utils.json_to_sheet(flattenedData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Assets");
  XLSX.writeFile(wb, `${filename}-${new Date().toISOString().split('T')[0]}.xlsx`);
};

const getFutureDate = (months) => {
  const d = new Date();
  d.setMonth(d.getMonth() + months);
  return d.toISOString().split('T')[0];
};

// Utility for classes
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
export function cn(...inputs) { return twMerge(clsx(inputs)); }

// Simple UI Components
const Card = ({ children, className }) => <div className={cn("bg-card text-card-foreground rounded-xl border shadow-sm", className)}>{children}</div>;
const Input = ({ className, ...props }) => <input className={cn("flex h-10 w-full rounded-md border bg-transparent px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary", className)} {...props} />;
const Button = ({ children, className, variant="default", ...props }) => {
  const vClass = variant === "default" ? "bg-primary text-primary-foreground hover:bg-primary/90" : variant === "outline" ? "border hover:bg-muted" : "bg-destructive text-destructive-foreground hover:bg-destructive/90";
  return <button className={cn("inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-4 py-2 transition-colors", vClass, className)} {...props}>{children}</button>;
};

const Modal = ({ isOpen, onClose, title, children, maxWidth = 'max-w-lg' }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 transition-opacity duration-300" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <Card className={cn("w-full p-6 relative shadow-2xl animate-in zoom-in-95 duration-200", maxWidth)} onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors z-10">
           <X className="w-5 h-5" />
        </button>
        {title && <h2 className="text-xl font-bold mb-6 text-primary">{title}</h2>}
        {children}
      </Card>
    </div>
  );
};

// Toast notification system
const ToastContext = React.createContext();
const useToast = () => React.useContext(ToastContext);

const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000);
  };
  return (
    <ToastContext.Provider value={addToast}>
      {children}
      <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2">
        {toasts.map(t => (
          <div key={t.id} className={cn(
            "flex items-center gap-2.5 px-4 py-3 rounded-lg shadow-lg border text-sm font-medium animate-in slide-in-from-bottom-5 duration-300 min-w-[280px]",
            t.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' :
            t.type === 'error' ? 'bg-red-50 border-red-200 text-red-800' :
            'bg-blue-50 border-blue-200 text-blue-800'
          )}>
            {t.type === 'success' ? <Check className="w-4 h-4 shrink-0" /> :
             t.type === 'error' ? <AlertTriangle className="w-4 h-4 shrink-0" /> :
             <CheckCircle2 className="w-4 h-4 shrink-0" />}
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

// Multi-language system
const translations = {
  en: {
    dashboard: "Dashboard",
    assets: "Assets Management",
    analytics: "Analytics & Stats",
    analytics_subtitle: "Interactive security posture and forecasting",
    no_expirations: "No expirations in this range",
    no_data: "No trend data available",
    reports: "Reports",
    users: "Users",
    inventories: "Inventories",
    settings: "Settings",
    logout: "Logout",
    search: "Search...",
    add_cert: "Add Certificate",
    add_key: "Add Key",
    active: "Active",
    archived: "Archived",
    expired: "Expired",
    critical: "Critical (≤7d)",
    all_assets: "All Assets",
    recent_activity: "Recent Activity",
    no_assets: "No assets found",
    clear_filters: "Clear filters",
    language: "English",
    total_assets: "Total Assets",
    expiring_soon: "Expiring Soon",
    risk_factor: "Risk Factor",
    roadmap: "Expiration Roadmap",
    category_dist: "Category Distribution",
    status_summary: "Status Summary",
    weekly: "Weekly",
    monthly: "Monthly",
    yearly: "Yearly",
    team_filter: "All Teams",
    cat_filter: "All Categories",
    quick_insights: "Quick Insights",
    filtered_assets: "Filtered Assets",
    menu_main: "Main Menu",
    menu_admin: "Administration",
    menu_system: "System",
    security_notice: "Metadata Tracking Mode: For security reasons, we only track metadata (dates, algorithm, identifiers). NEVER upload private or symmetric key files. This tool parses public keys and certificates for metadata only.",
    search_placeholder: "Search name, entity, app, team...",
    login_title: "Welcome to KeyTrack",
    login_subtitle: "Sign in to manage your keys",
    username: "Username",
    password: "Password",
    signin: "Sign In",
    login_failed: "Login failed. Please check your credentials.",
    primary_id: "Primary Identification",
    tech_specs: "Technical Specifications",
    org_context: "Organizational Context",
    impacted_entities: "Impacted Entities & Specific Roles",
    descriptive_name: "Descriptive Name",
    select_method: "Select Method",
    algorithm_format: "Algorithm/Format",
    application: "Application",
    add_association: "Add Association",
    parse: "Parse",
    metadata: "Metadata",
    back_to_assets: "Back to All Assets",
    edit: "Edit",
    save_changes: "Save Changes",
    cancel: "Cancel",
    renew: "Renew",
    add_new: "Add New Key/Certificate",
    loading: "Loading...",
    name: "Name",
    category: "Category",
    entities: "Entities",
    status: "Status",
    expiration: "Expiration",
    action: "Action",
    select_entity: "Select Entity...",
    clear_filters_count: "Clear filters",
    no_assets_match: "No assets match your filters",
    try_adjusting: "Try adjusting your search or filters",
    view: "View",
    expired_ago: "Expired {days}d ago",
    days_remaining: "{days}d remaining",
    parse_metadata_info: "Drop a .pub, .crt, .pem file to parse metadata automatically",
    attach_file: "Attach File",
    attach_file_info: "Attach procedure PDFs, screenshots of configuration, or external certificates (Max 10MB).",
    register: "Register",
    import_app_entities: "Import application entities?",
    skip: "Skip",
    import_all: "Import All",
    impacted_description: "The application <b>{appName}</b> is used by <b>{count}</b> entities. Do you want to add them as impacted by this asset?",
  },
  fr: {
    dashboard: "Tableau de Bord",
    assets: "Gestion des Actifs",
    analytics: "Analyses & Stats",
    analytics_subtitle: "Posture de sécurité interactive et prévisions",
    no_expirations: "Aucune expiration dans cette période",
    no_data: "Aucune donnée disponible",
    reports: "Rapports",
    users: "Utilisateurs",
    inventories: "Inventaires",
    settings: "Configuration",
    logout: "Déconnexion",
    search: "Rechercher...",
    add_cert: "Ajouter Certificat",
    add_key: "Ajouter Clé",
    active: "Actif",
    archived: "Archivé",
    expired: "Expiré",
    critical: "Critique (≤7j)",
    all_assets: "Tous les Actifs",
    recent_activity: "Activité Récente",
    no_assets: "Aucun actif trouvé",
    clear_filters: "Effacer les filtres",
    language: "Français",
    total_assets: "Total des Actifs",
    expiring_soon: "Expire Bientôt",
    risk_factor: "Facteur de Risque",
    roadmap: "Feuille de Route des Expirations",
    category_dist: "Distribution par Catégorie",
    status_summary: "Résumé des Statuts",
    weekly: "Hebdomadaire",
    monthly: "Mensuel",
    yearly: "Annuel",
    team_filter: "Toutes les Équipes",
    cat_filter: "Toutes les Catégories",
    quick_insights: "Aperçu Rapide",
    filtered_assets: "Actifs Filtrés",
    security_notice: "Mode Suivi de Métadonnées : Pour des raisons de sécurité, nous ne suivons que les métadonnées. Ne téléchargez JAMAIS de fichiers de clés privées ou symétriques. Cet outil analyse uniquement les clés publiques et certificats.",
    search_placeholder: "Rechercher nom, entité, app, équipe...",
    login_title: "Bienvenue sur KeyTrack",
    login_subtitle: "Connectez-vous pour gérer vos clés",
    username: "Nom d'utilisateur",
    password: "Mot de passe",
    signin: "Se connecter",
    login_failed: "Échec de la connexion. Veuillez vérifier vos identifiants.",
    primary_id: "Identification Primaire",
    tech_specs: "Spécifications Techniques",
    org_context: "Contexte Organisationnel",
    impacted_entities: "Entités Impactées & Rôles Spécifiques",
    descriptive_name: "Nom Descriptif",
    select_method: "Sélectionner Méthode",
    algorithm_format: "Algorithme/Format",
    application: "Application",
    add_association: "Ajouter Association",
    parse: "Analyser",
    metadata: "Métadonnées",
    back_to_assets: "Retour aux Actifs",
    edit: "Modifier",
    save_changes: "Enregistrer",
    cancel: "Annuler",
    renew: "Renouveler",
    clear_filters_count: "Effacer les filtres",
    no_assets_match: "Aucun actif ne correspond à vos filtres",
    try_adjusting: "Essayez d'ajuster votre recherche ou vos filtres",
    view: "Voir",
    expired_ago: "Expiré il y a {days}j",
    days_remaining: "{days}j restants",
    parse_metadata_info: "Déposez un fichier .pub, .crt, .pem pour analyser les métadonnées automatiquement",
    attach_file: "Joindre un fichier",
    attach_file_info: "Joindre des PDFs de procédure, captures d'écran de configuration, ou certificats externes (Max 10Mo).",
    register: "Enregistrer",
    import_app_entities: "Importer les entités de l'application ?",
    skip: "Passer",
    import_all: "Importer tout",
    impacted_description: "L'application <b>{appName}</b> est utilisée par <b>{count}</b> entités. Voulez-vous les ajouter comme impactées par cet actif ?",
    select_entity: "Sélectionner Entité...",
    add_new: "Ajouter Clé/Certificat",
    loading: "Chargement...",
    name: "Nom",
    category: "Catégorie",
    entities: "Entités",
    status: "Statut",
    expiration: "Expiration",
    action: "Action",
  }
};

const LanguageContext = React.createContext();
export const useLanguage = () => React.useContext(LanguageContext);

const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState('fr'); // Default to French as requested
  const toggleLang = () => {
    const next = lang === 'en' ? 'fr' : 'en';
    setLang(next);
    localStorage.setItem('lang', next);
  };
  const t = (key) => translations[lang][key] || key;
  return (
    <LanguageContext.Provider value={{ lang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message }) => {
  const { lang, t } = useLanguage();
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
    <div className="flex flex-col items-center text-center py-4">
      <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-4">
        <AlertTriangle className="w-8 h-8" />
      </div>
      <p className="text-muted-foreground mb-8 text-balance">{message}</p>
        <div className="flex gap-3 w-full">
          <Button variant="outline" className="flex-1" onClick={onClose}>{t('cancel')}</Button>
          <Button variant="destructive" className="flex-1" onClick={() => { onConfirm(); onClose(); }}>{lang === 'fr' ? 'Confirmer la suppression' : 'Confirm Deletion'}</Button>
        </div>
      </div>
    </Modal>
  );
};


const SearchableSelect = ({ label, options, value, onChange, placeholder, required = false, className }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState(value || '');

  useEffect(() => { setSearch(value || ''); }, [value]);

  const getStr = (o) => typeof o === 'string' ? o : o.value;
  const filtered = options.filter(o => getStr(o).toLowerCase().includes(search.toLowerCase()));

  const handleBlur = () => {
    setTimeout(() => {
        const matched = options.find(o => getStr(o).toLowerCase() === search.toLowerCase());
        if (matched) {
            onChange(matched);
            setSearch(getStr(matched));
        } else {
            onChange('');
            setSearch('');
        }
        setIsOpen(false);
    }, 200);
  };

  return (
    <div className={cn("relative", className)}>
      {label && <label className="text-xs text-muted-foreground block mb-1">{label}</label>}
      <Input 
        placeholder={placeholder}
        value={search}
        onChange={(e) => { setSearch(e.target.value); setIsOpen(true); }}
        onFocus={() => setIsOpen(true)}
        onBlur={handleBlur}
        onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); }}
        required={required}
      />
      {isOpen && (
        <div className="absolute z-[100] w-full mt-1 bg-card border rounded-md shadow-lg max-h-48 overflow-y-auto">
          {filtered.length > 0 ? filtered.map(opt => (
            <div 
              key={getStr(opt)}
              className="px-3 py-2 text-sm cursor-pointer hover:bg-muted transition text-left"
              onMouseDown={() => { onChange(opt); setSearch(getStr(opt)); setIsOpen(false); }}
            >
              <div className="flex justify-between items-center">
                <span>{getStr(opt)}</span>
                {typeof opt !== 'string' && opt.type && (
                  <span className="text-[10px] uppercase bg-muted px-1 rounded font-bold text-muted-foreground">{opt.type}</span>
                )}
              </div>
            </div>
          )) : (
            <div className="px-3 py-2 text-xs text-muted-foreground italic">No results found</div>
          )}
        </div>
      )}
    </div>
  );
};


// Layout
const PrintReportWrapper = ({ children, title }) => (
  <div className="print-only w-full">
    <div className="flex justify-between items-start border-b-2 border-primary pb-4 mb-8">
      <div>
        <div className="flex items-center gap-2 font-black text-2xl text-primary mb-1">
          <Key className="w-8 h-8" /> KEYTRACK
        </div>
        <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-muted-foreground/60">Asset Management Security Platform</p>
      </div>
      <div className="text-right">
        <h1 className="text-xl font-bold uppercase tracking-tight">{title || 'Management Report'}</h1>
        <p className="text-xs text-muted-foreground mt-1">Generated: {new Date().toLocaleString('fr-FR')}</p>
      </div>
    </div>
    <div className="space-y-6">
      {children}
    </div>
    <div className="mt-12 pt-4 border-t border-muted text-center">
      <p className="text-[10px] text-muted-foreground italic">
        Internal Confidential Document - KeyTrack Infrastructure Security. 
        Page 1 of 1
      </p>
    </div>
  </div>
);

const Layout = ({ children }) => {
  const navigate = useNavigate();
  const { lang, toggleLang, t } = useLanguage();

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      <aside className="w-64 border-r bg-card flex flex-col p-4 gap-4 print:hidden">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2 font-bold text-xl text-primary">
            <Key className="w-6 h-6" /> KeyTrack
          </div>
          <button 
            onClick={toggleLang}
            className="w-8 h-8 flex items-center justify-center rounded-md border bg-muted/50 hover:bg-primary hover:text-primary-foreground transition-all text-[10px] font-black uppercase"
            title="Switch Language"
          >
            {lang === 'en' ? 'FR' : 'EN'}
          </button>
        </div>

        <div className="text-[10px] uppercase font-bold text-muted-foreground/60 mt-4 mb-1 px-2 tracking-wider">{t('menu_main')}</div>
        <Link to="/dashboard" className="flex items-center gap-2 px-2 py-2 rounded-md hover:bg-muted hover:text-primary transition"><BarChartIcon className="w-4 h-4"/> {t('dashboard')}</Link>
        <Link to="/keys" className="flex items-center gap-2 px-2 py-2 rounded-md hover:bg-muted hover:text-primary transition"><CheckCircle2 className="w-4 h-4"/> {t('assets')}</Link>
        <Link to="/reports" className="flex items-center gap-2 px-2 py-2 rounded-md hover:bg-muted hover:text-primary transition"><FileText className="w-4 h-4"/> {t('reports')}</Link>
        <Link to="/analytics" className="flex items-center gap-2 px-2 py-2 rounded-md hover:bg-muted hover:text-primary transition"><Activity className="w-4 h-4"/> {t('analytics')}</Link>

        {(localStorage.getItem("role") === "admin" || localStorage.getItem("role") === "manager") && (
           <>
             <div className="text-[10px] uppercase font-bold text-muted-foreground/60 mt-6 mb-1 px-2 tracking-wider">{t('menu_admin')}</div>
             <Link to="/users" className="flex items-center gap-2 px-2 py-2 rounded-md hover:bg-muted hover:text-primary transition"><Users className="w-4 h-4"/> {t('users')}</Link>
             <Link to="/inventories" className="flex items-center gap-2 px-2 py-2 rounded-md hover:bg-muted hover:text-primary transition"><Database className="w-4 h-4"/> {t('inventories')}</Link>
           </>
        )}
        
        <div className="text-[10px] uppercase font-bold text-muted-foreground/60 mt-6 mb-1 px-2 tracking-wider">{t('menu_system')}</div>
        <Link to="/settings" className="flex items-center gap-2 px-2 py-2 rounded-md hover:bg-muted hover:text-primary transition"><SettingsIcon className="w-4 h-4"/> {t('settings')}</Link>
        
        <div className="mt-auto">
          <Button variant="outline" className="w-full gap-2" onClick={() => { localStorage.removeItem("token"); localStorage.removeItem("role"); navigate("/"); }}><LogOut className="w-4 h-4"/> {t('logout')}</Button>
        </div>
      </aside>
      <main className="flex-1 p-8 overflow-auto print:p-0 print:overflow-visible">
        {children}
      </main>
    </div>
  );
};


// Pages
const Login = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_URL}/login`, { username: user, password: pass });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.role || "user");
      localStorage.setItem("username", res.data.username || "");
      navigate("/dashboard");
    } catch (err) {
      alert(t('login_failed'));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Card className="w-full max-w-md p-6 space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center text-primary"><Key className="w-12 h-12" /></div>
          <h1 className="text-2xl font-bold">{t('login_title') || 'Welcome to KeyTrack'}</h1>
          <p className="text-muted-foreground">{t('login_subtitle') || 'Sign in to manage your keys'}</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <Input placeholder={t('username') || 'Username'} value={user} onChange={e=>setUser(e.target.value)} required />
          <Input type="password" placeholder={t('password') || 'Password'} value={pass} onChange={e=>setPass(e.target.value)} required />
          <Button className="w-full">{t('signin') || 'Sign In'}</Button>
        </form>
      </Card>
    </div>
  );
};

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const Dashboard = () => {
  const [data, setData] = useState({ 
    total_count: 0,
    active_count: 0, 
    expired_count: 0,
    expiring_soon_count: 0,
    alerts: [], 
    keys_by_team: {},
    category_stats: {},
    recent_assets: []
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { t } = useLanguage();
  
  useEffect(() => {
    setLoading(true);
    axios.get(`${API_URL}/dashboard`, { headers: { Authorization: localStorage.getItem("token") } })
      .then(res => {
        setData(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const teamData = Object.entries(data.keys_by_team || {}).map(([name, value]) => ({ name, value }));
  const categoryData = Object.entries(data.category_stats || {}).map(([name, value]) => ({ name, value }));

  const statCards = [
    { label: t('total_assets'), value: data.total_count, icon: <Database className="w-5 h-5" />, color: 'bg-blue-500', trend: '+4% vs last mo.' },
    { label: t('active'), value: data.active_count, icon: <CheckCircle2 className="w-5 h-5" />, color: 'bg-green-500', trend: '98% compliant' },
    { label: t('expiring_soon'), value: data.expiring_soon_count, icon: <Clock className="w-5 h-5" />, color: 'bg-orange-500', trend: 'Next 30 days' },
    { label: t('critical'), value: data.expired_count, icon: <AlertTriangle className="w-5 h-5" />, color: 'bg-red-500', trend: 'Needs attention' },
  ];

  if (loading) return (
    <Layout>
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <RefreshCw className="w-10 h-10 text-primary animate-spin mb-4" />
        <p className="text-muted-foreground animate-pulse">Analyzing security infrastructure...</p>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <PrintReportWrapper title="Infrastructure Security Dashboard">
        <div className="grid grid-cols-2 gap-4 mb-6">
          {statCards.map((card, i) => (
            <div key={i} className="p-4 border border-black/10 rounded-lg bg-gray-50">
              <p className="text-[10px] uppercase font-bold text-gray-500 mb-1">{card.label}</p>
              <p className="text-2xl font-bold">{card.value}</p>
            </div>
          ))}
        </div>
        
        <div className="grid grid-cols-2 gap-6 h-[400px]">
           <div className="border p-4 rounded-lg bg-white">
              <h3 className="text-sm font-bold mb-4 uppercase tracking-wider">Asset Distribution</h3>
              {/* Note: In a real app we'd trigger a render for SVG to be static for print, but here CSS covers it mostly */}
              <p className="text-[10px] text-gray-400 italic mb-2">Keys: {data.category_stats['Key'] || 0} | Certificates: {data.category_stats['Certificate'] || 0}</p>
           </div>
           <div className="border p-4 rounded-lg bg-white">
              <h3 className="text-sm font-bold mb-4 uppercase tracking-wider">Team Responsibilities</h3>
              <ul className="text-xs space-y-1">
                {teamData.map(t => <li key={t.name} className="flex justify-between border-b pb-1"><span>{t.name}</span> <span className="font-bold">{t.value} assets</span></li>)}
              </ul>
           </div>
        </div>

        <div className="mt-8 border p-6 rounded-xl bg-red-50/30 border-red-100">
           <h3 className="text-sm font-bold text-red-600 mb-4 uppercase flex items-center gap-2 underline">Priority Security Alerts</h3>
           <table className="w-full text-xs text-left">
             <thead>
               <tr className="border-b border-red-200">
                 <th className="py-2">Level</th>
                 <th className="py-2">Asset Name</th>
                 <th className="py-2">Expiration</th>
                 <th className="py-2">Scope</th>
               </tr>
             </thead>
             <tbody>
               {data.alerts.slice(0, 15).map(a => (
                 <tr key={a.id} className="border-b border-red-100/50">
                   <td className="py-2 font-black">{a.alert_level}</td>
                   <td className="py-2">{a.name}</td>
                   <td className="py-2 font-bold">{new Date(a.expiration_date).toLocaleDateString()}</td>
                   <td className="py-2">{a.application || 'System'}</td>
                 </tr>
               ))}
             </tbody>
           </table>
        </div>
      </PrintReportWrapper>

      <div className="print:hidden">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">{t('dashboard')}</h1>
            <p className="text-muted-foreground mt-1">Real-time status of your keys and certificates security posture.</p>
          </div>
          <div className="flex gap-3">
            <Button onClick={() => exportToExcel(data.alerts, 'Dashboard-Alerts')} variant="outline" className="gap-2 bg-card border-muted-foreground/20">
              <Download className="w-4 h-4"/> Export Alerts to Excel
            </Button>
          </div>
        </div>

        {/* Metrics Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {statCards.map((card, i) => (
            <Card key={i} className="p-5 relative overflow-hidden group hover:shadow-md transition-all duration-300 border-none bg-gradient-to-br from-card to-muted/30">
              <div className={cn("absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 opacity-[0.03] rotate-12 transition-transform group-hover:scale-110", card.color)}>{card.icon}</div>
              <div className="flex items-center gap-3 mb-3">
                <div className={cn("p-2 rounded-lg text-white shadow-sm", card.color)}>
                  {card.icon}
                </div>
                <span className="text-sm font-medium text-muted-foreground">{card.label}</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold tracking-tight">{card.value}</span>
                <span className="text-[10px] font-semibold text-muted-foreground/60 uppercase">{card.trend}</span>
              </div>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Category Dist Chart */}
          <Card className="p-6 col-span-1">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold flex items-center gap-2"><Layers className="w-4 h-4 text-primary" /> Asset Mix</h2>
              <span className="text-[10px] bg-muted px-2 py-1 rounded-full font-bold uppercase tracking-tight text-muted-foreground">Category</span>
            </div>
            <div className="h-56 w-full">
              {categoryData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie 
                      data={categoryData} 
                      dataKey="value" 
                      nameKey="name" 
                      cx="50%" 
                      cy="50%" 
                      innerRadius={55}
                      outerRadius={80} 
                      paddingAngle={5}
                      stroke="none"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.name === 'Key' ? '#8b5cf6' : '#3b82f6'} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    />
                    <Legend verticalAlign="bottom" height={36}/>
                  </PieChart>
                </ResponsiveContainer>
              ) : <NoData />}
            </div>
          </Card>

          {/* Team Ownership Bar Chart */}
          <Card className="p-6 lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold flex items-center gap-2"><Briefcase className="w-4 h-4 text-primary" /> Ownership Hub</h2>
              <span className="text-[10px] bg-muted px-2 py-1 rounded-full font-bold uppercase tracking-tight text-muted-foreground">Assets per Team</span>
            </div>
            <div className="h-56 w-full">
              {teamData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={teamData} layout="vertical" margin={{ left: 40, right: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f0f0f0" />
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" width={80} axisLine={false} tickLine={false} style={{ fontSize: '12px', fontWeight: 500 }} />
                    <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }} />
                    <Bar dataKey="value" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <NoData />}
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Expiration Timeline / Alerts */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold flex items-center gap-2"><ShieldAlert className="text-red-500 w-5 h-5"/> Critical Warnings</h2>
              <Link to="/keys" className="text-xs text-primary hover:underline font-medium">View all list</Link>
            </div>
            {data.alerts.length === 0 ? <p className="text-muted-foreground text-sm py-8 text-center bg-muted/20 rounded-lg border border-dashed">No immediate threats detected.</p> : (
              <div className="space-y-3">
                {data.alerts.slice(0, 6).map(a => (
                  <div key={a.id} className="p-3 border border-muted bg-card hover:border-primary/20 transition-colors rounded-lg flex justify-between items-center group cursor-pointer" onClick={() => navigate(`/keys/${a.id}`)}>
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-10 h-10 rounded-lg flex items-center justify-center font-bold text-[10px] tracking-tighter shadow-sm",
                        a.alert_level === 'EXPIRED' ? 'bg-red-600 text-white' : 
                        a.alert_level === 'J-1' ? 'bg-orange-600 text-white' : 
                        a.alert_level === 'J-7' ? 'bg-orange-400 text-white' : 'bg-yellow-400 text-white'
                      )}>
                        {a.alert_level}
                      </div>
                      <div>
                        <p className="font-semibold text-sm line-clamp-1">{a.name}</p>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">{a.application || 'System Asset'}</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground/30 group-hover:text-primary transition-colors" />
                  </div>
                ))}
                {data.alerts.length > 6 && (
                  <button onClick={() => navigate('/keys')} className="w-full py-2 text-xs font-bold text-muted-foreground/60 border border-dashed rounded-lg hover:bg-muted/50 transition-colors">
                    + {data.alerts.length - 6} more alerts
                  </button>
                )}
              </div>
            )}
          </Card>

          {/* Recent Assets Activity */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold flex items-center gap-2"><Activity className="w-4 h-4 text-primary" /> Recent Activity</h2>
              <span className="text-[10px] text-muted-foreground font-bold">LATEST UPDATES</span>
            </div>
            <div className="space-y-1">
              {(data.recent_assets || []).map((asset, i) => (
                <div key={i} className="flex items-start gap-4 p-3 hover:bg-muted/30 rounded-lg transition-colors group cursor-pointer" onClick={() => navigate(`/keys/${asset.id}`)}>
                  <div className={cn("mt-1 w-2 h-2 rounded-full shrink-0", i === 0 ? 'bg-primary' : 'bg-muted-foreground/30')} />
                  <div className="flex-1">
                    <p className="text-sm font-medium group-hover:text-primary transition-colors">{asset.name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] text-muted-foreground/60">{new Date(asset.created_at).toLocaleDateString()}</span>
                      <span className="w-1 h-1 rounded-full bg-muted-foreground/20" />
                      <span className="text-[10px] text-muted-foreground font-semibold uppercase">{asset.category} added</span>
                    </div>
                  </div>
                  <div className="text-[10px] font-bold text-muted-foreground/40 mt-1 uppercase">{asset.status}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

const Analytics = () => {
  const [keys, setKeys] = useState([]);
  const [timeRange, setTimeRange] = useState('yearly'); // weekly | monthly | yearly
  const [filterTeam, setFilterTeam] = useState('all');
  const [filterCat, setFilterCat] = useState('all');
  const { t } = useLanguage();

  useEffect(() => {
    axios.get(`${API_URL}/keys/`, { headers: { Authorization: localStorage.getItem("token") } })
      .then(res => setKeys(res.data)).catch(console.error);
  }, []);

  // Derived filtered data
  const filteredData = keys.filter(k => {
    const teamMatch = filterTeam === 'all' || k.responsible_team === filterTeam;
    const catMatch = filterCat === 'all' || k.category === filterCat;
    return teamMatch && catMatch;
  });

  // Calculate Roadmap
  const daysThreshold = timeRange === 'weekly' ? 7 : timeRange === 'monthly' ? 30 : 365;
  const roadmapData = filteredData
    .map(k => {
      const days = Math.ceil((new Date(k.expiration_date) - new Date()) / (1000 * 60 * 60 * 24));
      return { ...k, days };
    })
    .filter(k => k.days <= daysThreshold)
    .sort((a, b) => a.days - b.days)
    .slice(0, 10);

  // Chart Data
  const categoryStats = filteredData.reduce((acc, k) => {
    acc[k.category] = (acc[k.category] || 0) + 1;
    return acc;
  }, {});
  const pieData = Object.keys(categoryStats).map(name => ({ name, value: categoryStats[name] }));

  const statusStats = filteredData.reduce((acc, k) => {
    acc[k.status] = (acc[k.status] || 0) + 1;
    return acc;
  }, {});
  const barData = Object.keys(statusStats).map(name => ({ name, count: statusStats[name] }));

  const COLORS = ['#6366f1', '#a855f7', '#ec4899', '#f43f5e'];

  const teams = [...new Set(keys.map(k => k.responsible_team).filter(Boolean))];

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">{t('analytics')}</h1>
          <p className="text-sm text-muted-foreground mt-1">{t('analytics_subtitle') || 'Interactive security posture and forecasting'}</p>
        </div>
        <div className="flex items-center gap-2 bg-muted/30 p-1 rounded-lg border">
          {['weekly', 'monthly', 'yearly'].map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={cn(
                "px-3 py-1.5 rounded-md text-xs font-bold uppercase transition-all",
                timeRange === range ? "bg-background text-primary shadow-sm scale-105" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {t(range)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Filters Panel */}
        <Card className="lg:col-span-3 p-4 flex flex-wrap gap-4 items-center bg-primary/5 border-primary/10">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-primary" />
            <span className="text-sm font-bold uppercase text-primary/70">{t('quick_insights')}</span>
          </div>
          <select 
            className="bg-card border rounded-md px-3 py-1.5 text-sm focus:ring-2 focus:ring-primary outline-none"
            value={filterTeam}
            onChange={e => setFilterTeam(e.target.value)}
          >
            <option value="all">{t('team_filter')}</option>
            {teams.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <select 
            className="bg-card border rounded-md px-3 py-1.5 text-sm focus:ring-2 focus:ring-primary outline-none"
            value={filterCat}
            onChange={e => setFilterCat(e.target.value)}
          >
            <option value="all">{t('cat_filter')}</option>
            <option value="Key">Keys</option>
            <option value="Certificate">Certificates</option>
          </select>
          <div className="h-4 w-px bg-primary/20 hidden md:block" />
          <div className="flex gap-4">
            <div className="flex flex-col">
              <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">{t('filtered_assets')}</span>
              <span className="text-sm font-black">{filteredData.length}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">{t('risk_factor')}</span>
              <span className={cn("text-sm font-black", filteredData.filter(k => Math.ceil((new Date(k.expiration_date) - new Date()) / (1000 * 60 * 60 * 24)) < 30).length > 0 ? "text-orange-500" : "text-green-500")}>
                {Math.min(100, Math.round((filteredData.filter(k => Math.ceil((new Date(k.expiration_date) - new Date()) / (1000 * 60 * 60 * 24)) < 30).length / (filteredData.length || 1)) * 100))}%
              </span>
            </div>
          </div>
        </Card>

        {/* Roadmap */}
        <Card className="lg:col-span-2 p-6 flex flex-col min-h-[400px]">
          <h2 className="text-lg font-bold mb-6 flex items-center gap-2"><CalendarCheck className="w-5 h-5 text-primary" /> {t('roadmap')}</h2>
          <div className="flex-1 space-y-4">
            {roadmapData.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground opacity-50">
                <Shield className="w-12 h-12 mb-2" />
                <p className="text-sm font-bold uppercase tracking-widest">{t('no_expirations') || 'No expirations in this range'}</p>
              </div>
            ) : (
              roadmapData.map(asset => (
                <div key={asset.id} className="group">
                  <div className="flex justify-between items-center mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className={cn("w-2 h-2 rounded-full", asset.days < 7 ? "bg-red-500 animate-pulse" : asset.days < 30 ? "bg-orange-500" : "bg-primary")} />
                      <span className="text-sm font-bold truncate max-w-[200px]">{asset.name}</span>
                    </div>
                    <span className="text-xs font-black text-muted-foreground">{asset.days}d</span>
                  </div>
                  <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                    <div 
                      className={cn("h-full transition-all duration-1000 group-hover:brightness-110", asset.days < 7 ? "bg-red-500" : asset.days < 30 ? "bg-orange-500" : "bg-primary")} 
                      style={{ width: `${Math.min(100, (asset.days / daysThreshold) * 100)}%` }} 
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Distribution */}
        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="text-sm font-bold mb-4 uppercase tracking-widest text-muted-foreground/60">{t('category_dist')}</h2>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {pieData.map((entry, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-4 mt-2">
              {pieData.map((d, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  <span className="text-[10px] font-bold uppercase">{d.name}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-sm font-bold mb-4 uppercase tracking-widest text-muted-foreground/60">{t('status_summary')}</h2>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <XAxis dataKey="name" hide />
                  <Tooltip cursor={{ fill: 'rgba(99, 102, 241, 0.05)' }} contentStyle={{ borderRadius: '12px', border: 'none' }} />
                  <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

const NoData = () => {
  const { t } = useLanguage();
  return (
    <div className="flex flex-col justify-center items-center h-full opacity-30">
      <TrendingUp className="w-8 h-8 mb-2" />
      <p className="text-xs font-bold uppercase tracking-widest text-center">{t('no_data')}</p>
    </div>
  );
};


const KeyDetailPopup = ({ data, onClose }) => {
  const { lang, t } = useLanguage();
  if (!data) return null;
  const docs = data.document_paths ? data.document_paths.split(',').filter(Boolean) : [];
  const isExpired = new Date(data.expiration_date) < new Date();
  const daysLeft = Math.ceil((new Date(data.expiration_date) - new Date()) / (1000 * 60 * 60 * 24));
  const urgencyColor = isExpired ? 'text-red-500' : daysLeft <= 30 ? 'text-orange-500' : 'text-green-500';
  const urgencyBg = isExpired ? 'bg-red-500/10 border-red-500/30' : daysLeft <= 30 ? 'bg-orange-500/10 border-orange-500/30' : 'bg-green-500/10 border-green-500/30';

  return (
    <div className="max-h-[80vh] overflow-y-auto pr-1 -mr-1 space-y-5">
      {/* Header with status badge */}
      <div className="flex items-start gap-4">
        <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center shrink-0", data.category === 'Certificate' ? 'bg-blue-500/10 text-blue-500' : 'bg-primary/10 text-primary')}>
          {data.category === 'Certificate' ? <FileText className="w-6 h-6" /> : <Key className="w-6 h-6" />}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-bold leading-tight truncate">{data.name}</h3>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider", data.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600')}>
              {data.status}
            </span>
            {data.subtype && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary/10 text-primary border border-primary/20">
                {data.subtype} {data.category === 'Key' ? 'Key' : ''}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Expiration countdown */}
      <div className={cn("rounded-lg border p-3 flex items-center justify-between", urgencyBg)}>
        <div className="flex items-center gap-2">
          <Clock className={cn("w-4 h-4", urgencyColor)} />
          <span className="text-sm font-medium">
            {isExpired ? (lang === 'fr' ? 'Expiré' : 'Expired') : (lang === 'fr' ? `Expire dans ${daysLeft} jour${daysLeft !== 1 ? 's' : ''}` : `Expires in ${daysLeft} day${daysLeft !== 1 ? 's' : ''}`)}
          </span>
        </div>
        <span className={cn("text-sm font-bold", urgencyColor)}>
          {new Date(data.expiration_date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}
        </span>
      </div>

      {/* Technical details grid */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-3">
        <InfoRow icon={<Layers className="w-3.5 h-3.5" />} label={t('category')} value={data.category} />
        <InfoRow icon={<Cpu className="w-3.5 h-3.5" />} label={t('algorithm_format').split('/')[0]} value={data.algorithm || 'N/A'} />
        <InfoRow icon={<Tag className="w-3.5 h-3.5" />} label={t('select_method')} value={data.generation_method || 'N/A'} />
        <InfoRow icon={<Globe className="w-3.5 h-3.5" />} label={t('application')} value={data.application || 'N/A'} />
        <InfoRow icon={<Shield className="w-3.5 h-3.5" />} label={t('responsible_team') || 'Responsible'} value={data.responsible_team || 'N/A'} />
        <InfoRow icon={<MapPin className="w-3.5 h-3.5" />} label={t('deployment_location') || 'Location'} value={data.deployment_location || 'N/A'} />
        <InfoRow icon={<Calendar className="w-3.5 h-3.5" />} label={lang === 'fr' ? 'Créé le' : 'Created'} value={data.creation_date ? new Date(data.creation_date).toLocaleDateString('fr-FR') : 'N/A'} />
        {data.previous_key_id && <InfoRow icon={<Hash className="w-3.5 h-3.5" />} label={lang === 'fr' ? 'Clé Précédente' : 'Previous Key'} value={`#${data.previous_key_id}`} />}
      </div>

      {/* Associations */}
      {data.associations && data.associations.length > 0 && (
        <div>
          <h4 className="text-[10px] uppercase font-bold text-muted-foreground/60 tracking-widest mb-2">Associated Entities</h4>
          <div className="flex flex-wrap gap-1.5">
            {data.associations.map((a, i) => (
              <span key={i} className="inline-flex items-center gap-1.5 text-xs bg-card border rounded-md px-2.5 py-1.5 shadow-sm">
                <Building2 className="w-3 h-3 text-muted-foreground" />
                <span className="font-medium">{a.entity}</span>
                <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded-sm">{a.role}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Renewal Procedure */}
      {data.renewal_procedure && (
        <div>
          <h4 className="text-[10px] uppercase font-bold text-muted-foreground/60 tracking-widest mb-2">Renewal Procedure</h4>
          <div className="border border-dashed rounded-md bg-muted/20 p-3 text-sm">
            <div className="ql-editor p-0 text-sm" dangerouslySetInnerHTML={{ __html: data.renewal_procedure }} />
          </div>
        </div>
      )}

      {/* Documents */}
      {docs.length > 0 && (
        <div>
          <h4 className="text-[10px] uppercase font-bold text-muted-foreground/60 tracking-widest mb-2">Attached Documents</h4>
          <div className="space-y-1">
            {docs.map((doc, idx) => (
              <a key={idx} href={`http://localhost:8080${doc}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-primary hover:underline py-1">
                <FileText className="w-3.5 h-3.5" />
                Document {idx + 1}
                <ExternalLink className="w-3 h-3 opacity-50" />
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Notes */}
      {data.additional_notes && data.additional_notes !== '<p><br></p>' && (
        <div>
          <h4 className="text-[10px] uppercase font-bold text-muted-foreground/60 tracking-widest mb-2">Notes</h4>
          <div className="ql-editor p-0 text-sm border border-dashed rounded-md bg-muted/20 p-3" dangerouslySetInnerHTML={{ __html: data.additional_notes }} />
        </div>
      )}

      {/* Footer actions */}
      <div className="flex gap-2 pt-2 border-t">
        <Link to={`/keys/${data.id}`} className="flex-1">
          <Button variant="outline" className="w-full gap-2 text-sm">
            <ExternalLink className="w-3.5 h-3.5" /> Open Full Page
          </Button>
        </Link>
        <Button variant="outline" className="flex-1 gap-2 text-sm" onClick={onClose}>
          Close
        </Button>
      </div>
    </div>
  );
};

const InfoRow = ({ icon, label, value }) => (
  <div className="flex items-start gap-2">
    <div className="text-muted-foreground mt-0.5 shrink-0">{icon}</div>
    <div>
      <div className="text-[10px] uppercase text-muted-foreground/60 font-bold tracking-wider leading-none mb-0.5">{label}</div>
      <div className="text-sm font-medium leading-tight">{value}</div>
    </div>
  </div>
);

const KeyList = () => {
  const { t } = useLanguage();
  const [keys, setKeys] = useState([]);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalCategory, setModalCategory] = useState('Key');
  const [detailModal, setDetailModal] = useState({ open: false, data: null, loading: false });

  // Filters
  const [filterCategory, setFilterCategory] = useState('all');   // all | Key | Certificate
  const [filterStatus, setFilterStatus] = useState('all');       // all | Active | Archived
  const [filterSubtype, setFilterSubtype] = useState('all');     // all | Private | Public | End-entity | ...
  const [filterUrgency, setFilterUrgency] = useState('all');     // all | expired | critical | warning | safe

  // Sort
  const [sortField, setSortField] = useState('expiration_date');
  const [sortDir, setSortDir] = useState('asc');  // asc = soonest first
  
  const loadData = () => {
    axios.get(`${API_URL}/keys/`, { headers: { Authorization: localStorage.getItem("token") } })
      .then(res => setKeys(res.data)).catch(console.error);
  };

  useEffect(() => { loadData(); }, []);

  const openDetail = (keyId) => {
    setDetailModal({ open: true, data: null, loading: true });
    axios.get(`${API_URL}/keys/${keyId}`, { headers: { Authorization: localStorage.getItem("token") } })
      .then(res => setDetailModal({ open: true, data: res.data, loading: false }))
      .catch(() => setDetailModal({ open: false, data: null, loading: false }));
  };

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortDir(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  // Get unique subtypes for dropdown
  const allSubtypes = [...new Set(keys.map(k => k.subtype).filter(Boolean))];

  // Get unique entities for search
  const allEntities = [...new Set(keys.flatMap(k => (k.associations || []).map(a => a.entity)))];

  const getDaysLeft = (k) => Math.ceil((new Date(k.expiration_date) - new Date()) / (1000 * 60 * 60 * 24));

  // Apply filters
  const filteredKeys = keys.filter(k => {
    // Text search
    if (search) {
      const s = search.toLowerCase();
      const nameMatch = k.name.toLowerCase().includes(s);
      const entityMatch = k.associations && k.associations.some(a => a.entity.toLowerCase().includes(s));
      const appMatch = k.application && k.application.toLowerCase().includes(s);
      const teamMatch = k.responsible_team && k.responsible_team.toLowerCase().includes(s);
      if (!nameMatch && !entityMatch && !appMatch && !teamMatch) return false;
    }
    // Category
    if (filterCategory !== 'all' && k.category !== filterCategory) return false;
    // Status
    if (filterStatus !== 'all' && k.status !== filterStatus) return false;
    // Subtype
    if (filterSubtype !== 'all' && k.subtype !== filterSubtype) return false;
    // Urgency
    if (filterUrgency !== 'all') {
      const days = getDaysLeft(k);
      if (filterUrgency === 'expired' && days >= 0) return false;
      if (filterUrgency === 'critical' && (days < 0 || days > 7)) return false;
      if (filterUrgency === 'warning' && (days <= 7 || days > 30)) return false;
      if (filterUrgency === 'safe' && days <= 30) return false;
    }
    return true;
  });

  // Apply sort
  const sortedKeys = [...filteredKeys].sort((a, b) => {
    let va, vb;
    switch (sortField) {
      case 'name':        va = a.name.toLowerCase(); vb = b.name.toLowerCase(); break;
      case 'category':    va = a.category; vb = b.category; break;
      case 'status':      va = a.status; vb = b.status; break;
      case 'expiration_date': va = new Date(a.expiration_date); vb = new Date(b.expiration_date); break;
      case 'created_at':  va = new Date(a.created_at); vb = new Date(b.created_at); break;
      default:            va = a.name; vb = b.name;
    }
    if (va < vb) return sortDir === 'asc' ? -1 : 1;
    if (va > vb) return sortDir === 'asc' ? 1 : -1;
    return 0;
  });

  // Stats
  const totalActive = keys.filter(k => k.status === 'Active').length;
  const totalArchived = keys.filter(k => k.status === 'Archived').length;
  const totalExpired = keys.filter(k => getDaysLeft(k) < 0).length;
  const totalCritical = keys.filter(k => { const d = getDaysLeft(k); return d >= 0 && d <= 7; }).length;

  const activeFiltersCount = [filterCategory, filterStatus, filterSubtype, filterUrgency].filter(f => f !== 'all').length + (search ? 1 : 0);

  const SortHeader = ({ field, children }) => (
    <th 
      className="px-4 py-3 cursor-pointer select-none hover:bg-muted/50 transition-colors group"
      onClick={() => toggleSort(field)}
    >
      <div className="flex items-center gap-1.5">
        {children}
        <ArrowUpDown className={cn("w-3 h-3 transition-colors", sortField === field ? "text-primary" : "text-muted-foreground/30 group-hover:text-muted-foreground/60")} />
        {sortField === field && (
          <span className="text-[9px] text-primary font-bold">{sortDir === 'asc' ? '↑' : '↓'}</span>
        )}
      </div>
    </th>
  );

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">{t('all_assets')}</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {keys.length} asset{keys.length !== 1 ? 's' : ''} total
            {activeFiltersCount > 0 && ` · ${sortedKeys.length} shown`}
          </p>
        </div>
        {(localStorage.getItem("role") === "admin" || localStorage.getItem("role") === "manager") && (
           <div className="flex gap-3">
              <Button onClick={() => { setModalCategory('Certificate'); setIsModalOpen(true); }} variant="outline" className="gap-2">
                <FileText className="w-4 h-4"/> {t('add_cert')}
              </Button>
              <Button onClick={() => { setModalCategory('Key'); setIsModalOpen(true); }} className="gap-2">
                <Key className="w-4 h-4"/> {t('add_key')}
              </Button>
           </div>
        )}
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <button onClick={() => { setFilterStatus('Active'); setFilterUrgency('all'); }} className={cn("text-left p-3 rounded-lg border transition-all hover:shadow-sm", filterStatus === 'Active' && filterUrgency === 'all' ? "ring-2 ring-green-500/50 border-green-500/30 bg-green-500/5" : "bg-card")}>
          <div className="text-[10px] uppercase font-bold text-muted-foreground/60 tracking-wider">{t('active')}</div>
          <div className="text-2xl font-bold text-green-600">{totalActive}</div>
        </button>
        <button onClick={() => { setFilterStatus('Archived'); setFilterUrgency('all'); }} className={cn("text-left p-3 rounded-lg border transition-all hover:shadow-sm", filterStatus === 'Archived' ? "ring-2 ring-gray-500/50 border-gray-500/30 bg-gray-500/5" : "bg-card")}>
          <div className="text-[10px] uppercase font-bold text-muted-foreground/60 tracking-wider">{t('archived')}</div>
          <div className="text-2xl font-bold text-gray-500">{totalArchived}</div>
        </button>
        <button onClick={() => { setFilterUrgency('expired'); setFilterStatus('all'); }} className={cn("text-left p-3 rounded-lg border transition-all hover:shadow-sm", filterUrgency === 'expired' ? "ring-2 ring-red-500/50 border-red-500/30 bg-red-500/5" : "bg-card")}>
          <div className="text-[10px] uppercase font-bold text-muted-foreground/60 tracking-wider">{t('expired')}</div>
          <div className="text-2xl font-bold text-red-500">{totalExpired}</div>
        </button>
        <button onClick={() => { setFilterUrgency('critical'); setFilterStatus('all'); }} className={cn("text-left p-3 rounded-lg border transition-all hover:shadow-sm", filterUrgency === 'critical' ? "ring-2 ring-orange-500/50 border-orange-500/30 bg-orange-500/5" : "bg-card")}>
          <div className="text-[10px] uppercase font-bold text-muted-foreground/60 tracking-wider">{t('critical')}</div>
          <div className="text-2xl font-bold text-orange-500">{totalCritical}</div>
        </button>
      </div>

      {/* Filters row */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder={t('search_placeholder') || 'Search...'} 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
            className="pl-9 bg-card"
          />
        </div>

        <select 
          className="h-10 rounded-md border bg-card px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          value={filterCategory} 
          onChange={e => { setFilterCategory(e.target.value); setFilterSubtype('all'); }}
        >
          <option value="all">All Categories</option>
          <option value="Key">🔑 Keys</option>
          <option value="Certificate">📄 Certificates</option>
        </select>

        {filterCategory !== 'all' && allSubtypes.length > 0 && (
          <select 
            className="h-10 rounded-md border bg-card px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            value={filterSubtype} 
            onChange={e => setFilterSubtype(e.target.value)}
          >
            <option value="all">All Subtypes</option>
            {allSubtypes
              .filter(st => {
                const matchingKeys = keys.filter(k => k.subtype === st && k.category === filterCategory);
                return matchingKeys.length > 0;
              })
              .map(st => <option key={st} value={st}>{st}</option>)
            }
          </select>
        )}

        <select 
          className="h-10 rounded-md border bg-card px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          value={filterStatus} 
          onChange={e => setFilterStatus(e.target.value)}
        >
          <option value="all">All Status</option>
          <option value="Active">✅ Active</option>
          <option value="Archived">📦 Archived</option>
        </select>

        <select 
          className="h-10 rounded-md border bg-card px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          value={filterUrgency} 
          onChange={e => setFilterUrgency(e.target.value)}
        >
          <option value="all">All Urgency</option>
          <option value="expired">🔴 Expired</option>
          <option value="critical">🟠 Critical (≤7d)</option>
          <option value="warning">🟡 Warning (≤30d)</option>
          <option value="safe">🟢 Safe (&gt;30d)</option>
        </select>

        {activeFiltersCount > 0 && (
          <button 
            onClick={() => { setSearch(''); setFilterCategory('all'); setFilterStatus('all'); setFilterSubtype('all'); setFilterUrgency('all'); }}
            className="h-10 px-3 rounded-md border text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors flex items-center gap-1.5"
          >
            <X className="w-3.5 h-3.5" /> {t('clear_filters_count')} ({activeFiltersCount})
          </button>
        )}
      </div>

      {/* Add modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={modalCategory === 'Certificate' ? "Add New Certificate" : "Add New Key"} maxWidth="max-w-4xl">
         <KeyFormFields 
           category={modalCategory} 
           onSuccess={() => {
             setIsModalOpen(false);
             loadData();
           }} 
         />
      </Modal>

      {/* Detail popup */}
      <Modal isOpen={detailModal.open} onClose={() => setDetailModal({ open: false, data: null, loading: false })} maxWidth="max-w-2xl">
        {detailModal.loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <RefreshCw className="w-8 h-8 text-primary animate-spin mb-3" />
            <p className="text-sm text-muted-foreground">Loading asset details...</p>
          </div>
        ) : (
          <KeyDetailPopup data={detailModal.data} onClose={() => setDetailModal({ open: false, data: null, loading: false })} />
        )}
      </Modal>

      {/* Table */}
      <Card className="overflow-hidden">
        {sortedKeys.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
            <Search className="w-10 h-10 mb-3 opacity-30" />
            <p className="text-sm font-medium">{t('no_assets_match')}</p>
            <p className="text-xs mt-1">{t('try_adjusting')}</p>
          </div>
        ) : (
        <table className="w-full text-sm text-left">
          <thead className="bg-muted text-muted-foreground text-xs uppercase tracking-wider">
            <tr>
              <SortHeader field="name">{t('name') || 'Name'}</SortHeader>
              <SortHeader field="category">{t('category') || 'Type'}</SortHeader>
              <th className="px-4 py-3">{t('entities') || 'Entities'}</th>
              <SortHeader field="status">{t('status') || 'Status'}</SortHeader>
              <SortHeader field="expiration_date">{t('expiration') || 'Expiration'}</SortHeader>
              <th className="px-4 py-3 w-20">{t('action') || 'Action'}</th>
            </tr>
          </thead>
          <tbody>
            {sortedKeys.map(k => {
              const daysLeft = getDaysLeft(k);
              const isExpired = daysLeft < 0;
              return (
              <tr key={k.id} className="border-t hover:bg-muted/50 transition cursor-pointer" onClick={() => openDetail(k.id)}>
                <td className="px-4 py-3 font-medium">
                  <div className="flex items-center gap-2">
                    {k.category === 'Certificate' ? <FileText className="w-4 h-4 text-blue-500 shrink-0" /> : <Key className="w-4 h-4 text-primary shrink-0" />}
                    <span className="truncate max-w-[280px]">{k.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={cn("text-xs border px-1.5 py-0.5 rounded-sm font-medium", 
                    k.category === 'Certificate' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-purple-50 text-purple-700 border-purple-200'
                  )}>
                    {k.subtype || k.category}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {k.associations?.slice(0, 2).map((a, i) => (
                      <span key={i} className="text-xs bg-muted border px-1.5 py-0.5 rounded-sm">{a.entity}</span>
                    ))}
                    {k.associations?.length > 2 && <span className="text-[10px] text-muted-foreground pt-0.5">+{k.associations.length - 2}</span>}
                    {(!k.associations || k.associations.length === 0) && <span className="text-xs text-muted-foreground italic">—</span>}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={cn("px-2 py-1 rounded-full text-xs font-semibold", k.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700')}>
                    {k.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className={cn("text-sm", isExpired ? 'text-red-500 font-bold' : daysLeft <= 7 ? 'text-orange-600 font-bold' : daysLeft <= 30 ? 'text-orange-500 font-medium' : '')}>
                    {new Date(k.expiration_date).toLocaleDateString()}
                    {isExpired && <div className="text-[10px]">Expired {Math.abs(daysLeft)}d ago</div>}
                    {!isExpired && daysLeft <= 30 && <div className="text-[10px]">{daysLeft}d remaining</div>}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <button onClick={(e) => { e.stopPropagation(); openDetail(k.id); }} className="inline-flex items-center gap-1 text-primary hover:text-primary/80 transition font-medium text-sm">
                    <Eye className="w-3.5 h-3.5" /> {t('view')}
                  </button>
                </td>
              </tr>
            );
            })}
          </tbody>
        </table>
        )}
      </Card>

      {/* Results count footer */}
      {sortedKeys.length > 0 && (
        <div className="text-xs text-muted-foreground mt-3 text-right">
          Showing {sortedKeys.length} of {keys.length} assets
          {sortField !== 'expiration_date' && ` · Sorted by ${sortField.replace('_', ' ')}`}
          {sortField === 'expiration_date' && ` · Sorted by expiration ${sortDir === 'asc' ? '(soonest first)' : '(latest first)'}`}
        </div>
      )}
    </Layout>
  );
};

const RENEWAL_TEMPLATES = {
  'Key_Private': '<h4>Private Key Renewal (Internal Generation)</h4><p><strong>SECURITY: Never share the .key file!</strong></p><p>1. Generate a new private key and Certificate Signing Request (CSR):<br><code>openssl req -new -newkey rsa:4096 -nodes -keyout private.key -out request.csr</code></p><p>2. Submit the <b>request.csr</b> to your Certificate Authority.</p><p>3. Once signed, deploy the new certificate and archive the old key safely.</p>',
  'Key_Public': '<h4>Public Key Update (External Provider)</h4><p>1. Retrieve the new public key from the external partner/vendor securely.</p><p>2. Verify the key fingerprint matches the one provided via out-of-band channel:<br><code>ssh-keygen -l -f partner_key.pub</code></p><p>3. Append the new key to the <code>~/.ssh/authorized_keys</code> file or import it into your Application Truststore.</p><p>4. Remove the expired old public key only after successful testing.</p>',
  'Key_Symmetric': '<h4>Symmetric Key Rotation (AES/ChaCha)</h4><p>1. Generate a new high-entropy master key:<br><code>openssl rand -base64 32 > new_secret.key</code></p><p>2. Configure the application to use the new key for <b>encryption</b> while keeping the old key for <b>decryption</b> of existing data (Grace Period).</p><p>3. Once background re-encryption is complete, decommission the old key.</p>',
  'Certificate_Root CA': '<h4>Root CA Management (CRITICAL)</h4><p><strong>Warning:</strong> Root CA renewal impacts the entire infrastructure trust chain.</p><p>1. Perform a Key Ceremony with at least 2 witnesses and HSM air-gapped.</p><p>2. Generate a new Self-Signed Root.</p><p>3. Broadcast the new Root to all client machines/truststores via GPO, MDM or Configuration Management.</p>',
  'Certificate_Intermediate CA': '<h4>Intermediate CA Renewal</h4><p>1. Generate CSR on the Issuing server (Sub-CA).<br>2. Submit CSR to the Root CA for signing.</p><p>3. Re-publish the Certificate Revocation List (CRL) and Authority Information Access (AIA) pointers to ensure client validation doesn\'t break.</p>',
  'Certificate_End-entity': '<h4>Standard App/Web Certificate Renewal</h4><p>1. Generate a CSR on the target server or via Portal.</p><p>2. Have it signed by the Intermediate CA.</p><p>3. Install the resulting certificate along with the full Intermediate Chain.</p>',
  'Certificate_Self-signed': '<h4>Self-signed Certificate Renewal</h4><p>1. Regenerate the self-signed certificate:<br><code>openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365</code></p><p>2. Update the application local storage and restart services.</p>'
};

const KeyFormFields = ({ category, onSuccess }) => {
  const { lang, t } = useLanguage();
  const [formData, setFormData] = useState({ name: '', application: '', responsible_team: '', deployment_location: '', generation_method: '', algorithm: '', expiration_date: '', renewal_procedure: '', category: category, subtype: '' });
  const [teams, setTeams] = useState([]);
  const [options, setOptions] = useState({ entities: [], applications: [], locations: [] });
  const [tempFiles, setTempFiles] = useState([]);
  const [activeTemplateKey, setActiveTemplateKey] = useState('');
  const [associations, setAssociations] = useState([]); // Array of { entity: string, role: string }
  const [suggestionModal, setSuggestionModal] = useState({ open: false, appName: "", entities: [] });

  const handleAcceptSuggestion = () => {
    const newAssocs = [...associations];
    suggestionModal.entities.forEach(entName => {
      newAssocs.push({ entity: entName, role: 'Impacted' });
    });
    setAssociations(newAssocs);
    setSuggestionModal({ ...suggestionModal, open: false });
  };

  

  useEffect(() => {
    axios.get(`${API_URL}/teams/`, { headers: { Authorization: localStorage.getItem("token") } })
      .then(res => setTeams(res.data)).catch(console.error);
    axios.get(`${API_URL}/options`, { headers: { Authorization: localStorage.getItem("token") } })
      .then(res => {
        setOptions({
          entities: res.data.entities || [],
          applications: res.data.applications || [],
          locations: res.data.locations || []
        });
      }).catch(console.error);
  }, []);

  useEffect(() => {
    if (formData.application && formData.application !== '') {
      axios.get(`${API_URL}/app-customers?app=${formData.application}`, { headers: { Authorization: localStorage.getItem("token") } })
        .then(res => {
          if (res.data.length > 0) {
            const appCustomers = res.data.map(c => c.entity_name);
            const alreadyIn = associations.map(a => a.entity);
            const toAdd = appCustomers.filter(c => !alreadyIn.includes(c));
            if (toAdd.length > 0) {
              setSuggestionModal({
                open: true,
                appName: formData.application,
                entities: toAdd
              });
            }
          }
        }).catch(console.error);
    }
  }, [formData.application]);

  const [uploadStatus, setUploadStatus] = useState('idle'); // idle, loading, success, error
  const [error, setError] = useState('');

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if(!file) return;
    setUploadStatus('loading');
    const data = new FormData(); data.append("file", file);
    try {
      const res = await axios.post(`${API_URL}/upload-public-key`, data);
      const { algorithm, expiration_date, name } = res.data;
      
      const newSubtype = category === 'Key' ? 'Public' : 'End-entity';
      const templateKey = `${category}_${newSubtype}`;
      const procedure = RENEWAL_TEMPLATES[templateKey] || '';

      setFormData(prev => ({ 
        ...prev, 
        algorithm: algorithm || prev.algorithm,
        name: name || prev.name,
        expiration_date: expiration_date ? new Date(expiration_date).toISOString().split('T')[0] : prev.expiration_date,
        generation_method: 'Imported/Parsed',
        subtype: newSubtype,
        renewal_procedure: procedure
      }));
      setActiveTemplateKey(templateKey);
      setUploadStatus('success');
      setTimeout(() => setUploadStatus('idle'), 3000);
    } catch(err) { 
      setUploadStatus('error');
      setError("Upload failed or invalid format"); 
    }
  };

      const handleSubtypeChange = (newSubtype) => {
    const templateKey = `${category}_${newSubtype}`;
    const newTemplate = RENEWAL_TEMPLATES[templateKey];
    
    setFormData(prev => {
      const toText = (html) => {
        if (!html) return '';
        return html.replace(/<\/?[^>]+(>|$)/g, " ").replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
      };
      const currentText = toText(prev.renewal_procedure);
      const isEmpty = currentText === '';
      const isOriginalTemplate = Object.values(RENEWAL_TEMPLATES).some(t => {
         const templateText = toText(t);
         return templateText !== '' && templateText === currentText;
      });

      let procedure = prev.renewal_procedure;
      if (isEmpty || isOriginalTemplate) {
          procedure = newTemplate || "";
      }
      return { ...prev, subtype: newSubtype, renewal_procedure: procedure };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = { 
        ...formData, 
        expiration_date: new Date(formData.expiration_date).toISOString(),
        associations: associations
      };
      const res = await axios.post(`${API_URL}/keys/`, payload, { headers: { Authorization: localStorage.getItem("token") } });
      const newId = res.data.id;

      // Upload documents if any
      if (tempFiles.length > 0) {
        for (const file of tempFiles) {
          const form = new FormData();
          form.append("file", file);
          await axios.post(`${API_URL}/keys/${newId}/upload`, form, { headers: { Authorization: localStorage.getItem("token") } });
        }
      }

      onSuccess();
    } catch(err) { setError(err.response?.data?.error || "Error saving key"); }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && <div className="p-3 bg-red-50 text-red-600 text-sm rounded-md">{error}</div>}
      <div className={cn(
        "p-4 border-2 border-dashed rounded-lg text-center transition-all",
        uploadStatus === 'success' ? "border-green-500 bg-green-50" : 
        uploadStatus === 'error' ? "border-red-500 bg-red-50" : 
        "border-muted bg-muted/30 hover:bg-muted/50"
      )}>
        <label className="cursor-pointer flex flex-col items-center gap-2 py-4">
          {uploadStatus === 'loading' ? (
             <RefreshCw className="w-8 h-8 text-primary animate-spin" />
          ) : uploadStatus === 'success' ? (
             <CheckCircle2 className="w-8 h-8 text-green-500" />
          ) : (
             <UploadCloud className="w-8 h-8 text-primary" />
          )}
          <div className="space-y-1">
             <div className="text-sm font-bold">
               {uploadStatus === 'success' ? 'Analysis Complete' : `${t('parse')} ${category} ${t('metadata')}`}
             </div>
             <div className="text-xs text-muted-foreground">
               {t('parse_metadata_info')}
             </div>
          </div>
          <input type="file" className="hidden" onChange={handleUpload} />
        </label>
      </div>

      {category === 'Key' && (
        <div className="p-3 bg-blue-50 border border-blue-100 rounded-lg flex items-start gap-3 mb-2">
          <Shield className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
          <div className="text-[10px] text-blue-700 leading-relaxed italic">
            {t('security_notice')}
          </div>
        </div>
      )}

      <div className="max-h-[60vh] overflow-y-auto pr-2 -mr-2 space-y-6 px-1">
        <div className="space-y-4">
          <div className="space-y-3">
            <label className="text-[10px] uppercase font-bold text-muted-foreground/60 block tracking-widest pl-1">{t('primary_id')}</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <Input placeholder={t('descriptive_name')} value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required/>
              <select 
                className="rounded-md border bg-card px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary w-full"
                value={formData.generation_method}
                onChange={e => setFormData({ ...formData, generation_method: e.target.value })}
                required
              >
                <option value="" disabled hidden>{t('select_method')}</option>
                <option value="Generated">{lang === 'fr' ? 'Générée' : 'Generated'}</option>
                <option value="Imported">{lang === 'fr' ? 'Importée' : 'Imported'}</option>
                <option value="Third Party">{lang === 'fr' ? 'Tierce Partie' : 'Third Party'}</option>
              </select>
              <div className="flex flex-col gap-1">
                <Input type="date" className="h-10" value={formData.expiration_date} onChange={e=>setFormData({...formData, expiration_date: e.target.value})} required/>
                <div className="flex gap-1">
                   <Button type="button" variant="ghost" className="h-5 px-1 text-[10px] flex-1 hover:bg-muted" onClick={(e)=>{ e.preventDefault(); setFormData({...formData, expiration_date: getFutureDate(3)}); }}>+3m</Button>
                   <Button type="button" variant="ghost" className="h-5 px-1 text-[10px] flex-1 hover:bg-muted" onClick={(e)=>{ e.preventDefault(); setFormData({...formData, expiration_date: getFutureDate(12)}); }}>+1y</Button>
                   <Button type="button" variant="ghost" className="h-5 px-1 text-[10px] flex-1 hover:bg-muted" onClick={(e)=>{ e.preventDefault(); setFormData({...formData, expiration_date: getFutureDate(24)}); }}>+2y</Button>
                </div>
              </div>
            </div>
            
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {category === 'Key' ? (
                 ['Private', 'Public', 'Symmetric'].map(st => (
                   <Button 
                     key={st}
                     type="button" 
                     variant={formData.subtype === st ? 'default' : 'outline'}
                     size="sm"
                     className="h-9 px-4 text-xs font-bold uppercase tracking-wider"
                     onClick={(e) => { e.preventDefault(); handleSubtypeChange(st); }}
                   >
                     {st} {lang === 'fr' ? 'Clé' : 'Key'}
                   </Button>
                 ))
              ) : (
                 ['End-entity', 'Intermediate CA', 'Root CA', 'Self-signed'].map(st => (
                   <Button 
                     key={st}
                     type="button" 
                     variant={formData.subtype === st ? 'default' : 'outline'}
                     size="sm"
                     className="h-9 px-3 text-[10px] font-bold uppercase tracking-wider"
                     onClick={(e) => { e.preventDefault(); handleSubtypeChange(st); }}
                   >
                     {st}
                   </Button>
                 ))
              )}
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] uppercase font-bold text-muted-foreground/60 block tracking-widest pl-1">{t('tech_specs')}</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select 
                className="rounded-md border bg-card px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary w-full"
                value={formData.algorithm}
                onChange={e => setFormData({ ...formData, algorithm: e.target.value })}
                required
              >
                <option value="" disabled hidden>{t('algorithm_format')}</option>
                <optgroup label="Asymmetric Keys">
                  <option value="RSA-2048">RSA-2048</option>
                  <option value="RSA-4096">RSA-4096</option>
                  <option value="Ed25519">Ed25519</option>
                  <option value="ECDSA-P256">ECDSA P-256</option>
                  <option value="ECDSA-P384">ECDSA P-384</option>
                </optgroup>
                <optgroup label="Symmetric Keys">
                  <option value="AES-128-GCM">AES-128 GCM</option>
                  <option value="AES-256-GCM">AES-256 GCM</option>
                  <option value="AES-256-CBC">AES-256 CBC</option>
                  <option value="ChaCha20-Poly1305">ChaCha20-Poly1305</option>
                </optgroup>
                <optgroup label="Certificates">
                  <option value="X509v3 (SHA256)">X509v3 (SHA256)</option>
                  <option value="X509v3 (SHA512)">X509v3 (SHA512)</option>
                  <option value="P12/PFX">P12/PFX Container</option>
                </optgroup>
                <option value="Other">Other (Custom)</option>
              </select>
            </div>
          </div>

          <div className="space-y-3">
             <label className="text-[10px] uppercase font-bold text-muted-foreground/60 block tracking-widest pl-1">{t('org_context')}</label>
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <SearchableSelect options={options.applications} placeholder={t('application')} value={formData.application} onChange={val => setFormData({...formData, application: val})} required />
                <SearchableSelect options={teams.map(t => t.name)} placeholder={lang === 'fr' ? 'Équipe Responsable' : 'Responsible Team'} value={formData.responsible_team} onChange={val => setFormData({...formData, responsible_team: val})} required />
                <SearchableSelect options={options.locations} placeholder={lang === 'fr' ? 'Lieu de Déploiement' : 'Deployment Location'} value={formData.deployment_location} onChange={val => setFormData({...formData, deployment_location: val})} required />
             </div>

             <div className="mt-4 space-y-3">
                <div className="flex justify-between items-center bg-muted/30 p-2 rounded-t-md border border-b-0">
                  <label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest pl-1">{t('impacted_entities')}</label>
                  <Button type="button" variant="outline" size="sm" className="h-6 text-[10px] uppercase font-bold" onClick={(e) => { e.preventDefault(); setAssociations([...associations, { entity: '', role: 'Impacted' }]); }}>
                    <Plus className="w-3 h-3 mr-1" /> {t('add_association')}
                  </Button>
                </div>
                <div className="space-y-2 border p-3 rounded-b-md bg-card/50">
                  {associations.map((assoc, idx) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <div className="flex-1">
                        <SearchableSelect 
                          options={options.entities} 
                          placeholder={t('select_entity')} 
                          value={assoc.entity} 
                          onChange={val => {
                            const newAssoc = [...associations];
                            newAssoc[idx].entity = typeof val === 'string' ? val : val.value;
                            setAssociations(newAssoc);
                          }}
                        />
                      </div>
                      <select 
                        className="rounded-md border bg-card px-2 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary w-32"
                        value={assoc.role}
                        onChange={e => {
                          const newAssoc = [...associations];
                          newAssoc[idx].role = e.target.value;
                          setAssociations(newAssoc);
                        }}
                      >
                        <option value="Impacted">Impacted</option>
                        <option value="Responsible">Responsible</option>
                        <option value="Provider">Provider</option>
                        <option value="Signer">Signer</option>
                        <option value="Auditor">Auditor</option>
                      </select>
                      <Button type="button" variant="ghost" size="sm" className="h-8 w-8 p-0 text-destructive hover:bg-destructive/10" onClick={(e) => { e.preventDefault(); setAssociations(associations.filter((_, i) => i !== idx)); }}>
                        <Plus className="w-4 h-4 rotate-45" />
                      </Button>
                    </div>
                  ))}
                  {associations.length === 0 && <p className="text-[10px] text-muted-foreground italic pl-1 text-center py-2">No additional entities associated.</p>}
                </div>
             </div>
          </div>

          <div className="space-y-3">
             <label className="text-[10px] uppercase font-bold text-muted-foreground/60 block tracking-widest pl-1">{lang === 'fr' ? 'Procédure de Renouvellement' : 'Renewal Procedure'}</label>
             <div className="rounded-md border focus-within:ring-2 focus-within:ring-primary overflow-hidden bg-card">
               <ReactQuill theme="snow" value={formData.renewal_procedure} onChange={(val) => setFormData({...formData, renewal_procedure: val})} className="border-none" />
             </div>
          </div>

          <div className="space-y-3">
             <label className="text-[10px] uppercase font-bold text-muted-foreground/60 block tracking-widest pl-1">{t('attach_file')}</label>
             <div className="border border-dashed rounded-lg p-4 bg-muted/20">
                <input type="file" id="doc-upload-create" className="hidden" multiple onChange={e => setTempFiles([...tempFiles, ...Array.from(e.target.files)])} />
                <div className="flex flex-wrap gap-2 mb-3">
                   {tempFiles.map((f, i) => (
                     <div key={i} className="flex items-center gap-2 bg-card border px-3 py-1.5 rounded-md text-xs font-medium shadow-sm group">
                        <FileText className="w-3.5 h-3.5 text-primary" />
                        <span className="truncate max-w-[150px] text-[11px]">{f.name}</span>
                        <button type="button" onClick={() => setTempFiles(tempFiles.filter((_, idx) => idx !== i))} className="text-muted-foreground hover:text-destructive">
                          <Plus className="w-3.5 h-3.5 rotate-45" />
                        </button>
                     </div>
                   ))}
                   <label htmlFor="doc-upload-create" className="flex items-center gap-2 bg-primary/10 border border-primary/20 px-3 py-1.5 rounded-md text-[11px] font-bold text-primary cursor-pointer hover:bg-primary/20 transition-colors">
                      <PlusCircle className="w-3.5 h-3.5" /> {t('attach_file')}
                   </label>
                </div>
                <p className="text-[10px] text-muted-foreground pl-1">{t('attach_file_info')}</p>
             </div>
          </div>
        </div>
      </div>

      <div className="flex gap-3 pt-4 border-t sticky bottom-0 bg-card">
         <Button type="button" variant="outline" className="flex-1" onClick={onSuccess}>{t('cancel')}</Button>
         <Button type="submit" className="flex-1" disabled={uploadStatus === 'loading'}>{t('register')}</Button>
      </div>

      <Modal isOpen={suggestionModal.open} onClose={() => setSuggestionModal({ ...suggestionModal, open: false })} title={t('import_app_entities')}>
         <div className="space-y-4">
            <p className="text-sm text-muted-foreground" dangerouslySetInnerHTML={{ __html: t('impacted_description').replace('{appName}', suggestionModal.appName).replace('{count}', suggestionModal.entities.length) }} />
            <div className="max-h-32 overflow-y-auto border rounded-md p-2 bg-muted/20">
               {suggestionModal.entities.map(e => (
                 <div key={e} className="text-xs font-medium py-1 border-b last:border-0">{e}</div>
               ))}
            </div>
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
               <Button type="button" variant="ghost" onClick={() => setSuggestionModal({ ...suggestionModal, open: false })} className="flex-1">{t('skip')}</Button>
               <Button type="button" onClick={handleAcceptSuggestion} className="flex-1">{t('import_all')}</Button>
            </div>
         </div>
      </Modal>
    </form>
  );
};

const KeyForm = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  return (
    <Layout>
      <h1 className="text-3xl font-bold mb-6">{t('add_new')}</h1>
      <Card className="p-6 max-w-2xl">
        <KeyFormFields category="Key" onSuccess={() => navigate('/keys')} />
      </Card>
    </Layout>
  );
};

const KeyDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [data, setData] = useState(null);
  const [notes, setNotes] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [teams, setTeams] = useState([]);
  const [options, setOptions] = useState({ entities: [], applications: [], locations: [] });
  const [renewModal, setRenewModal] = useState({ open: false, date: '', loading: false });
  const toast = useToast();

  const userRole = localStorage.getItem("role") || "user";
  const canEdit = userRole === "admin" || userRole === "manager";

  const loadData = () => axios.get(`${API_URL}/keys/${id}`, { headers: { Authorization: localStorage.getItem("token") } }).then(res => { 
    setData(res.data); 
    setNotes(res.data.additional_notes || "");
    setEditData(res.data);
  }).catch(console.error);

  useEffect(() => { 
    loadData(); 
    axios.get(`${API_URL}/teams/`, { headers: { Authorization: localStorage.getItem("token") } })
      .then(res => setTeams(res.data)).catch(console.error);
    axios.get(`${API_URL}/options`, { headers: { Authorization: localStorage.getItem("token") } })
      .then(res => setOptions({ 
        entities: res.data.entities || [], 
        applications: res.data.applications || [], 
        locations: res.data.locations || [] 
      })).catch(console.error);
  }, [id]);

  const openRenewModal = () => {
    setRenewModal({ open: true, date: getFutureDate(12), loading: false });
  };

  const handleRenewSubmit = async () => {
    if (!renewModal.date) return;
    setRenewModal(prev => ({ ...prev, loading: true }));
    try {
      await axios.post(`${API_URL}/keys/${id}/renew`, { expiration_date: new Date(renewModal.date).toISOString() });
      toast('Key renewed successfully');
      setRenewModal({ open: false, date: '', loading: false });
      loadData();
    } catch(e) { 
      toast('Renew failed', 'error'); 
      setRenewModal(prev => ({ ...prev, loading: false }));
    }
  };

  const handleSaveAllFields = async () => {
    try {
      await axios.put(`${API_URL}/keys/${id}`, { ...editData, additional_notes: notes }, { headers: { Authorization: localStorage.getItem("token") } });
      toast('Key metadata updated successfully');
      setIsEditing(false);
      loadData();
    } catch(e) { toast('Failed to update key metadata', 'error'); }
  };

  const handleUploadDoc = async (e) => {
    const file = e.target.files[0];
    if(!file) return;
    const form = new FormData(); form.append("file", file);
    try {
      await axios.post(`${API_URL}/keys/${id}/upload`, form, { headers: { Authorization: localStorage.getItem("token") } });
      toast('Document attached successfully');
      loadData();
    } catch(err) { toast('Upload failed', 'error'); }
  };

  if(!data) return <Layout>{t('loading')}</Layout>;

  const docs = data.document_paths ? data.document_paths.split(',') : [];

  return (
    <Layout>
      <div className="mb-4">
        <Link to="/keys" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" /> {t('back_to_assets')}
        </Link>
      </div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", data.category === 'Certificate' ? 'bg-blue-500/10 text-blue-500' : 'bg-primary/10 text-primary')}>
              {data.category === 'Certificate' ? <FileText className="w-5 h-5" /> : <Key className="w-5 h-5" />}
            </div>
            <div>
              <h1 className="text-2xl font-bold">{data.name}</h1>
              <div className="flex items-center gap-2 mt-0.5">
                {data.subtype && <span className="text-xs bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">{data.subtype}</span>}
                <span className="text-sm text-muted-foreground">{data.application || 'No App'}</span>
              </div>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
           {canEdit && (
             !isEditing ? 
                <Button onClick={() => setIsEditing(true)} variant="outline" className="gap-2"><Pencil className="w-3.5 h-3.5" /> {t('edit')}</Button> :
                <Button onClick={handleSaveAllFields} className="bg-green-600 hover:bg-green-700 gap-2"><Check className="w-4 h-4" /> {t('save_changes')}</Button>
           )}
           {isEditing && <Button onClick={() => { setIsEditing(false); setEditData(data); }} variant="outline">{t('cancel')}</Button>}
           {data.status === 'Active' && canEdit && !isEditing && <Button onClick={openRenewModal} className="gap-2"><RefreshCw className="w-4 h-4"/> {t('renew')}</Button>}
        </div>
      </div>

      {/* Renew Modal */}
      <Modal isOpen={renewModal.open} onClose={() => setRenewModal({ open: false, date: '', loading: false })} title="Renew Asset">
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border">
            <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center", data.category === 'Certificate' ? 'bg-blue-500/10 text-blue-500' : 'bg-primary/10 text-primary')}>
              {data.category === 'Certificate' ? <FileText className="w-5 h-5" /> : <Key className="w-5 h-5" />}
            </div>
            <div>
              <p className="font-medium text-sm">{data.name}</p>
              <p className="text-xs text-muted-foreground">Current expiration: {new Date(data.expiration_date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium block mb-1.5">New Expiration Date</label>
            <Input 
              type="date" 
              value={renewModal.date} 
              onChange={e => setRenewModal(prev => ({ ...prev, date: e.target.value }))}
              min={new Date().toISOString().split('T')[0]}
            />
          </div>

          <div>
            <label className="text-xs text-muted-foreground block mb-1.5">Quick select</label>
            <div className="flex gap-2">
              <Button type="button" variant="outline" className="flex-1 h-8 text-xs" onClick={() => setRenewModal(prev => ({ ...prev, date: getFutureDate(3) }))}>+3 months</Button>
              <Button type="button" variant="outline" className="flex-1 h-8 text-xs" onClick={() => setRenewModal(prev => ({ ...prev, date: getFutureDate(6) }))}>+6 months</Button>
              <Button type="button" variant="outline" className="flex-1 h-8 text-xs" onClick={() => setRenewModal(prev => ({ ...prev, date: getFutureDate(12) }))}>+1 year</Button>
              <Button type="button" variant="outline" className="flex-1 h-8 text-xs" onClick={() => setRenewModal(prev => ({ ...prev, date: getFutureDate(24) }))}>+2 years</Button>
            </div>
          </div>

          {renewModal.date && (
            <p className="text-xs text-muted-foreground text-center">
              New expiration: <span className="font-bold text-foreground">{new Date(renewModal.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })}</span>
            </p>
          )}

          <div className="flex gap-3 pt-2">
            <Button variant="outline" className="flex-1" onClick={() => setRenewModal({ open: false, date: '', loading: false })}>Cancel</Button>
            <Button 
              className="flex-1 gap-2" 
              onClick={handleRenewSubmit}
              disabled={!renewModal.date || renewModal.loading}
            >
              {renewModal.loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
              {renewModal.loading ? 'Renewing...' : 'Confirm Renewal'}
            </Button>
          </div>
        </div>
      </Modal>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6 text-sm">
          <h2 className="text-xl font-bold mb-4">General Information</h2>
          {isEditing ? (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-xs text-muted-foreground block mb-1">Name</label><Input value={editData.name} onChange={e=>setEditData({...editData, name: e.target.value})} /></div>
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Category</label>
                  <select className="flex h-10 w-full rounded-md border bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" value={editData.category} onChange={e=>setEditData({...editData, category: e.target.value})}>
                    <option value="Key">Key</option>
                    <option value="Certificate">Certificate</option>
                  </select>
                </div>
                <div className="flex gap-2">
                  
                </div>
                <SearchableSelect label="Application" options={options.applications} value={editData.application} onChange={val => setEditData({...editData, application: val})} />
                <div><label className="text-xs text-muted-foreground block mb-1">Gen. Method</label><Input value={editData.generation_method} onChange={e=>setEditData({...editData, generation_method: e.target.value})} /></div>
                <div><label className="text-xs text-muted-foreground block mb-1">Algorithm</label><Input value={editData.algorithm} onChange={e=>setEditData({...editData, algorithm: e.target.value})} /></div>


                <SearchableSelect label="Responsible Team" options={teams.map(t => t.name)} value={editData.responsible_team || ''} onChange={val => setEditData({...editData, responsible_team: val})} />
                <SearchableSelect label="Location" options={options.locations} value={editData.deployment_location} onChange={val => setEditData({...editData, deployment_location: val})} />
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Expiration</label>
                  <Input type="date" value={editData.expiration_date ? new Date(editData.expiration_date).toISOString().split('T')[0] : ''} onChange={e=>setEditData({...editData, expiration_date: new Date(e.target.value).toISOString()})} />
                  <div className="flex gap-1 mt-1">
                    <Button type="button" variant="outline" className="h-6 px-1 text-xs flex-1 whitespace-nowrap" onClick={()=>setEditData({...editData, expiration_date: new Date(getFutureDate(3)).toISOString()})}>+3 mo</Button>
                    <Button type="button" variant="outline" className="h-6 px-1 text-xs flex-1 whitespace-nowrap" onClick={()=>setEditData({...editData, expiration_date: new Date(getFutureDate(6)).toISOString()})}>+6 mo</Button>
                    <Button type="button" variant="outline" className="h-6 px-1 text-xs flex-1 whitespace-nowrap" onClick={()=>setEditData({...editData, expiration_date: new Date(getFutureDate(12)).toISOString()})}>+1 yr</Button>
                    <Button type="button" variant="outline" className="h-6 px-1 text-xs flex-1 whitespace-nowrap" onClick={()=>setEditData({...editData, expiration_date: new Date(getFutureDate(24)).toISOString()})}>+2 yrs</Button>
                  </div>
                </div>
              </div>
            </>
          ) : (
             <dl className="grid grid-cols-2 gap-y-4">
               <dt className="text-muted-foreground font-medium flex items-center gap-2">
                 {data.category === 'Certificate' ? <FileText className="w-4 h-4"/> : <Key className="w-4 h-4"/>}
                 Type
               </dt><dd className="font-bold">{data.category}</dd>
               <dt className="text-muted-foreground">Status</dt><dd className="font-medium">{data.status}</dd>
               
               <dt className="text-muted-foreground">Application</dt><dd className="font-medium">{data.application || 'N/A'}</dd>
               <dt className="text-muted-foreground">Gen. Method</dt><dd className="font-medium">{data.generation_method || 'N/A'}</dd>
               <dt className="text-muted-foreground">Algorithm</dt><dd className="font-medium">{data.algorithm}</dd>
               <dt className="text-muted-foreground">Expiration</dt><dd className="font-medium">{new Date(data.expiration_date).toLocaleDateString()}</dd>
               <dt className="text-muted-foreground">Responsible</dt><dd className="font-medium">{data.responsible_team || 'N/A'}</dd>
               <dt className="text-muted-foreground">Location</dt><dd className="font-medium">{data.deployment_location || 'N/A'}</dd>

               {data.previous_key_id && (
                 <><dt className="text-muted-foreground">Previous Key</dt><dd className="text-primary cursor-pointer hover:underline" onClick={()=>navigate(`/keys/${data.previous_key_id}`)}>View Key #{data.previous_key_id}</dd></>
               )}
             </dl>
          )}


        </Card>

        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="text-xl font-bold mb-2">Renewal & Documents</h2>
            <p className="text-xs text-muted-foreground mb-4">Optional isolated procedure including support documents if needed.</p>
            
            {isEditing ? (
               <div className="mb-4 bg-background border border-orange-200 bg-orange-50/10 rounded-md">
                 <ReactQuill theme="snow" value={editData.renewal_procedure || ''} onChange={(val) => setEditData({...editData, renewal_procedure: val})} />
               </div>
            ) : (
               <div className="w-full min-h-[8rem] p-3 border border-dashed rounded-md bg-muted/20 mb-4 whitespace-normal">
                 {data.renewal_procedure ? (
                    <div className="ql-editor p-0 text-sm" dangerouslySetInnerHTML={{ __html: data.renewal_procedure }} />
                 ) : (
                    <span className="text-muted-foreground italic">No renewal procedure specified.</span>
                 )}
               </div>
            )}

            <div className="border-t pt-4 mt-2">
               <h3 className="font-medium mb-3">Attached Documents (Procedure/Proofs)</h3>
               <div className="mb-4">
                  {docs.length === 0 ? <p className="text-muted-foreground text-sm">No files attached.</p> : (
                    <ul className="list-disc pl-5 space-y-1 mb-4">
                      {docs.map((doc, idx) => (
                        <li key={idx}><a href={`http://localhost:8080${doc}`} target="_blank" rel="noreferrer" className="text-primary text-sm hover:underline font-medium">View Document {idx + 1}</a></li>
                      ))}
                    </ul>
                  )}
               </div>
               {canEdit && (
                 <label className="cursor-pointer inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-4 py-2 bg-secondary text-secondary-foreground hover:bg-secondary/80 border mt-2">
                   <UploadCloud className="w-4 h-4 mr-2" /> Attach a file
                   <input type="file" className="hidden" onChange={handleUploadDoc} />
                 </label>
               )}
            </div>

            <div className="border-t pt-4 mt-4">
               <h3 className="font-medium mb-3">Notes</h3>
               {isEditing ? (
                 <div className="bg-background border rounded-md">
                   <ReactQuill theme="snow" value={notes} onChange={(val) => setNotes(val)} />
                 </div>
               ) : (
                 <div className="w-full min-h-[4rem] p-3 border border-dashed rounded-md bg-muted/20 whitespace-normal">
                   {notes && notes !== '<p><br></p>' ? (
                     <div className="ql-editor p-0 text-sm" dangerouslySetInnerHTML={{ __html: notes }} />
                   ) : (
                     <span className="text-muted-foreground italic text-sm">No notes.</span>
                   )}
                 </div>
               )}
               {isEditing && <p className="text-xs text-muted-foreground mt-2">Click 'Save Changes' to save notes.</p>}
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

const ReportPage = () => {
  const { t } = useLanguage();
  const [keys, setKeys] = useState([]);
  const [selectedEntity, setSelectedEntity] = useState('');
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    axios.get(`${API_URL}/keys/`, { headers: { Authorization: localStorage.getItem("token") } })
      .then(res => setKeys(res.data)).catch(console.error);
  }, []);

  const uniqueEntities = [...new Set(keys.flatMap(k => k.associations?.map(a => a.entity) || []))];

  const reportKeys = keys.filter(k => {
    if(!selectedEntity) return false;
    if(!k.associations?.some(a => a.entity === selectedEntity)) return false;
    if(filterType === 'action') {
       // "Action to perform by entity" usually applies to Third Party assets
       return k.generation_method === 'Third Party';
    }
    return true;
  });

  return (
    <Layout>
      <PrintReportWrapper title={`Regulatory Compliance - ${selectedEntity}`}>
        {selectedEntity ? (
          <div className="space-y-8">
            <div className="text-center p-6 border-2 border-primary/10 rounded-2xl bg-primary/5 mb-8">
              <h1 className="text-3xl font-black tracking-tight text-primary">Compliance Status Report</h1>
              <p className="text-sm text-primary/60 font-medium mt-1">Entity Scope: <span className="text-primary">{selectedEntity}</span></p>
              <div className="flex justify-center gap-12 mt-4 text-xs font-bold uppercase tracking-widest">
                <div className="text-center">
                  <p className="text-muted-foreground mb-1">Total Assets</p>
                  <p className="text-xl text-primary">{reportKeys.length}</p>
                </div>
                <div className="text-center">
                  <p className="text-muted-foreground mb-1">Generated By</p>
                  <p className="text-xl text-primary">{localStorage.getItem("username") || 'System'}</p>
                </div>
              </div>
            </div>

            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-primary text-white text-left">
                  <th className="px-4 py-3 border border-primary first:rounded-tl-lg font-black uppercase text-[10px]">Asset Name</th>
                  <th className="px-4 py-3 border border-primary font-black uppercase text-[10px]">Expiration</th>
                  <th className="px-4 py-3 border border-primary font-black uppercase text-[10px]">Resp. Team</th>
                  <th className="px-4 py-3 border border-primary last:rounded-tr-lg font-black uppercase text-[10px]">Location</th>
                </tr>
              </thead>
              <tbody>
                {reportKeys.length === 0 ? (
                  <tr><td colSpan="4" className="px-4 py-12 text-center text-muted-foreground italic border">No security assets found in the selected scope.</td></tr>
                ) : reportKeys.map(k => (
                  <tr key={k.id} className="border-b border-gray-200 even:bg-gray-50/50 hover:bg-gray-100/50 transition-colors">
                    <td className="px-4 py-3 font-bold text-primary">{k.name}</td>
                    <td className="px-4 py-3 font-medium text-red-600">{new Date(k.expiration_date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })}</td>
                    <td className="px-4 py-3 text-gray-600">{k.responsible_team || 'N/A'}</td>
                    <td className="px-4 py-3 text-gray-600 italic">{k.deployment_location || 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            <div className="mt-8 p-4 bg-gray-900 text-white rounded-lg">
               <h4 className="text-xs font-black uppercase mb-2 tracking-widest text-primary-foreground/70">Compliance Declaration</h4>
               <p className="text-[10px] leading-relaxed opacity-80">
                 This document certifies the current state of cryptographic assets and their associated expiration dates for the specified entity. 
                 The data provided is extracted from the KeyTrack central repository as of the generation date mentioned in the header.
               </p>
            </div>
          </div>
        ) : (
          <div className="h-64 flex items-center justify-center border-2 border-dashed rounded-2xl opacity-20 italic">
            Select an entity to generate the compliance view.
          </div>
        )}
      </PrintReportWrapper>

      <div className="print:hidden">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">PDF Reports Generator</h1>
          {reportKeys.length > 0 && <Button onClick={() => exportToExcel(reportKeys, `Report-${selectedEntity}`)} className="gap-2"><Download className="w-4 h-4"/> Export to Excel</Button>}
        </div>

        <Card className="p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4 text-primary flex items-center gap-2"><SlidersHorizontal className="w-5 h-5"/> Report Filtering</h2>
          <div className="flex gap-4">
            <SearchableSelect 
              className="w-full md:w-1/3"
              options={uniqueEntities} 
              placeholder="Select Entity..." 
              value={selectedEntity} 
              onChange={setSelectedEntity} 
            />
            <select 
              className="flex h-10 w-full md:w-1/3 rounded-md border bg-card px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary font-medium"
              value={filterType} 
              onChange={e => setFilterType(e.target.value)}
            >
              <option value="all">Comprehensive entity scope</option>
              <option value="action">Third-Party action items only</option>
            </select>
          </div>
        </Card>

        {selectedEntity && (
          <Card className="p-1 overflow-hidden">
            <div className="bg-muted/30 p-4 border-b flex justify-between items-center">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <FileText className="w-3 h-3 text-primary" /> Previewing Document
              </p>
              <span className="text-[10px] bg-primary text-white px-2 py-0.5 rounded font-black tracking-widest uppercase">Draft</span>
            </div>
            <div className="p-8 scale-[0.98] transform origin-top">
              <div className="text-center mb-8 pb-4 border-b">
                <h1 className="text-3xl font-bold mb-2">KeyTrack Management Report</h1>
                <h2 className="text-xl text-muted-foreground">Entity: {selectedEntity}</h2>
                <p className="text-sm text-muted-foreground font-medium mt-1">Scope: {filterType === 'all' ? 'All associated assets' : 'Third-Party actions required'}</p>
                <p className="text-[10px] text-muted-foreground/60 mt-2 uppercase tracking-widest">Report created on {new Date().toLocaleDateString()}</p>
              </div>

              <table className="w-full text-sm text-left">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 border-b font-bold uppercase text-[10px]">Asset Reference</th>
                    <th className="px-4 py-3 border-b font-bold uppercase text-[10px]">Expiration Date</th>
                    <th className="px-4 py-3 border-b font-bold uppercase text-[10px]">Responsible Team</th>
                    <th className="px-4 py-3 border-b font-bold uppercase text-[10px]">Location</th>
                  </tr>
                </thead>
                <tbody>
                  {reportKeys.length === 0 ? (
                    <tr><td colSpan="4" className="px-4 py-12 text-center text-muted-foreground italic">No assets found for the selected entity.</td></tr>
                  ) : reportKeys.map(k => (
                    <tr key={k.id} className="border-b last:border-0">
                      <td className="px-4 py-3 font-semibold text-primary">{k.name}</td>
                      <td className="px-4 py-3 font-medium text-red-500">{new Date(k.expiration_date).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-muted-foreground">{k.responsible_team || 'N/A'}</td>
                      <td className="px-4 py-3 text-muted-foreground italic">{k.deployment_location || 'N/A'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </Layout>
  );
};

const TeamDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [data, setData] = useState(null);

  useEffect(() => {
    axios.get(`${API_URL}/teams/${id}`, { headers: { Authorization: localStorage.getItem("token") } })
      .then(res => setData(res.data))
      .catch(console.error);
  }, [id]);

  if (!data) return <Layout><div className="flex justify-center p-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div></Layout>;

  return (
    <Layout>
      <div className="flex items-center gap-4 mb-8">
        <Button variant="outline" onClick={() => navigate('/users')} size="sm">Back</Button>
        <h1 className="text-3xl font-bold">{data.team.name}</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 md:col-span-1">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Users className="w-5 h-5"/> Team Info</h2>
          <div className="space-y-4">
            <div>
              <label className="text-xs text-muted-foreground uppercase font-bold">Team Name</label>
              <p className="font-medium text-lg">{data.team.name}</p>
            </div>
            <div>
              <label className="text-xs text-muted-foreground uppercase font-bold">Description</label>
              <p className="text-sm">{data.team.description || <span className="italic">No description</span>}</p>
            </div>
            <div>
              <label className="text-xs text-muted-foreground uppercase font-bold">Created At</label>
              <p className="text-sm">{new Date(data.team.created_at).toLocaleDateString()}</p>
            </div>
          </div>
        </Card>

        <div className="md:col-span-2 space-y-6">
          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4">Members ({data.members.length})</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {data.members.map(u => (
                <div key={u.id} className="p-3 rounded-lg border bg-muted/30 flex justify-between items-center">
                  <span className="font-medium">{u.username}</span>
                  <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 bg-primary/10 text-primary rounded">{u.role}</span>
                </div>
              ))}
              {data.members.length === 0 && <p className="text-sm text-muted-foreground italic col-span-2">This team has no members.</p>}
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><KeyRound className="w-5 h-5"/> Managed Keys ({data.keys.length})</h2>
            <div className="space-y-3">
              {data.keys.map(k => (
                <div key={k.id} className="p-4 rounded-lg border hover:border-primary transition group cursor-pointer" onClick={() => navigate(`/keys/${k.id}`)}>
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="font-bold group-hover:text-primary transition">{k.name}</h3>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-muted font-medium text-muted-foreground">{k.status}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                    <div>Client: <span className="text-foreground">{k.client}</span></div>
                    <div>Exp: <span className="text-foreground">{new Date(k.expiration_date).toLocaleDateString()}</span></div>
                  </div>
                </div>
              ))}
              {data.keys.length === 0 && <p className="text-sm text-muted-foreground italic">No keys are currently assigned to this team.</p>}
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

const UsersPage = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [users, setUsers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [newUser, setNewUser] = useState({ username: '', password: '', role: 'user', team_id: '' });
  const [newTeam, setNewTeam] = useState({ name: '', description: '' });
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState({ open: false, type: null, id: null, message: '', title: '' });
  const [error, setError] = useState('');
  
  const userRole = localStorage.getItem("role") || "user";
  const canManageTeams = userRole === "admin";
  const canManageUsers = userRole === "admin" || userRole === "manager";

  const loadData = async () => {
    try {
      const uRes = await axios.get(`${API_URL}/users/`, { headers: { Authorization: localStorage.getItem("token") } });
      setUsers(uRes.data);
      if (canManageTeams) {
        const tRes = await axios.get(`${API_URL}/teams/`, { headers: { Authorization: localStorage.getItem("token") } });
        setTeams(tRes.data);
      }
    } catch (e) { console.error(e); }
  };

  useEffect(() => { loadData(); }, []);

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    if (!newTeam.name) return;
    setError('');
    try {
      await axios.post(`${API_URL}/teams/`, newTeam, { headers: { Authorization: localStorage.getItem("token") } });
      setNewTeam({ name: '', description: '' });
      setIsTeamModalOpen(false);
      loadData();
    } catch (e) { setError(e.response?.data?.error || "Failed to create team"); }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = { ...newUser };
      if (payload.team_id) payload.team_id = parseInt(payload.team_id, 10);
      else delete payload.team_id;
      
      await axios.post(`${API_URL}/users/`, payload, { headers: { Authorization: localStorage.getItem("token") } });
      setNewUser({ username: '', password: '', role: 'user', team_id: '' });
      setIsUserModalOpen(false);
      loadData();
    } catch (e) { setError(e.response?.data?.error || "Failed to create user"); }
  };

  const handleUpdateTeam = async (userId, newTeamId) => {
    try {
      const payload = newTeamId ? { team_id: parseInt(newTeamId, 10) } : { clear_team: true };
      await axios.put(`${API_URL}/users/${userId}`, payload, { headers: { Authorization: localStorage.getItem("token") } });
      loadData();
    } catch (e) { alert("Failed to update team"); }
  };

  const handleUpdateRole = async (userId, newRole) => {
    try {
      await axios.put(`${API_URL}/users/${userId}`, { role: newRole }, { headers: { Authorization: localStorage.getItem("token") } });
      loadData();
    } catch (e) { alert("Failed to update role"); }
  };

  const handleUpdateTeamData = async (teamId, currentName, currentDesc) => {
    const newName = prompt("Enter new team name:", currentName);
    if (newName === null) return;
    const newDesc = prompt("Enter new team description (optional):", currentDesc || "");
    if (newDesc === null) return;
    try {
      await axios.put(`${API_URL}/teams/${teamId}`, { name: newName, description: newDesc }, { headers: { Authorization: localStorage.getItem("token") } });
      loadData();
    } catch (e) { alert("Failed to update team"); }
  };

  const handleDeleteTeam = async () => {
    if (!confirmDelete.id) return;
    try {
      await axios.delete(`${API_URL}/teams/${confirmDelete.id}`, { headers: { Authorization: localStorage.getItem("token") } });
      loadData();
    } catch (e) { alert("Failed to delete team"); }
  };

  const handleDeleteUser = async () => {
    if (!confirmDelete.id) return;
    try {
      await axios.delete(`${API_URL}/users/${confirmDelete.id}`, { headers: { Authorization: localStorage.getItem("token") } });
      loadData();
    } catch (e) { alert("Failed to delete user"); }
  };

  if (!canManageUsers) return <Layout>Access Denied</Layout>;

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">User Management</h1>
        <div className="flex gap-3">
          {canManageTeams && (
            <Button onClick={() => setIsTeamModalOpen(true)} className="gap-2">
              <PlusCircle className="w-4 h-4" /> Add Team
            </Button>
          )}
          <Button onClick={() => setIsUserModalOpen(true)} className="gap-2">
            <PlusCircle className="w-4 h-4" /> Add User
          </Button>
        </div>
      </div>

      <Modal isOpen={isUserModalOpen} onClose={() => setIsUserModalOpen(false)} title="Add New User">
        <form onSubmit={handleCreateUser} className="flex flex-col gap-4" autoComplete="off">
          {/* Honeypot to catch browser autofill */}
          <input type="text" name="prevent_autofill" style={{display:'none'}} tabIndex="-1" />
          <input type="password" name="password_fake" style={{display:'none'}} tabIndex="-1" />

          <Input placeholder="Username" value={newUser.username} onChange={e=>setNewUser({...newUser, username: e.target.value})} required autoComplete="none"/>
          <Input type="password" placeholder="Password" value={newUser.password} onChange={e=>setNewUser({...newUser, password: e.target.value})} required autoComplete="new-password"/>
          {canManageTeams && (
            <>
              <select className="flex h-10 w-full rounded-md border bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" value={newUser.role} onChange={e=>setNewUser({...newUser, role: e.target.value})}>
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
              <select className="flex h-10 w-full rounded-md border bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" value={newUser.team_id} onChange={e=>setNewUser({...newUser, team_id: e.target.value})}>
                <option value="">-- Assign Team (Optional) --</option>
                {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </>
          )}
          <Button type="submit" className="mt-2">Create User</Button>
        </form>
      </Modal>

      <Modal isOpen={isTeamModalOpen} onClose={() => setIsTeamModalOpen(false)} title="Add New Team">
        <form onSubmit={handleCreateTeam} className="flex flex-col gap-4">
          <Input placeholder="Team Name" value={newTeam.name} onChange={e=>setNewTeam({...newTeam, name: e.target.value})} required/>
          <Input placeholder="Description (Optional)" value={newTeam.description} onChange={e=>setNewTeam({...newTeam, description: e.target.value})} />
          <Button type="submit" className="mt-2">Create Team</Button>
        </form>
      </Modal>

      <div className={`grid grid-cols-1 ${canManageTeams ? 'lg:grid-cols-2' : ''} gap-6`}>
        <Card className="overflow-hidden border-t-2 border-t-primary/50">
          <div className="p-4 bg-muted/50 text-sm font-bold border-b flex items-center gap-2">
            <Users className="w-4 h-4 text-primary" />
            Users List
          </div>
          <table className="w-full text-sm text-left">
          <thead className="bg-muted text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Username</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Team</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} className="border-t hover:bg-muted/50 transition">
                <td className="px-4 py-3 font-medium">{u.username}</td>
                <td className="px-4 py-3">
                   {canManageUsers ? (
                     <select className="bg-transparent border rounded p-1" value={u.role} onChange={e=>handleUpdateRole(u.id, e.target.value)}>
                       <option value="user">User</option>
                       <option value="manager">Manager</option>
                         {canManageTeams && <option value="admin">Admin</option>}
                     </select>
                   ) : <span className="capitalize">{u.role}</span>}
                </td>
                <td className="px-4 py-3">
                   {canManageTeams ? (
                     <select className="bg-transparent border rounded p-1" value={u.team_id || ''} onChange={e=>handleUpdateTeam(u.id, e.target.value)}>
                       <option value="">No Team</option>
                       {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                     </select>
                   ) : <span>{u.team ? u.team.name : 'No Team'}</span>}
                </td>
                <td className="px-4 py-3">
                   {u.username !== localStorage.getItem("username") && (
                     <span className="text-destructive cursor-pointer hover:underline" onClick={() => setConfirmDelete({ open: true, type: 'user', id: u.id, title: 'Delete User', message: `Delete user "${u.username}"?` })}>Delete</span>
                   )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {canManageTeams && (
        <Card className="overflow-hidden border-t-2 border-t-primary/50">
          <div className="p-4 bg-muted/50 text-sm font-bold border-b flex items-center gap-2">
            <BarChartIcon className="w-4 h-4 text-secondary" />
            Teams List
          </div>
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/50 text-muted-foreground">
              <tr>
                <th className="px-4 py-2">Team Name</th>
                <th className="px-4 py-2">Created At</th>
                <th className="px-4 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {teams.length === 0 ? (
                <tr><td colSpan="3" className="px-4 py-3 text-center text-muted-foreground">No teams found.</td></tr>
              ) : teams.map(t => (
                <tr key={t.id} className="border-t hover:bg-muted/50 transition">
                  <td className="px-4 py-2 font-medium">
                    <span className="cursor-pointer hover:text-primary transition" onClick={() => navigate(`/teams/${t.id}`)}>
                      {t.name}
                    </span>
                    {t.description && <div className="text-xs text-muted-foreground font-normal mt-0.5">{t.description}</div>}
                  </td>
                  <td className="px-4 py-2">{new Date(t.created_at).toLocaleDateString()}</td>
                  <td className="px-4 py-2">
                     <span className="text-secondary cursor-pointer hover:underline mr-4" onClick={() => handleUpdateTeamData(t.id, t.name, t.description)}>Edit</span>
                     <span className="text-destructive cursor-pointer hover:underline" onClick={() => setConfirmDelete({ open: true, type: 'team', id: t.id, title: 'Delete Team', message: `Delete "${t.name}"? Users will lose association.` })}>Delete</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
      </div>

      <ConfirmModal 
        isOpen={confirmDelete.open} 
        onClose={() => setConfirmDelete({ open: false, id: null })} 
        onConfirm={confirmDelete.type === 'user' ? handleDeleteUser : handleDeleteTeam} 
        title={confirmDelete.title} 
        message={confirmDelete.message}
      />
      
    </Layout>
  );
};

const InventoriesPage = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [metaOptions, setMetaOptions] = useState([]);
  const [newMeta, setNewMeta] = useState({ type: 'client', value: '', entity_type: 'Client' });
  const [confirmDelete, setConfirmDelete] = useState({ open: false, id: null });
  const [searchTerm, setSearchTerm] = useState('');
  const [usageModal, setUsageModal] = useState({ open: false, title: '', items: [] });
  const [addModal, setAddModal] = useState({ open: false, type: 'client', title: '', isEdit: false, id: null });
  const [subscribersModal, setSubscribersModal] = useState({ open: false, app: '', selectedEntities: [] });
  const [subSearch, setSubSearch] = useState('');
  const [subTypeFilter, setSubTypeFilter] = useState('All');
  const [subStatusFilter, setSubStatusFilter] = useState('All');
  const [error, setError] = useState('');

  const loadMeta = async () => {
    try {
      const res = await axios.get(`${API_URL}/metadata-options/`, { headers: { Authorization: localStorage.getItem("token") } });
      setMetaOptions(res.data);
    } catch (e) { console.error(e); }
  };

  useEffect(() => { loadMeta(); }, []);

  const handleSaveMeta = async (e) => {
    e.preventDefault();
    if (!newMeta.value) return;
    setError('');
    try {
      if (addModal.isEdit) {
        await axios.put(`${API_URL}/metadata-options/${addModal.id}`, newMeta, { headers: { Authorization: localStorage.getItem("token") } });
      } else {
        await axios.post(`${API_URL}/metadata-options/`, newMeta, { headers: { Authorization: localStorage.getItem("token") } });
      }
      setNewMeta({ ...newMeta, value: '', entity_type: 'Client' });
      setAddModal({ ...addModal, open: false });
      loadMeta();
    } catch (e) { 
      setError(e.response?.data?.error || "Failed to save option");
    }
  };

  const handleDeleteMeta = async () => {
    if (!confirmDelete.id) return;
    try {
      await axios.delete(`${API_URL}/metadata-options/${confirmDelete.id}`, { headers: { Authorization: localStorage.getItem("token") } });
      setConfirmDelete({ open: false, id: null });
      loadMeta();
    } catch (e) { alert("Failed to delete"); }
  };

  const handleViewUsage = async (type, value) => {
    try {
      const res = await axios.get(`${API_URL}/metadata-options/usage`, { 
        params: { type, value },
        headers: { Authorization: localStorage.getItem("token") } 
      });
      setUsageModal({ open: true, title: `Reference Usage: ${value}`, items: res.data });
    } catch (e) { alert("Failed to fetch usage"); }
  };

  const handleManageSubscribers = async (appName) => {
     try {
       const res = await axios.get(`${API_URL}/app-customers?app=${appName}`, { headers: { Authorization: localStorage.getItem("token") } });
       setSubscribersModal({ open: true, app: appName, selectedEntities: res.data.map(c => c.entity_name) });
     } catch (e) { alert("Failed to fetch map"); }
  };

  const handleSaveSubscribers = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/app-customers`, { application_name: subscribersModal.app, entities: subscribersModal.selectedEntities }, { headers: { Authorization: localStorage.getItem("token") } });
      setSubscribersModal({ ...subscribersModal, open: false });
    } catch (e) { alert("Save failed"); }
  };

  return (
    <Layout>
      <h1 className="text-3xl font-bold mb-6 text-primary flex items-center gap-3">
        <Database className="w-8 h-8" /> Reference Inventories
      </h1>
      <Card className="p-8 max-w-4xl border-t-2 border-t-primary/50">
         <p className="text-muted-foreground mb-6">Manage global entities (Clients, Providers, Tiers), Applications, and Deployment Locations to ensure data consistency across all assets.</p>
         
         <div className="mb-8 flex flex-col md:flex-row gap-4 items-center justify-between bg-muted/20 p-4 rounded-xl border border-muted">
           <div className="relative flex-1 w-full">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
             <Input 
               placeholder="Search references..." 
               className="pl-9 bg-card"
               value={searchTerm}
               onChange={e => setSearchTerm(e.target.value)}
             />
           </div>
           <div className="flex gap-2 w-full md:w-auto">
              <Button onClick={() => { setNewMeta({type: 'client', value: '', entity_type: 'Client'}); setAddModal({open: true, type: 'client', title: 'Add New Entity', isEdit: false}); }} className="gap-2 flex-1 md:flex-none"><Plus className="w-4 h-4"/> Entity</Button>
              <Button onClick={() => { setNewMeta({type: 'app', value: ''}); setAddModal({open: true, type: 'app', title: 'Add New Application', isEdit: false}); }} variant="outline" className="gap-2 flex-1 md:flex-none"><Plus className="w-4 h-4"/> App</Button>
              <Button onClick={() => { setNewMeta({type: 'loc', value: ''}); setAddModal({open: true, type: 'loc', title: 'Add New Location', isEdit: false}); }} variant="outline" className="gap-2 flex-1 md:flex-none"><Plus className="w-4 h-4"/> Loc.</Button>
           </div>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {['client', 'app', 'loc'].map(type => (
               <div key={type} className="space-y-3">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
                    {type === 'client' ? 'Entities' : type === 'app' ? 'Applications' : 'Locations'}
                    <span className="bg-primary/10 text-primary text-[10px] px-1.5 py-0.5 rounded-full">
                      {metaOptions.filter(o => o.type === type).length}
                    </span>
                  </h3>
                  <div className="space-y-2">
                    {metaOptions.filter(o => o.type === type && o.value.toLowerCase().includes(searchTerm.toLowerCase())).map(opt => (
                      <div key={opt.id} className="flex justify-between items-center p-2 rounded-md bg-card border text-sm group hover:border-primary transition-all shadow-sm">
                        <span className="truncate cursor-pointer flex-1 hover:text-primary font-medium flex items-center gap-2" onClick={() => handleViewUsage(type, opt.value)}>
                          {opt.value}
                          {type === 'client' && opt.entity_type && (
                            <span className="text-[9px] uppercase bg-muted/50 px-1 rounded font-bold text-muted-foreground">{opt.entity_type}</span>
                          )}
                        </span>
                        <div className="flex items-center gap-1 z-10 shrink-0 ml-4">
                          <button 
                            onClick={(e) => { 
                              e.stopPropagation(); 
                              setNewMeta({ type: opt.type, value: opt.value, entity_type: opt.entity_type || 'Client' });
                              setAddModal({ open: true, type: opt.type, title: `Edit ${opt.type === 'client' ? 'Entity' : opt.type === 'app' ? 'App' : 'Location'}`, isEdit: true, id: opt.id });
                            }} 
                            className="text-muted-foreground hover:text-primary p-1"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          {type === 'app' && (
                            <button 
                              onClick={(e) => { e.stopPropagation(); handleManageSubscribers(opt.value); }}
                              className="text-muted-foreground hover:text-primary p-1.5 hover:bg-primary/10 rounded-full transition-colors"
                              title="Manage Subscribers"
                            >
                              <Users className="w-4 h-4 pointer-events-none" />
                            </button>
                          )}
                          <button onClick={(e) => { e.stopPropagation(); setConfirmDelete({ open: true, id: opt.id }); }} className="text-muted-foreground hover:text-destructive p-1">
                            <Plus className="w-4 h-4 rotate-45" />
                          </button>
                        </div>
                      </div>
                    ))}
                    {metaOptions.filter(o => o.type === type && o.value.toLowerCase().includes(searchTerm.toLowerCase())).length === 0 && <p className="text-xs text-muted-foreground italic">No matches found.</p>}
                  </div>
               </div>
            ))}
         </div>
      </Card>

      <ConfirmModal 
        isOpen={confirmDelete.open} 
        onClose={() => setConfirmDelete({ open: false, id: null })} 
        onConfirm={handleDeleteMeta} 
        title="Delete Option" 
        message="Are you sure you want to remove this catalog entry? This might affect existing keys using this metadata."
      />

      <Modal isOpen={usageModal.open} onClose={() => setUsageModal({ ...usageModal, open: false })} title={usageModal.title}>
         <div className="space-y-4">
            <p className="text-sm text-muted-foreground">The following assets are currently using this reference:</p>
            <div className="max-h-[60vh] overflow-y-auto space-y-2 pr-2">
               {usageModal.items.length === 0 ? (
                 <p className="text-center py-8 text-muted-foreground italic">This reference is not used by any asset.</p>
               ) : usageModal.items.map(k => (
                 <div key={k.id} className="p-3 border rounded-lg bg-muted/30 flex justify-between items-center hover:bg-muted/50 transition-colors cursor-pointer" onClick={() => { setUsageModal({...usageModal, open: false}); navigate(`/keys/${k.id}`); }}>
                    <div className="flex flex-col">
                       <span className="font-bold text-sm">{k.name}</span>
                       <span className="text-xs text-muted-foreground">{k.category} • {k.algorithm}</span>
                    </div>
                    <div className="flex items-center gap-2">
                       <span className={cn("text-[10px] px-1.5 py-0.5 rounded font-bold uppercase", k.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700')}>{k.status}</span>
                       <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </div>
                 </div>
               ))}
            </div>
            <Button onClick={() => setUsageModal({ ...usageModal, open: false })} variant="outline" className="w-full">Close</Button>
         </div>
      </Modal>

      <Modal isOpen={addModal.open} onClose={() => { setAddModal({ ...addModal, open: false }); setError(''); }} title={addModal.title}>
         <form onSubmit={handleSaveMeta} className="space-y-4">
            {error && (
               <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md text-destructive text-sm flex items-center gap-2">
                 <AlertTriangle className="w-4 h-4" /> {error}
               </div>
            )}
            <p className="text-sm text-muted-foreground">{addModal.isEdit ? 'Update the details' : 'Define a new entry'} for the global {addModal.type === 'client' ? 'Entities' : addModal.type === 'app' ? 'Applications' : 'Locations'} catalog.</p>
            <Input 
              autoFocus
              placeholder={addModal.type === 'client' ? "Entity Name (ex: ABC Corp)" : addModal.type === 'app' ? "Application Name (ex: SAP)" : "Location (ex: AWS Ireland)"} 
              className="bg-card h-12 text-base"
              value={newMeta.value}
              onChange={e => setNewMeta({...newMeta, value: e.target.value})}
              required
            />
            {addModal.type === 'client' && (
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">Entity Type</label>
                <select 
                  className="flex h-10 w-full rounded-md border bg-card px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  value={newMeta.entity_type}
                  onChange={e => setNewMeta({...newMeta, entity_type: e.target.value})}
                >
                  <option value="Client">Client</option>
                  <option value="Tier">Tier / Provider</option>
                  <option value="Partner">Partner</option>
                  <option value="Internal Dept.">Internal Dept.</option>
                </select>
              </div>
            )}
            <div className="flex gap-3 pt-2">
               <Button type="button" variant="ghost" onClick={() => setAddModal({ ...addModal, open: false })} className="flex-1">Cancel</Button>
               <Button type="submit" className="flex-1">{addModal.isEdit ? 'Save Changes' : 'Create Entry'}</Button>
            </div>
         </form>
      </Modal>
                  <Modal isOpen={subscribersModal.open} onClose={() => setSubscribersModal({...subscribersModal, open: false})} title={`Application Subscribers: ${subscribersModal.app}`}>
         <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Select all entities/customers using <b>{subscribersModal.app}</b>. They will be suggested automatically when creating assets for this application.</p>
            
            <div className="flex flex-wrap gap-2 items-center bg-muted/30 p-2 rounded-lg border border-muted">
               <div className="relative flex-1 min-w-[150px]">
                  <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <input 
                    className="pl-7 w-full bg-card border rounded-md h-8 text-xs focus:ring-1 focus:ring-primary outline-none" 
                    placeholder="Search entities..." 
                    value={subSearch}
                    onChange={e => setSubSearch(e.target.value)}
                  />
               </div>
               <select 
                 className="h-8 border rounded-md bg-card text-xs px-2 focus:ring-1 focus:ring-primary outline-none"
                 value={subTypeFilter}
                 onChange={e => setSubTypeFilter(e.target.value)}
               >
                 <option value="All">All Types</option>
                 <option value="Client">Clients</option>
                 <option value="Tier">Tiers</option>
                 <option value="Partner">Partners</option>
                 <option value="Internal Dept.">Internal</option>
               </select>
               <select 
                 className="h-8 border rounded-md bg-card text-xs px-2 focus:ring-1 focus:ring-primary outline-none"
                 value={subStatusFilter}
                 onChange={e => setSubStatusFilter(e.target.value)}
               >
                 <option value="All">All Status</option>
                 <option value="Selected">Selected Only</option>
                 <option value="Unselected">Unselected</option>
               </select>
            </div>

            <div className="flex justify-between items-center px-1">
               <div className="flex items-center gap-2">
                 <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">
                    {metaOptions.filter(o => o.type === 'client' && 
                      (subTypeFilter === 'All' || o.entity_type === subTypeFilter) &&
                      (subStatusFilter === 'All' || (subStatusFilter === 'Selected' ? subscribersModal.selectedEntities.includes(o.value) : !subscribersModal.selectedEntities.includes(o.value))) &&
                      o.value.toLowerCase().includes(subSearch.toLowerCase())
                    ).length} results
                 </span>
                 {subscribersModal.selectedEntities.length > 0 && (
                    <span className="text-[10px] bg-primary/20 text-primary px-1.5 rounded-full font-bold">{subscribersModal.selectedEntities.length} selected total</span>
                 )}
               </div>
               <div className="flex gap-2">
                  <button 
                    type="button" 
                    className="text-[10px] hover:text-primary font-bold uppercase transition-colors"
                    onClick={() => {
                        const filtered = metaOptions
                            .filter(o => o.type === 'client' && 
                                (subTypeFilter === 'All' || o.entity_type === subTypeFilter) && 
                                (subStatusFilter === 'All' || (subStatusFilter === 'Selected' ? subscribersModal.selectedEntities.includes(o.value) : !subscribersModal.selectedEntities.includes(o.value))) &&
                                o.value.toLowerCase().includes(subSearch.toLowerCase())
                            )
                            .map(o => o.value);
                        setSubscribersModal({ ...subscribersModal, selectedEntities: Array.from(new Set([...subscribersModal.selectedEntities, ...filtered])) });
                    }}
                  >Select Filtered</button>
                  <button 
                    type="button" 
                    className="text-[10px] hover:text-destructive font-bold uppercase transition-colors"
                    onClick={() => {
                        const filtered = metaOptions
                            .filter(o => o.type === 'client' && 
                                (subTypeFilter === 'All' || o.entity_type === subTypeFilter) && 
                                (subStatusFilter === 'All' || (subStatusFilter === 'Selected' ? subscribersModal.selectedEntities.includes(o.value) : !subscribersModal.selectedEntities.includes(o.value))) &&
                                o.value.toLowerCase().includes(subSearch.toLowerCase())
                            )
                            .map(o => o.value);
                        setSubscribersModal({ ...subscribersModal, selectedEntities: subscribersModal.selectedEntities.filter(e => !filtered.includes(e)) });
                    }}
                  >Clear Filtered</button>
               </div>
            </div>

            <div className="max-h-60 overflow-y-auto border rounded-md p-2 grid grid-cols-1 gap-1 bg-muted/10">
               {metaOptions.filter(o => o.type === 'client' && 
                 (subTypeFilter === 'All' || o.entity_type === subTypeFilter) && 
                 (subStatusFilter === 'All' || (subStatusFilter === 'Selected' ? subscribersModal.selectedEntities.includes(o.value) : !subscribersModal.selectedEntities.includes(o.value))) &&
                 o.value.toLowerCase().includes(subSearch.toLowerCase())
               ).map(ent => (
                 <label key={ent.id} className="flex items-center justify-between p-1.5 hover:bg-muted/50 rounded cursor-pointer group">
                    <div className="flex items-center gap-2">
                        <input 
                          type="checkbox" 
                          className="rounded border-gray-300 text-primary focus:ring-primary"
                          checked={subscribersModal.selectedEntities.includes(ent.value)}
                          onChange={e => {
                            const next = e.target.checked 
                              ? [...subscribersModal.selectedEntities, ent.value]
                              : subscribersModal.selectedEntities.filter(v => v !== ent.value);
                            setSubscribersModal({ ...subscribersModal, selectedEntities: next });
                          }}
                        />
                        <span className="text-sm font-medium">{ent.value}</span>
                    </div>
                    <span className="text-[9px] uppercase bg-muted/50 px-1 rounded font-bold text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors">{ent.entity_type}</span>
                 </label>
               ))}
               {metaOptions.filter(o => o.type === 'client' && 
                 (subTypeFilter === 'All' || o.entity_type === subTypeFilter) && 
                 (subStatusFilter === 'All' || (subStatusFilter === 'Selected' ? subscribersModal.selectedEntities.includes(o.value) : !subscribersModal.selectedEntities.includes(o.value))) &&
                 o.value.toLowerCase().includes(subSearch.toLowerCase())
               ).length === 0 && (
                 <p className="text-center py-8 text-sm text-muted-foreground italic">No entities match your filters.</p>
               )}
            </div>
            <form onSubmit={handleSaveSubscribers} className="flex gap-3 pt-2">
               <Button type="button" variant="ghost" onClick={() => setSubscribersModal({ ...subscribersModal, open: false })} className="flex-1">Cancel</Button>
               <Button type="submit" className="flex-1">Save Configuration</Button>
            </form>
         </div>
      </Modal>
    </Layout>
  );
};

const SettingsPage = () => {
  const { t } = useLanguage();
  const [passForm, setPassForm] = useState({ current: '', new_pass: '', confirm: '' });

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passForm.new_pass !== passForm.confirm) return alert("Passwords do not match");
    try {
      await axios.put(`${API_URL}/me/password`, { current: passForm.current, new: passForm.new_pass }, { headers: { Authorization: localStorage.getItem("token") } });
      alert("Password updated successfully");
      setPassForm({ current: '', new_pass: '', confirm: '' });
    } catch (e) {
      alert("Failed to update password. Check your current password.");
    }
  };

  return (
    <Layout>
      <h1 className="text-3xl font-bold mb-6">Configuration</h1>
      <Card className="p-6 max-w-md border-t-2 border-t-primary/50">
         <h2 className="text-xl font-bold mb-4">Change Password</h2>
         <form onSubmit={handlePasswordChange} className="space-y-4">
           <Input type="password" placeholder="Current Password" value={passForm.current} onChange={e=>setPassForm({...passForm, current: e.target.value})} required/>
           <Input type="password" placeholder="New Password" value={passForm.new_pass} onChange={e=>setPassForm({...passForm, new_pass: e.target.value})} required/>
           <Input type="password" placeholder="Confirm New Password" value={passForm.confirm} onChange={e=>setPassForm({...passForm, confirm: e.target.value})} required/>
           <Button type="submit">Update Password</Button>
         </form>
      </Card>

      
    </Layout>
  );
};

export default function App() {
  return (
    <LanguageProvider>
      <ToastProvider>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/keys" element={<KeyList />} />
          <Route path="/keys/new" element={<KeyForm />} />
          <Route path="/keys/:id" element={<KeyDetails />} />
          <Route path="/reports" element={<ReportPage />} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="/teams/:id" element={<TeamDetails />} />
          <Route path="/inventories" element={<InventoriesPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/analytics" element={<Analytics />} />
        </Routes>
      </ToastProvider>
    </LanguageProvider>
  );
}
