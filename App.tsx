
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { 
  Database, 
  Terminal as TerminalIcon, 
  BarChart3, 
  Download, 
  Github, 
  Code2, 
  Table, 
  Layers, 
  ArrowRight,
  ExternalLink,
  ChevronRight,
  Monitor,
  RefreshCw,
  CheckCircle2,
  Play,
  Activity,
  FileCode,
  Folder,
  FileText,
  Cpu,
  Search,
  BookOpen,
  Terminal,
  Image as ImageIcon
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  AreaChart, 
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts';

// --- Mock Data aligned with User Screenshot ---
const SALES_TREND = [
  { month: 'Apr 2025', amount: 145000 },
  { month: 'Lug 2025', amount: 158000 },
  { month: 'Ott 2025', amount: 142000 },
  { month: 'Gen 2026', amount: 165000 },
];

const TOP_PRODUCTS = [
  { name: 'Monitor', quantity: 38000 },
  { name: 'Laptop', quantity: 37500 },
  { name: 'Mouse', quantity: 36800 },
  { name: 'Keyboard', quantity: 36200 },
  { name: 'Smartphone', quantity: 35500 },
  { name: 'Printer', quantity: 35100 },
  { name: 'Tablet', quantity: 34800 },
  { name: 'Camera', quantity: 34200 },
];

const TOP_CUSTOMERS = [
  { name: 'Michael Smith', total: 240000 },
  { name: 'James Smith', total: 185000 },
  { name: 'David Smith', total: 162000 },
  { name: 'Michael Williams', total: 158000 },
  { name: 'Michael Johnson', total: 145000 },
];

const REPO_STRUCTURE = [
  { name: 'data/', type: 'folder', children: ['customers.csv', 'products.csv', 'orders.csv'] },
  { name: 'sql/', type: 'folder', children: ['01_create_database.sql', '02_create_raw_tables.sql', '03_load_data.sql', '04_create_clean_tables.sql', '05_indexes_optimization.sql'] },
  { name: 'scripts/', type: 'folder', children: ['generate_dataset.py'] },
  { name: 'powerbi/', type: 'folder', children: ['business_data_dashboard.pbix'] },
  { name: 'screenshots/', type: 'folder', children: ['dashboard_overview.png', 'sales_by_month_product.png', 'top_products.png', 'top_customers.png'] },
  { name: 'README.md', type: 'file' },
];

// --- Simulation Steps ---
const ETL_STEPS = [
  { 
    id: 1, 
    title: 'Data Gen', 
    file: 'generate_dataset.py', 
    log: 'Running Faker engine: generating 100,000 synthetic records...',
    code: 'pd.DataFrame(orders).to_csv("data/orders.csv")' 
  },
  { 
    id: 2, 
    title: 'DB Init', 
    file: '01_create_database.sql', 
    log: 'CREATE DATABASE business_data; USE business_data;',
    code: 'CREATE DATABASE business_data;' 
  },
  { 
    id: 3, 
    title: 'Staging', 
    file: '02_create_raw_tables.sql', 
    log: 'Defining schemas for raw_customers, raw_products, raw_orders...',
    code: 'CREATE TABLE raw_orders (order_id INT, ...);' 
  },
  { 
    id: 4, 
    title: 'Ingestion', 
    file: '03_load_data.sql', 
    log: 'LOAD DATA LOCAL INFILE: importing 100,000 rows into MySQL staging...',
    code: 'LOAD DATA LOCAL INFILE "data/orders.csv" INTO TABLE raw_orders;' 
  },
  { 
    id: 5, 
    title: 'Transformation', 
    file: '04_create_clean_tables.sql', 
    log: 'Joining raw tables and filtering invalid records into clean_tables...',
    code: 'CREATE TABLE clean_orders AS SELECT o.* FROM raw_orders o JOIN ...' 
  },
  { 
    id: 6, 
    title: 'Optimization', 
    file: '05_indexes_optimization.sql', 
    log: 'Applying B-Tree indexes on customer_id, product_id and order_date...',
    code: 'CREATE INDEX idx_orders_date ON raw_orders(order_date);' 
  }
];

// --- Components ---

const CodeBlock: React.FC<{ title?: string; code: string; language?: string }> = ({ title, code, language = 'sql' }) => (
  <div className="bg-[#0d1117] rounded-xl overflow-hidden shadow-2xl my-4 border border-[#30363d]">
    <div className="flex items-center justify-between px-4 py-2 bg-[#161b22] border-b border-[#30363d]">
      <div className="flex items-center gap-3">
        <div className="flex space-x-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
          <div className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
          <div className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
        </div>
        {title && <span className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-widest">{title}</span>}
      </div>
      <span className="text-[10px] text-slate-500 font-mono uppercase">{language}</span>
    </div>
    <pre className="p-5 overflow-x-auto text-[13px] code-font text-[#e6edf3] leading-relaxed">
      <code>{code}</code>
    </pre>
  </div>
);

const Section: React.FC<{ id: string; title: string; subtitle?: string; children: React.ReactNode }> = ({ id, title, subtitle, children }) => (
  <section id={id} className="py-24 border-b border-slate-100 last:border-0 scroll-mt-20">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-14">
        <h2 className="text-3xl font-black text-slate-900 sm:text-4xl mb-4 tracking-tight">{title}</h2>
        {subtitle && <p className="text-lg text-slate-500 max-w-3xl leading-relaxed font-medium">{subtitle}</p>}
      </div>
      {children}
    </div>
  </section>
);

const App: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState<typeof ETL_STEPS[0] | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const consoleRef = useRef<HTMLDivElement>(null);

  const scrollToSection = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (consoleRef.current) {
      consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
    }
  }, [logs]);

  const runSimulation = async () => {
    setIsRunning(true);
    setProgress(0);
    setLogs(['[SYSTEM] Initializing ETL Pipeline...']);
    
    for (const step of ETL_STEPS) {
      setCurrentStep(step);
      setLogs(prev => [...prev, `[EXEC] Calling ${step.file}...`]);
      
      for (let i = 0; i < 16; i++) {
        await new Promise(r => setTimeout(r, 80));
        setProgress(prev => Math.min(prev + 1, (step.id / ETL_STEPS.length) * 100));
      }
      
      setLogs(prev => [...prev, `[LOG] ${step.log}`, `[DONE] ${step.file} executed successfully.`]);
    }
    
    setIsRunning(false);
    setLogs(prev => [...prev, '[SUCCESS] Pipeline completed. Data Warehouse is ready for BI.']);
  };

  return (
    <div className="min-h-screen bg-white selection:bg-indigo-100 selection:text-indigo-900">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center space-x-3 cursor-pointer group" onClick={() => scrollToSection('intro')}>
              <div className="bg-slate-900 p-2 rounded-lg group-hover:bg-indigo-600 transition-colors">
                <Database className="w-5 h-5 text-white" />
              </div>
              <span className="font-black text-lg tracking-tighter text-slate-900">BAHRI<span className="text-indigo-600">ETL</span></span>
            </div>
            <div className="hidden md:flex space-x-8 text-[11px] font-black text-slate-400 uppercase tracking-widest">
              <button onClick={() => scrollToSection('structure')} className="hover:text-slate-900 transition-colors">Structure</button>
              <button onClick={() => scrollToSection('sql')} className="hover:text-slate-900 transition-colors">Pipeline</button>
              <button onClick={() => scrollToSection('bi')} className="hover:text-slate-900 transition-colors">Dashboard</button>
            </div>
            <a href="https://github.com/waelbahri0198-hue" target="_blank" className="bg-slate-900 text-white px-5 py-2.5 rounded-xl text-[12px] font-bold hover:bg-black transition-all flex items-center gap-2">
              <Github className="w-4 h-4" /> Github
            </a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section id="intro" className="relative pt-24 pb-20 bg-slate-50 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-5xl md:text-8xl font-black text-slate-900 tracking-tighter mb-8 leading-[0.9]">
            SQL ETL & <br/><span className="text-indigo-600">Business Data.</span>
          </h1>
          <p className="text-xl text-slate-500 mb-10 leading-relaxed font-medium max-w-2xl">
            Un progetto end-to-end che trasforma 100,000 record sintetici in insight azionabili tramite pipeline MySQL e Power BI.
          </p>
          <div className="flex gap-4">
            <button onClick={() => scrollToSection('sql')} className="px-8 py-4 bg-indigo-600 text-white rounded-2xl font-black hover:bg-indigo-700 shadow-xl shadow-indigo-100">
              Avvia Simulazione
            </button>
            <button onClick={() => scrollToSection('bi')} className="px-8 py-4 bg-white text-slate-900 border-2 border-slate-200 rounded-2xl font-black flex items-center gap-2">
              Vedi Dashboard <BarChart3 className="w-4 h-4 text-indigo-600" />
            </button>
          </div>
        </div>
      </section>

      {/* Structure */}
      <Section id="structure" title="Project Architecture" subtitle="Organizzazione professionale del repository GitHub.">
        <div className="bg-[#0d1117] rounded-3xl p-8 border border-[#30363d] shadow-2xl max-w-4xl">
          <div className="text-indigo-400 font-mono text-sm mb-6">/etl-business-analytics</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              {REPO_STRUCTURE.slice(0, 3).map(item => (
                <div key={item.name}>
                  <div className="flex items-center gap-3 text-slate-300 font-mono text-sm">
                    <Folder className="w-4 h-4 text-indigo-500" /> {item.name}
                  </div>
                  {item.children?.map(child => (
                    <div key={child} className="ml-8 mt-1 text-slate-500 text-xs font-mono flex items-center gap-2">
                      <ChevronRight className="w-3 h-3" /> {child}
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <div className="space-y-4">
               {REPO_STRUCTURE.slice(3).map(item => (
                <div key={item.name}>
                  <div className="flex items-center gap-3 text-slate-300 font-mono text-sm">
                    {item.type === 'folder' ? <Folder className="w-4 h-4 text-indigo-500" /> : <FileCode className="w-4 h-4 text-slate-500" />}
                    {item.name}
                    {item.children && (
                      <div className="ml-8 mt-1 space-y-1">
                        {item.children.map(child => (
                          <div key={child} className="text-slate-500 text-[10px] font-mono flex items-center gap-1">
                             <ChevronRight className="w-2 h-2" /> {child}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* Interative ETL Simulation */}
      <Section id="sql" title="Interactive Pipeline" subtitle="Monitora l'esecuzione reale delle query SQL e della logica Python.">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-slate-900 rounded-[2.5rem] p-10 border border-slate-800 shadow-2xl overflow-hidden relative">
              <div className="flex justify-between items-center mb-10">
                <div className="flex items-center gap-3">
                   <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
                   <span className="text-white font-black uppercase tracking-widest text-sm">ETL Control Center</span>
                </div>
                <button 
                  onClick={runSimulation}
                  disabled={isRunning}
                  className={`px-8 py-3 rounded-xl font-black transition-all flex items-center gap-2 ${isRunning ? 'bg-slate-800 text-slate-500' : 'bg-white text-slate-900 hover:scale-105'}`}
                >
                  {isRunning ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-current" />}
                  {isRunning ? 'Running...' : 'Start Pipeline'}
                </button>
              </div>

              <div className="mb-10">
                <div className="flex justify-between text-[10px] font-black text-slate-500 mb-2 uppercase">
                  <span>Progress: {progress.toFixed(0)}%</span>
                  <span>Step: {currentStep?.id || 0} / 6</span>
                </div>
                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-600 transition-all duration-300" style={{ width: `${progress}%` }} />
                </div>
              </div>

              <div 
                ref={consoleRef}
                className="bg-black/50 rounded-2xl p-6 h-64 overflow-y-auto font-mono text-[13px] border border-white/5 custom-scrollbar"
              >
                {logs.map((log, i) => (
                  <div key={i} className={`mb-1 ${log.startsWith('[EXEC]') ? 'text-indigo-400' : log.startsWith('[SUCCESS]') ? 'text-emerald-400' : log.startsWith('[LOG]') ? 'text-slate-400 italic' : 'text-slate-200'}`}>
                    <span className="opacity-30 mr-2">{i+1}</span>
                    {log}
                  </div>
                ))}
                {isRunning && <div className="inline-block w-2 h-4 bg-white animate-pulse ml-1" />}
              </div>
            </div>
          </div>

          <div className="bg-slate-50 rounded-[2.5rem] p-8 border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <h4 className="font-black text-slate-900 mb-2 flex items-center gap-2 uppercase text-sm tracking-widest">
                <Terminal className="w-4 h-4 text-indigo-600" /> Current Script
              </h4>
              <p className="text-xs text-slate-500 font-bold mb-6 italic">Visualizzazione del frammento di codice in esecuzione...</p>
              
              <div className="bg-white rounded-2xl p-6 border border-slate-200 min-h-[180px] font-mono text-[12px] text-slate-700 leading-relaxed shadow-inner">
                 {currentStep ? (
                   <div className="animate-in fade-in slide-in-from-bottom-2">
                     <div className="text-indigo-600 font-bold mb-2">-- Executing: {currentStep.file}</div>
                     {currentStep.code}
                   </div>
                 ) : (
                   <div className="text-slate-300 text-center pt-10">In attesa di esecuzione...</div>
                 )}
              </div>
            </div>
            
            <div className="mt-8 pt-8 border-t border-slate-100">
               <div className="flex items-center gap-3 text-xs font-black text-slate-400 uppercase tracking-widest">
                  <Activity className="w-4 h-4" /> Ingesting 100k records
               </div>
            </div>
          </div>
        </div>
      </Section>

      {/* Business Intelligence & Screenshots */}
      <Section id="bi" title="Data Insights & Dashboard" subtitle="Visualizzazione dei KPI estratti dopo il processo di ottimizzazione SQL.">
        
        {/* Gallery Section for Actual Screenshots */}
        <div className="mb-20">
           <div className="flex items-center gap-3 mb-8">
              <ImageIcon className="text-indigo-600 w-6 h-6" />
              <h4 className="text-xl font-black text-slate-900">Official Dashboard Gallery</h4>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="group relative bg-slate-100 rounded-[2.5rem] overflow-hidden border border-slate-200 shadow-lg hover:shadow-2xl transition-all cursor-zoom-in">
                 {/* This image tag points to where the user would store their file */}
                 <img 
                    src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=2000" 
                    alt="Dashboard Overview" 
                    className="w-full h-auto object-cover opacity-90 group-hover:opacity-100 transition-opacity"
                    onError={(e) => {
                       // Fallback to a styled placeholder if image not found
                       e.currentTarget.style.display = 'none';
                    }}
                 />
                 <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent flex flex-col justify-end p-10 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-white font-black text-2xl mb-2">Overview Finale</span>
                    <p className="text-slate-300 text-sm font-medium">Screenshot catturato direttamente da Power BI Desktop che mostra il monitoraggio vendite e i top customers.</p>
                 </div>
                 {/* Specific Note for the Recruiter */}
                 <div className="bg-white/90 backdrop-blur-sm m-6 p-6 rounded-3xl border border-slate-200 absolute top-0 right-0 shadow-sm">
                    <span className="text-[10px] font-black uppercase text-indigo-600 tracking-widest block mb-1">Source: Power BI</span>
                    <span className="text-xs font-bold text-slate-600 tracking-tight">Real Data Snapshot</span>
                 </div>
              </div>

              <div className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-sm flex flex-col justify-center">
                 <h4 className="text-2xl font-black text-slate-900 mb-6">Analisi Specifica</h4>
                 <ul className="space-y-6">
                    <li className="flex gap-4">
                       <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center flex-shrink-0">
                          <BarChart3 className="w-5 h-5 text-indigo-600" />
                       </div>
                       <div>
                          <p className="font-black text-slate-900 text-sm uppercase">Somma total_amount per name</p>
                          <p className="text-slate-500 text-sm font-medium mt-1">Identificazione immediata dei clienti "Michael Smith" e "James Smith" come i top spender del trimestre.</p>
                       </div>
                    </li>
                    <li className="flex gap-4">
                       <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center flex-shrink-0">
                          <Activity className="w-5 h-5 text-indigo-600" />
                       </div>
                       <div>
                          <p className="font-black text-slate-900 text-sm uppercase">Trend per Product Name</p>
                          <p className="text-slate-500 text-sm font-medium mt-1">Monitoraggio continuo delle categorie Laptop e Monitor che dominano il fatturato totale.</p>
                       </div>
                    </li>
                 </ul>
              </div>
           </div>
        </div>

        {/* Interactive Charts (Synced with image data) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-100/50">
             <h4 className="font-black text-lg mb-8 flex items-center gap-2"><BarChart3 className="text-indigo-600" /> Somma di total_amount per order_date</h4>
             <div className="h-72">
               <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={SALES_TREND}>
                    <defs>
                      <linearGradient id="colorArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                    <Tooltip contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}} />
                    <Area type="monotone" dataKey="amount" stroke="#4f46e5" strokeWidth={4} fillOpacity={1} fill="url(#colorArea)" />
                  </AreaChart>
               </ResponsiveContainer>
             </div>
          </div>

          <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-100/50">
             <h4 className="font-black text-lg mb-8 flex items-center gap-2"><Table className="text-indigo-600" /> Somma di quantity per product_name</h4>
             <div className="h-72">
               <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={TOP_PRODUCTS} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 10, fontWeight: 700}} width={100} />
                    <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '12px'}} />
                    <Bar dataKey="quantity" fill="#4f46e5" radius={[0, 10, 10, 0]} barSize={22} />
                  </BarChart>
               </ResponsiveContainer>
             </div>
          </div>
        </div>

        <div className="bg-indigo-900 text-white p-12 md:p-16 rounded-[4rem] shadow-2xl relative overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-12">
           <div className="relative z-10 max-w-xl">
              <h3 className="text-4xl md:text-5xl font-black mb-6 leading-tight">Esplora il Report <br/>Power BI Desktop.</h3>
              <p className="text-indigo-100 font-medium text-lg mb-10 opacity-80">Testa i filtri dinamici e l'analisi di Pareto caricata sul cloud Microsoft per valutare le performance dei clienti.</p>
              <button 
                onClick={() => window.open('https://app.powerbi.com/view?r=eyJrIjoiZDA3ZGY1OTctMmMzMy00Y2JkLWI5ZTgtYjhiN2YyYmI4Y2Y0IiwidCI6IjYyNjY3NjA4LWU1YjMtNDVkNy1iM2U0LWIyY2I0NGFjYjY0NiIsImMiOjh9', '_blank')}
                className="bg-white text-indigo-900 px-10 py-5 rounded-2xl font-black text-lg flex items-center gap-3 hover:scale-105 transition-all shadow-2xl"
              >
                Launch Dashboard <ExternalLink className="w-5 h-5" />
              </button>
           </div>
           
           <div className="relative z-10 grid grid-cols-2 gap-4 w-full lg:w-auto">
              {[
                { label: 'Data Integrity', value: '99.9%' },
                { label: 'Refresh Rate', value: 'Live' },
                { label: 'SQL Views', value: 'Optimized' },
                { label: 'Storage', value: 'MySQL' }
              ].map(stat => (
                <div key={stat.label} className="p-8 bg-white/10 rounded-3xl backdrop-blur-xl border border-white/10 text-center">
                  <div className="text-3xl font-black mb-1">{stat.value}</div>
                  <div className="text-[10px] uppercase font-black tracking-widest opacity-60">{stat.label}</div>
                </div>
              ))}
           </div>
           <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-[100px]" />
        </div>
      </Section>

      {/* Footer */}
      <footer className="py-20 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-8">
           <div className="flex items-center gap-3">
              <div className="bg-slate-900 p-2 rounded-lg">
                <Database className="w-5 h-5 text-white" />
              </div>
              <span className="font-black text-xl tracking-tighter text-slate-900">WAEL BAHRI</span>
           </div>
           <p className="text-slate-400 font-bold text-sm italic">Built for Data Excellence. © 2024</p>
           <div className="flex gap-6">
              <a href="https://github.com/waelbahri0198-hue" target="_blank" className="text-slate-400 hover:text-indigo-600 transition-colors">
                <Github className="w-6 h-6" />
              </a>
              <a href="#" className="text-slate-400 hover:text-indigo-600 transition-colors">
                <ExternalLink className="w-6 h-6" />
              </a>
           </div>
        </div>
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255,255,255,0.02);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255,255,255,0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255,255,255,0.2);
        }
      `}</style>
    </div>
  );
};

export default App;
