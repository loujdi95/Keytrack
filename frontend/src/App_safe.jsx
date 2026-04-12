import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, Link, useParams } from 'react-router-dom';
import axios from 'axios';
import { Key, KeyRound, ShieldAlert, CheckCircle2, UploadCloud, LogOut, Plus, PlusCircle, X, RefreshCw, BarChart as BarChartIcon, Download, FileText, Users, Settings as SettingsIcon, Database, AlertTriangle, Search, ChevronRight, Pencil } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

const API_URL = 'http://localhost:8080/api';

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

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 transition-opacity duration-300">
      <Card className="w-full max-w-lg p-6 relative shadow-2xl animate-in zoom-in-95 duration-200">
        <button onClick={onClose} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors">
           <X className="w-5 h-5" />
        </button>
        {title && <h2 className="text-xl font-bold mb-6 text-primary">{title}</h2>}
        {children}
      </Card>
    </div>
  );
};

const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message }) => (
  <Modal isOpen={isOpen} onClose={onClose} title={title}>
    <div className="flex flex-col items-center text-center py-4">
      <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-4">
        <AlertTriangle className="w-8 h-8" />
      </div>
      <p className="text-muted-foreground mb-8 text-balance">{message}</p>
      <div className="flex gap-3 w-full">
        <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
        <Button variant="destructive" className="flex-1" onClick={() => { onConfirm(); onClose(); }}>Confirm Deletion</Button>
      </div>
    </div>
  </Modal>
);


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
const Layout = ({ children }) => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-background text-foreground flex">
      <aside className="w-64 border-r bg-card flex flex-col p-4 gap-4">
        <div className="flex items-center gap-2 font-bold text-xl text-primary mb-6">
          <Key className="w-6 h-6" /> KeyTrack
        </div>
        <div className="text-[10px] uppercase font-bold text-muted-foreground/60 mt-4 mb-1 px-2 tracking-wider">Main Menu</div>
        <Link to="/dashboard" className="flex items-center gap-2 px-2 py-2 rounded-md hover:bg-muted hover:text-primary transition"><BarChartIcon className="w-4 h-4"/> Dashboard</Link>
        <Link to="/keys" className="flex items-center gap-2 px-2 py-2 rounded-md hover:bg-muted hover:text-primary transition"><CheckCircle2 className="w-4 h-4"/> Assets Management</Link>
        <Link to="/reports" className="flex items-center gap-2 px-2 py-2 rounded-md hover:bg-muted hover:text-primary transition"><FileText className="w-4 h-4"/> Reports</Link>

        {(localStorage.getItem("role") === "admin" || localStorage.getItem("role") === "manager") && (
           <>
             <div className="text-[10px] uppercase font-bold text-muted-foreground/60 mt-6 mb-1 px-2 tracking-wider">Administration</div>
             <Link to="/users" className="flex items-center gap-2 px-2 py-2 rounded-md hover:bg-muted hover:text-primary transition"><Users className="w-4 h-4"/> User Management</Link>
             <Link to="/inventories" className="flex items-center gap-2 px-2 py-2 rounded-md hover:bg-muted hover:text-primary transition"><Database className="w-4 h-4"/> Reference Inventories</Link>
           </>
        )}
        
        <div className="text-[10px] uppercase font-bold text-muted-foreground/60 mt-6 mb-1 px-2 tracking-wider">System</div>
        <Link to="/settings" className="flex items-center gap-2 px-2 py-2 rounded-md hover:bg-muted hover:text-primary transition"><SettingsIcon className="w-4 h-4"/> Configuration</Link>
        <div className="mt-auto">
          <Button variant="outline" className="w-full gap-2" onClick={() => { localStorage.removeItem("token"); localStorage.removeItem("role"); navigate("/"); }}><LogOut className="w-4 h-4"/> Logout</Button>
        </div>
      </aside>
      <main className="flex-1 p-8 overflow-auto">
        {children}
      </main>
    </div>
  );
};

// Pages
const Login = () => {
  const navigate = useNavigate();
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
      alert("Login failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Card className="w-full max-w-md p-6 space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center text-primary"><Key className="w-12 h-12" /></div>
          <h1 className="text-2xl font-bold">Welcome to KeyTrack</h1>
          <p className="text-muted-foreground">Sign in to manage your keys</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <Input placeholder="Username" value={user} onChange={e=>setUser(e.target.value)} required />
          <Input type="password" placeholder="Password" value={pass} onChange={e=>setPass(e.target.value)} required />
          <Button className="w-full">Sign In</Button>
        </form>
      </Card>
    </div>
  );
};

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const Dashboard = () => {
  const [data, setData] = useState({ active_count: 0, alerts: [], keys_by_team: {} });
  
  useEffect(() => {
    axios.get(`${API_URL}/dashboard`, { headers: { Authorization: localStorage.getItem("token") } })
      .then(res => setData(res.data)).catch(console.error);
  }, []);

  const teamData = Object.entries(data.keys_by_team || {}).map(([name, value]) => ({ name, value }));

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Dashboard & Reports</h1>
        <Button onClick={() => window.print()} variant="outline"><Download className="w-4 h-4 mr-2"/> Export PDF</Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 flex flex-col justify-center items-center text-center">
          <CheckCircle2 className="w-12 h-12 text-green-500 mb-4" />
          <h2 className="text-xl font-semibold">Active Keys</h2>
          <p className="text-4xl font-bold mt-2">{data.active_count}</p>
        </Card>
        
        <Card className="p-6 md:col-span-2">
          <h2 className="text-xl font-semibold mb-4">Keys by Team</h2>
          <div className="h-48 w-full">
            {teamData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={teamData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={60} fill="#8884d8" label>
                    {teamData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : <p className="text-muted-foreground flex justify-center items-center h-full">No team data</p>}
          </div>
        </Card>

        <Card className="p-6 md:col-span-3">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2"><ShieldAlert className="text-destructive w-5 h-5"/> Expiration Alerts</h2>
          {data.alerts.length === 0 ? <p className="text-muted-foreground">No alerts</p> : (
            <ul className="space-y-2">
              {data.alerts.map(a => (
                <li key={a.id} className="p-3 border rounded-md flex justify-between items-center text-sm">
                  <div className="flex items-center gap-3">
                    <span className={cn(
                      "px-2 py-1 rounded-full text-xs font-bold text-white",
                      a.alert_level === 'J-1' ? 'bg-red-600' : a.alert_level === 'J-7' ? 'bg-orange-500' : 'bg-yellow-500'
                    )}>{a.alert_level}</span>
                    <span className="font-medium">{a.name} ({a.entity})</span>
                  </div>
                  <span className="text-destructive font-medium">{new Date(a.expiration_date).toLocaleDateString()}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </Layout>
  );
};

const KeyList = () => {
  const [keys, setKeys] = useState([]);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalCategory, setModalCategory] = useState('Key');
  
  const loadData = () => {
    axios.get(`${API_URL}/keys/`, { headers: { Authorization: localStorage.getItem("token") } })
      .then(res => setKeys(res.data)).catch(console.error);
  };

  useEffect(() => { loadData(); }, []);

  const filteredKeys = keys.filter(k => 
    k.name.toLowerCase().includes(search.toLowerCase()) || 
    (k.entity && k.entity.toLowerCase().includes(search.toLowerCase())) ||
    k.status.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">All Assets</h1>
        {(localStorage.getItem("role") === "admin" || localStorage.getItem("role") === "manager") && (
           <div className="flex gap-3">
              <Button onClick={() => { setModalCategory('Certificate'); setIsModalOpen(true); }} variant="outline" className="gap-2">
                <FileText className="w-4 h-4"/> Add Certificate
              </Button>
              <Button onClick={() => { setModalCategory('Key'); setIsModalOpen(true); }} className="gap-2">
                <Key className="w-4 h-4"/> Add Key
              </Button>
           </div>
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={modalCategory === 'Certificate' ? "Add New Certificate" : "Add New Key"}>
         <KeyFormFields 
           category={modalCategory} 
           onSuccess={() => {
             setIsModalOpen(false);
             loadData();
           }} 
         />
      </Modal>
      <div className="mb-4">
        <Input 
          placeholder="Search by name, entity or status (Active/Archived)..." 
          value={search} 
          onChange={e => setSearch(e.target.value)} 
          className="max-w-md bg-card"
        />
      </div>
      <Card className="overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-muted text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Entity</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Expiration</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredKeys.map(k => (
              <tr key={k.id} className="border-t hover:bg-muted/50 transition">
                <td className="px-4 py-3 font-medium flex items-center gap-2">
                  {k.category === 'Certificate' ? <FileText className="w-4 h-4 text-blue-500" /> : <Key className="w-4 h-4 text-primary" />}
                  {k.name}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-col">
                    <span>{k.entity}</span>
                    <span className="text-[10px] uppercase text-muted-foreground font-bold">{k.entity_type}</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={cn("px-2 py-1 rounded-full text-xs font-semibold", k.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700')}>
                    {k.status}
                  </span>
                </td>
                <td className="px-4 py-3">{new Date(k.expiration_date).toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  <Link to={`/keys/${k.id}`} className="text-primary hover:underline">View</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </Layout>
  );
};

const RENEWAL_TEMPLATES = {
  'Key_Private': '<h4>Private Key Renewal (Internal Generation)</h4><p><strong>SECURITY: Never share the .key file!</strong></p><p>1. Generate a new private key and Certificate Signing Request (CSR):<br><code>openssl req -new -newkey rsa:4096 -nodes -keyout private.key -out request.csr</code></p><p>2. Submit the <b>request.csr</b> to your Certificate Authority.</p><p>3. Once signed, deploy the new certificate and archive the old key safely.</p>',
  'Key_Public': '<h4>Public Key Update (External Provider)</h4><p>1. Retrieve the new public key from the external partner/vendor securely.</p><p>2. Verify the key fingerprint matches the one provided via out-of-band channel:<br><code>ssh-keygen -l -f partner_key.pub</code></p><p>3. Append the new key to the <code>~/.ssh/authorized_keys</code> file or import it into your Application Truststore.</p><p>4. Remove the expired old public key only after successful testing.</p>',
  'Certificate_Root CA': '<h4>Root CA Management (CRITICAL)</h4><p><strong>Warning:</strong> Root CA renewal impacts the entire infrastructure trust chain.</p><p>1. Perform a Key Ceremony with at least 2 witnesses and HSM air-gapped.</p><p>2. Generate a new Self-Signed Root.</p><p>3. Broadcast the new Root to all client machines/truststores via GPO, MDM or Configuration Management.</p>',
  'Certificate_Intermediate CA': '<h4>Intermediate CA Renewal</h4><p>1. Generate CSR on the Issuing server (Sub-CA).<br>2. Submit CSR to the Root CA for signing.</p><p>3. Re-publish the Certificate Revocation List (CRL) and Authority Information Access (AIA) pointers to ensure client validation doesn\'t break.</p>',
  'Certificate_End-entity': '<h4>Standard App/Web Certificate Renewal</h4><p>1. Generate a CSR on the target server or via Portal.</p><p>2. Have it signed by the Intermediate CA.</p><p>3. Install the resulting certificate along with the full Intermediate Chain.</p>',
  'Certificate_Self-signed': '<h4>Self-signed Certificate Renewal</h4><p>1. Regenerate the self-signed certificate:<br><code>openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365</code></p><p>2. Update the application local storage and restart services.</p>'
};

const KeyFormFields = ({ category, onSuccess }) => {
  const [formData, setFormData] = useState({ name: '', entity: '', entity_type: 'Client', application: '', responsible_team: '', deployment_location: '', generation_method: '', algorithm: '', expiration_date: '', renewal_procedure: '', category: category, subtype: '' });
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
    setFormData(prev => ({ ...prev, category: category }));
  }, [category]);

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
    const templateKey = `${formData.category}_${newSubtype}`;
    const newTemplate = RENEWAL_TEMPLATES[templateKey];
    
    const toText = (html) => {
      if (!html) return '';
      return html.replace(/<\/?[^>]+(>|$)/g, " ").replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
    };

    const currentText = toText(formData.renewal_procedure);
    const isEmpty = currentText === '';
    
    // Check if current text content matches ANY known template text
    const isOriginalTemplate = Object.values(RENEWAL_TEMPLATES).some(t => {
       const templateText = toText(t);
       return templateText !== '' && templateText === currentText;
    });
    
    let procedure = formData.renewal_procedure;
    if (isEmpty || isOriginalTemplate) {
        procedure = newTemplate || "";
        setActiveTemplateKey(templateKey);
    }
    
    setFormData(prev => ({ 
      ...prev, 
      subtype: newSubtype, 
      renewal_procedure: procedure
    }));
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
               {uploadStatus === 'success' ? 'Analysis Complete' : `Import existing ${category}`}
             </div>
             <div className="text-xs text-muted-foreground">
               Drop a .pub, .crt, .pem file to parse metadata automatically
             </div>
          </div>
          <input type="file" className="hidden" onChange={handleUpload} />
        </label>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-[10px] uppercase font-bold text-muted-foreground/60 mb-2 block tracking-widest pl-1">Primary Identification</label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Input placeholder="Descriptive Name" value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})} required/>
            <select 
              className="rounded-md border bg-card px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary w-full"
              value={formData.generation_method}
              onChange={e => setFormData({...formData, generation_method: e.target.value})}
              required
            >
              <option value="" disabled hidden>Select Method</option>
              <option value="Generated">Generated</option>
              <option value="Imported">Imported</option>
              <option value="Third Party">Third Party</option>
            </select>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
             <select 
                className="rounded-md border bg-card px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                value={formData.subtype}
                onChange={e => handleSubtypeChange(e.target.value)}
                required
             >
                <option value="" disabled hidden>Select {category} Type</option>
                {category === 'Key' ? (
                   <>
                      <option value="Private">Private Key</option>
                      <option value="Public">Public Key</option>
                   </>
                ) : (
                   <>
                      <option value="End-entity">End-entity Certificate</option>
                      <option value="Intermediate CA">Intermediate CA</option>
                      <option value="Root CA">Root CA</option>
                      <option value="Self-signed">Self-signed</option>
                   </>
                )}
             </select>
          </div>
        </div>

        <div>
          <label className="text-[10px] uppercase font-bold text-muted-foreground/60 mb-2 block tracking-widest pl-1">Technical Specifications</label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <select 
              className="rounded-md border bg-card px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              value={formData.algorithm}
              onChange={e => setFormData({...formData, algorithm: e.target.value})}
              required
            >
              <option value="" disabled hidden>Algorithm/Format</option>
              <optgroup label="Asymmetric Keys">
                <option value="RSA-2048">RSA-2048</option>
                <option value="RSA-4096">RSA-4096</option>
                <option value="Ed25519">Ed25519</option>
                <option value="ECDSA-P256">ECDSA P-256</option>
                <option value="ECDSA-P384">ECDSA P-384</option>
              </optgroup>
              <optgroup label="Certificates">
                <option value="X509v3 (SHA256)">X509v3 (SHA256)</option>
                <option value="X509v3 (SHA512)">X509v3 (SHA512)</option>
                <option value="P12/PFX">P12/PFX Container</option>
              </optgroup>
              <option value="Other">Other (Custom)</option>
            </select>
            
            <div className="flex flex-col gap-1">
              <Input type="date" className="h-9" value={formData.expiration_date} onChange={e=>setFormData({...formData, expiration_date: e.target.value})} required/>
              <div className="flex gap-1">
                 <Button type="button" variant="ghost" className="h-5 px-1 text-[10px] flex-1 hover:bg-muted" onClick={()=>setFormData({...formData, expiration_date: getFutureDate(3)})}>+3m</Button>
                 <Button type="button" variant="ghost" className="h-5 px-1 text-[10px] flex-1 hover:bg-muted" onClick={()=>setFormData({...formData, expiration_date: getFutureDate(12)})}>+1y</Button>
                 <Button type="button" variant="ghost" className="h-5 px-1 text-[10px] flex-1 hover:bg-muted" onClick={()=>setFormData({...formData, expiration_date: getFutureDate(24)})}>+2y</Button>
              </div>
            </div>
          </div>
        </div>

        <div>
           <label className="text-[10px] uppercase font-bold text-muted-foreground/60 mb-2 block tracking-widest pl-1">Organizational Context</label>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <SearchableSelect 
                options={options.entities} 
                placeholder="Entity Name (External)" 
                value={formData.entity} 
                onChange={val => {
                  if (typeof val === 'string') {
                    setFormData({...formData, entity: val});
                  } else {
                    setFormData({...formData, entity: val.value, entity_type: val.type});
                  }
                }} 
                required 
              />
            <SearchableSelect options={options.applications} placeholder="Application" value={formData.application} onChange={val => setFormData({...formData, application: val})} required />
           </div>

           <div className="mt-4 space-y-3">
              <div className="flex justify-between items-center bg-muted/30 p-2 rounded-t-md border border-b-0">
                <label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest pl-1">Impacted Entities & Specific Roles</label>
                <Button type="button" variant="outline" size="sm" className="h-6 text-[10px] uppercase font-bold" onClick={() => setAssociations([...associations, { entity: '', role: 'Impacted' }])}>
                  <Plus className="w-3 h-3 mr-1" /> Add Association
                </Button>
              </div>
              <div className="space-y-2 border p-3 rounded-b-md bg-card/50">
                {associations.map((assoc, idx) => (
                  <div key={idx} className="flex gap-2 items-center">
                    <div className="flex-1">
                      <SearchableSelect 
                        options={options.entities} 
                        placeholder="Select Entity..." 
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
                    <Button type="button" variant="ghost" size="sm" className="h-8 w-8 p-0 text-destructive hover:bg-destructive/10" onClick={() => setAssociations(associations.filter((_, i) => i !== idx))}>
                      <Plus className="w-4 h-4 rotate-45" />
                    </Button>
                  </div>
                ))}
                {associations.length === 0 && <p className="text-[10px] text-muted-foreground italic pl-1 text-center py-2">No additional entities associated. Use the button above to add impacted clients or partners.</p>}
              </div>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
            <SearchableSelect options={teams.map(t => t.name)} placeholder="Responsible Team" value={formData.responsible_team} onChange={val => setFormData({...formData, responsible_team: val})} />
            <SearchableSelect options={options.locations} placeholder="Deployment Location" value={formData.deployment_location} onChange={val => setFormData({...formData, deployment_location: val})} />
           </div>
        </div>
           <Input placeholder="Technical Fingerprint (SHA1/SHA256)" className="mb-3" value={formData.technical_fingerprint} onChange={e=>setFormData({...formData, technical_fingerprint: e.target.value})} />
           <textarea 
             placeholder="Public Key / Certificate Content (PEM format)"
             className="w-full h-24 rounded-md border bg-card px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-primary"
             value={formData.key_content}
             onChange={e=>setFormData({...formData, key_content: e.target.value})}
           />
           <p className="text-[9px] text-muted-foreground mt-1 px-1 italic">Note: Only technical metadata is stored. Private keys should never be pasted here.</p>
        </div>

           <label className="text-[10px] uppercase font-bold text-muted-foreground/60 mb-2 block tracking-widest pl-1">Renewal Instructions</label>
           <div className="rounded-md border focus-within:ring-2 focus-within:ring-primary overflow-hidden">
             <ReactQuill theme="snow" value={formData.renewal_procedure} onChange={(val) => setFormData({...formData, renewal_procedure: val})} className="border-none" />
           </div>
        </div>

        <div className="pt-2">
           <label className="text-[10px] uppercase font-bold text-muted-foreground/60 mb-2 block tracking-widest pl-1">Documents & Attachments</label>
           <div className="border border-dashed rounded-lg p-4 bg-muted/20">
              <input 
                type="file" 
                id="doc-upload-create" 
                className="hidden" 
                multiple 
                onChange={e => setTempFiles([...tempFiles, ...Array.from(e.target.files)])} 
              />
              <div className="flex flex-wrap gap-2 mb-3">
                 {tempFiles.map((f, i) => (
                   <div key={i} className="flex items-center gap-2 bg-card border px-3 py-1.5 rounded-md text-xs font-medium shadow-sm group">
                      <FileText className="w-3.5 h-3.5 text-primary" />
                      <span className="truncate max-w-[150px] text-[11px]">{f.name}</span>
                      <button 
                        type="button"
                        onClick={() => setTempFiles(tempFiles.filter((_, idx) => idx !== i))}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Plus className="w-3.5 h-3.5 rotate-45" />
                      </button>
                   </div>
                 ))}
                 <label htmlFor="doc-upload-create" className="flex items-center gap-2 bg-primary/10 border border-primary/20 px-3 py-1.5 rounded-md text-[11px] font-bold text-primary cursor-pointer hover:bg-primary/20 transition-colors">
                    <PlusCircle className="w-3.5 h-3.5" /> Attach File
                 </label>
              </div>
              <p className="text-[10px] text-muted-foreground pl-1">Attach procedure PDFs, screenshots of configuration, or external certificates (Max 10MB).</p>
           </div>
        </div>
      </div>

      <Button type="submit" className="w-full mt-2 h-11 text-lg font-bold">Register {category}</Button>

      <Modal isOpen={suggestionModal.open} onClose={() => setSuggestionModal({ ...suggestionModal, open: false })} title="Import application entities?">
         <div className="space-y-4">
            <p className="text-sm text-muted-foreground">The application <b>{suggestionModal.appName}</b> is used by <b>{suggestionModal.entities.length}</b> entities. Do you want to add them as impacted by this asset?</p>
            <div className="max-h-32 overflow-y-auto border rounded-md p-2 bg-muted/20">
               {suggestionModal.entities.map(e => (
                 <div key={e} className="text-xs font-medium py-1 border-b last:border-0">{e}</div>
               ))}
            </div>
            <div className="flex gap-3 pt-2">
               <Button type="button" variant="ghost" onClick={() => setSuggestionModal({ ...suggestionModal, open: false })} className="flex-1">Skip</Button>
               <Button type="button" onClick={handleAcceptSuggestion} className="flex-1">Import All</Button>
            </div>
         </div>
      </Modal>
    </form>
  );
};

const KeyForm = () => {
  const navigate = useNavigate();
  return (
    <Layout>
      <h1 className="text-3xl font-bold mb-6">Add New Key/Certificate</h1>
      <Card className="p-6 max-w-2xl">
        <KeyFormFields category="Key" onSuccess={() => navigate('/keys')} />
      </Card>
    </Layout>
  );
};

const KeyDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [notes, setNotes] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [teams, setTeams] = useState([]);
  const [options, setOptions] = useState({ entities: [], applications: [], locations: [] });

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

  const handleRenew = async () => {
    const newExp = prompt("Enter new expiration date (YYYY-MM-DD):");
    if(newExp) {
      try {
        await axios.post(`${API_URL}/keys/${id}/renew`, { expiration_date: new Date(newExp).toISOString() });
        navigate('/keys');
      } catch(e) { alert("Renew failed"); }
    }
  };

  const handleSaveAllFields = async () => {
    try {
      await axios.put(`${API_URL}/keys/${id}`, { ...editData, additional_notes: notes }, { headers: { Authorization: localStorage.getItem("token") } });
      alert("Key metadata updated");
      setIsEditing(false);
      loadData();
    } catch(e) { alert("Failed to update key metadata"); }
  };

  const handleUploadDoc = async (e) => {
    const file = e.target.files[0];
    if(!file) return;
    const form = new FormData(); form.append("file", file);
    try {
      await axios.post(`${API_URL}/keys/${id}/upload`, form, { headers: { Authorization: localStorage.getItem("token") } });
      alert("Document attached!");
      loadData();
    } catch(err) { alert("Upload failed"); }
  };

  if(!data) return <Layout>Loading...</Layout>;

  const docs = data.document_paths ? data.document_paths.split(',') : [];

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">{data.name}</h1>
          <p className="text-muted-foreground">{data.application || 'No App'}</p>
        </div>
        <div className="flex gap-2">
           {canEdit && (
             !isEditing ? 
                <Button onClick={() => setIsEditing(true)} variant="outline">Edit Key Fields</Button> :
                <Button onClick={handleSaveAllFields} className="bg-green-600 hover:bg-green-700">Save Changes</Button>
           )}
           {data.status === 'Active' && canEdit && <Button onClick={handleRenew} className="gap-2"><RefreshCw className="w-4 h-4"/> Renew Key</Button>}
        </div>
      </div>
      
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
                  <div className="flex-1">
                    <SearchableSelect 
                      label="Entity (External)" 
                      options={options.entities} 
                      value={editData.entity} 
                      onChange={val => {
                        if (typeof val === 'string') {
                          setEditData({...editData, entity: val});
                        } else {
                          setEditData({...editData, entity: val.value, entity_type: val.type});
                        }
                      }} 
                    />
                  </div>
                </div>
                <SearchableSelect label="Application" options={options.applications} value={editData.application} onChange={val => setEditData({...editData, application: val})} />
                <div><label className="text-xs text-muted-foreground block mb-1">Gen. Method</label><Input value={editData.generation_method} onChange={e=>setEditData({...editData, generation_method: e.target.value})} /></div>
                <div><label className="text-xs text-muted-foreground block mb-1">Algorithm</label><Input value={editData.algorithm} onChange={e=>setEditData({...editData, algorithm: e.target.value})} /></div>
                 <div><label className="text-xs text-muted-foreground block mb-1">Subject CN</label><Input value={editData.subject_cn || ''} onChange={e=>setEditData({...editData, subject_cn: e.target.value})} /></div>
                 <div><label className="text-xs text-muted-foreground block mb-1">Serial Number</label><Input value={editData.serial_number || ''} onChange={e=>setEditData({...editData, serial_number: e.target.value})} /></div>
                 <div className="col-span-2"><label className="text-xs text-muted-foreground block mb-1">Technical Fingerprint</label><Input value={editData.technical_fingerprint || ''} onChange={e=>setEditData({...editData, technical_fingerprint: e.target.value})} /></div>
                 <div className="col-span-2"><label className="text-xs text-muted-foreground block mb-1">Public Key Content</label><textarea className="w-full h-24 rounded-md border bg-card px-3 py-2 text-[10px] font-mono" value={editData.key_content || ''} onChange={e=>setEditData({...editData, key_content: e.target.value})} /></div>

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
               <dt className="text-muted-foreground font-medium">Entity</dt>
               <dd className="font-medium">
                 {data.entity} <span className="text-[10px] uppercase bg-muted px-1 rounded font-bold text-muted-foreground ml-1">{data.entity_type}</span>
               </dd>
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

           <div className="mt-8 border-t pt-4">
              <h2 className="text-xl font-bold mb-4">Additional Documentation</h2>
              {canEdit ? (
                <div className="bg-background">
                  <ReactQuill theme="snow" value={notes} onChange={(val) => setNotes(val)} />
                </div>
              ) : (
                <div className="ql-editor p-0 text-sm whitespace-normal" dangerouslySetInnerHTML={{ __html: notes || '<span class="text-muted-foreground italic">No documentation</span>' }} />
              )}
              {isEditing && <p className="text-xs text-muted-foreground mt-2">Click 'Save Changes' at the top to save.</p>}
           </div>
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
          </Card>
        </div>
      </div>
    </Layout>
  );
};

const ReportPage = () => {
  const [keys, setKeys] = useState([]);
  const [selectedEntity, setSelectedEntity] = useState('');
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    axios.get(`${API_URL}/keys/`, { headers: { Authorization: localStorage.getItem("token") } })
      .then(res => setKeys(res.data)).catch(console.error);
  }, []);

  const uniqueEntities = [...new Set(keys.map(k => k.entity).filter(Boolean))];

  const reportKeys = keys.filter(k => {
    if(!selectedEntity) return false;
    if(k.entity !== selectedEntity) return false;
    if(filterType === 'action') {
       // "Action to perform by entity" usually applies to Third Party assets
       return k.generation_method === 'Third Party';
    }
    return true;
  });

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6 print:hidden">
        <h1 className="text-3xl font-bold">PDF Reports Generator</h1>
        {reportKeys.length > 0 && <Button onClick={() => window.print()}><Download className="w-4 h-4 mr-2"/> Export PDF</Button>}
      </div>

      <Card className="p-6 mb-6 print:hidden">
        <h2 className="text-xl font-semibold mb-4">Report Options</h2>
        <div className="flex gap-4">
          <SearchableSelect 
            className="w-full md:w-1/3"
            options={uniqueEntities} 
            placeholder="Select Entity..." 
            value={selectedEntity} 
            onChange={setSelectedEntity} 
          />
          <select 
            className="flex h-10 w-full md:w-1/3 rounded-md border bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            value={filterType} 
            onChange={e => setFilterType(e.target.value)}
          >
            <option value="all">All assets impacting the Entity</option>
            <option value="action">Assets requiring action from the Entity (e.g. Third Party)</option>
          </select>
        </div>
      </Card>

      {selectedEntity && (
        <Card className="p-8 print:shadow-none print:border-none print:w-full print:-mt-8">
          <div className="text-center mb-8 pb-4 border-b print:border-black">
            <h1 className="text-3xl font-bold mb-2">KeyTrack Management Report</h1>
            <h2 className="text-xl text-muted-foreground print:text-black">Entity: {selectedEntity}</h2>
            <p className="text-sm text-muted-foreground print:text-black">Scope: {filterType === 'all' ? 'All associated assets' : 'Third-Party actions required'}</p>
            <p className="text-xs text-muted-foreground mt-2 print:text-black">Generated on: {new Date().toLocaleDateString()}</p>
          </div>

          <table className="w-full text-sm text-left border print:border-black">
            <thead className="bg-muted text-muted-foreground print:bg-transparent print:text-black">
              <tr>
                <th className="px-4 py-3 border-b print:border-black">Key Name</th>
                <th className="px-4 py-3 border-b print:border-black">Expiration Date</th>
                <th className="px-4 py-3 border-b print:border-black">Responsible Team</th>
                <th className="px-4 py-3 border-b print:border-black">Deployment Location</th>
              </tr>
            </thead>
            <tbody className="print:text-black">
              {reportKeys.length === 0 ? (
                <tr><td colSpan="4" className="px-4 py-6 text-center text-muted-foreground print:text-black">No records found.</td></tr>
              ) : reportKeys.map(k => (
                <tr key={k.id} className="border-b print:border-black">
                  <td className="px-4 py-3">{k.name}</td>
                  <td className="px-4 py-3 font-medium">{new Date(k.expiration_date).toLocaleDateString()}</td>
                  <td className="px-4 py-3">{k.responsible_team || 'N/A'}</td>
                  <td className="px-4 py-3">{k.deployment_location || 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </Layout>
  );
};

const TeamDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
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
    </Routes>
  );
}
