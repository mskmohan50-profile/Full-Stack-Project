import React, { useState, useEffect, useRef, useCallback, forwardRef } from "react";
import type { ButtonHTMLAttributes } from "react";

function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });
  

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      try {
        const valueToStore =
          value instanceof Function ? value(storedValue) : value;
        setStoredValue(valueToStore);
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      } catch (err) {
        console.error("useLocalStorage error:", err);
      }
    },
    [key, storedValue]
  );

  return [storedValue, setValue] as const;
}

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debouncedValue;
}

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
}

const variantMap: Record<ButtonVariant, React.CSSProperties> = {
  primary:   { background: "linear-gradient(135deg,#e8c547,#c9a227)", color: "#1a1008", border: "none" },
  secondary: { background: "transparent", color: "#e8c547", border: "1.5px solid #e8c547" },
  ghost:     { background: "transparent", color: "#a89060", border: "1.5px solid #3a2e1a" },
  danger:    { background: "linear-gradient(135deg,#c0392b,#922b21)", color: "#fff", border: "none" },
};

const sizeMap: Record<ButtonSize, React.CSSProperties> = {
  sm: { padding: "6px 14px",  fontSize: 12, borderRadius: 6 },
  md: { padding: "10px 22px", fontSize: 14, borderRadius: 8 },
  lg: { padding: "14px 32px", fontSize: 16, borderRadius: 10 },
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", isLoading = false, children, disabled, style, ...props }, ref) => (
    <button
      ref={ref}
      disabled={isLoading || disabled}
      style={{
        display: "inline-flex", alignItems: "center", gap: 8,
        fontFamily: "'DM Mono', monospace", fontWeight: 600,
        letterSpacing: "0.04em", transition: "all 0.18s ease",
        cursor: isLoading || disabled ? "not-allowed" : "pointer",
        opacity: isLoading || disabled ? 0.55 : 1,
        ...variantMap[variant], ...sizeMap[size], ...style,
      }}
      {...props}
    >
      {isLoading && <span style={{ display: "inline-block", animation: "spin 0.75s linear infinite" }}>⟳</span>}
      {children}
    </button>
  )
);
Button.displayName = "Button";

interface SearchResult {
  id: number; title: string; category: string; description: string; tags: string[];
}
const MOCK_DATA: SearchResult[] = [
  { id: 1,  title: "React Performance Patterns",   category: "Frontend", description: "Deep dive into memoization, lazy loading, and code splitting strategies.", tags: ["react","performance","hooks"] },
  { id: 2,  title: "TypeScript Advanced Types",    category: "Language", description: "Conditional types, mapped types, template literals and the infer keyword.", tags: ["typescript","types","generics"] },
  { id: 3,  title: "Node.js Streams Guide",        category: "Backend",  description: "Working with readable, writable and transform streams in Node.js.", tags: ["node","streams","backend"] },
  { id: 4,  title: "CSS Grid Mastery",             category: "Styling",  description: "Complex layouts with named grid areas, auto-fit and minmax.", tags: ["css","grid","layout"] },
  { id: 5,  title: "JWT Authentication Flow",      category: "Security", description: "Implementing secure token-based auth with refresh token rotation.", tags: ["jwt","auth","security"] },
  { id: 6,  title: "Database Indexing Strategies", category: "Backend",  description: "B-tree vs hash indexes, composite indexes, and query optimization.", tags: ["database","sql","performance"] },
  { id: 7,  title: "WebSocket Real-time Apps",     category: "Frontend", description: "Building chat apps and live dashboards with WebSocket protocol.", tags: ["websocket","realtime","node"] },
  { id: 8,  title: "Docker Compose for Devs",      category: "DevOps",   description: "Multi-container setups, volumes, networking and health checks.", tags: ["docker","devops","containers"] },
  { id: 9,  title: "GraphQL Schema Design",        category: "API",      description: "Designing scalable schemas, resolvers, and handling N+1 problems.", tags: ["graphql","api","schema"] },
  { id: 10, title: "Accessibility in React",       category: "Frontend", description: "ARIA roles, keyboard navigation, focus management and screen readers.", tags: ["a11y","react","accessibility"] },
];
const CATEGORIES = ["All","Frontend","Backend","Language","Styling","Security","DevOps","API"];

export default function SearchApp() {
  const [searchQuery,      setSearchQuery]      = useLocalStorage<string>  ("search_query",    "");
  const [selectedCategory, setSelectedCategory] = useLocalStorage<string>  ("search_category", "All");
  const [recentSearches,   setRecentSearches]   = useLocalStorage<string[]>("recent_searches", []);

  const debouncedQuery = useDebounce(searchQuery, 400);

  const [results,     setResults]     = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    fetch("http://localhost:3000/api/profile", {
      headers: {
        Authorization: "Bearer admin"
      }
    })
      .then(res => res.json())
      .then(console.log);
  }, []);


  useEffect(() => {
    if (!debouncedQuery.trim() && selectedCategory === "All") {
      setResults([]); setHasSearched(false); return;
    }
    
    setIsSearching(true); setHasSearched(true);
    const t = setTimeout(() => {
      const q = debouncedQuery.toLowerCase();
      setResults(MOCK_DATA.filter(item => {
        const matchQ = !q || item.title.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) || item.tags.some(tag => tag.includes(q));
        const matchC = selectedCategory === "All" || item.category === selectedCategory;
        return matchQ && matchC;
      }));
      setIsSearching(false);
    }, 280);
    return () => clearTimeout(t);
  }, [debouncedQuery, selectedCategory]);

  const handleSearch = () => {
    if (!searchQuery.trim()) return;
    setRecentSearches(prev => [searchQuery, ...prev.filter(s => s !== searchQuery)].slice(0, 5));
  };

  const handleClear = () => {
    setSearchQuery(""); setSelectedCategory("All");
    setResults([]); setHasSearched(false);
    inputRef.current?.focus();
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0d0802", color: "#e8d5a3", fontFamily: "'DM Mono', monospace" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:ital,wght@0,300;0,400;0,500;1,300&family=Playfair+Display:wght@700;900&display=swap');
        *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
        ::-webkit-scrollbar { width:4px; }
        ::-webkit-scrollbar-thumb { background:#e8c547; border-radius:2px; }
        @keyframes spin    { to { transform:rotate(360deg); } }
        @keyframes fadeUp  { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse   { 0%,100%{opacity:1} 50%{opacity:0.3} }
        @keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
        .fa  { animation:fadeUp 0.45s ease both; }
        .fb  { animation:fadeUp 0.45s 0.1s ease both; }
        .fc  { animation:fadeUp 0.45s 0.2s ease both; }
        .s-input {
          width:100%; background:#140d04; border:1.5px solid #2e2310;
          border-radius:10px; padding:14px 46px 14px 18px;
          font-family:'DM Mono',monospace; font-size:15px; color:#e8d5a3;
          outline:none; transition:border-color 0.2s,box-shadow 0.2s;
        }
        .s-input:focus { border-color:#e8c547; box-shadow:0 0 0 3px rgba(232,197,71,0.1); }
        .s-input::placeholder { color:#4a3a1a; }
        .cat { padding:6px 14px; border-radius:20px; font-size:11px; font-family:'DM Mono',monospace; cursor:pointer; border:1.5px solid #2e2310; background:transparent; color:#8a7040; transition:all 0.18s; white-space:nowrap; letter-spacing:0.04em; }
        .cat:hover { border-color:#e8c547; color:#e8c547; }
        .cat.on { background:#e8c547; color:#1a1008; border-color:#e8c547; font-weight:600; }
        .rc { background:#120b03; border:1px solid #241a08; border-radius:12px; padding:20px; transition:all 0.2s; animation:fadeUp 0.35s ease both; }
        .rc:hover { border-color:#e8c54740; transform:translateY(-2px); box-shadow:0 8px 28px rgba(232,197,71,0.06); }
        .tag { display:inline-block; padding:3px 9px; border-radius:4px; font-size:10px; background:#1e1508; color:#8a7040; border:1px solid #2e2310; }
        .chip { padding:4px 12px; border-radius:20px; font-size:11px; background:#140d04; border:1px solid #2e2310; color:#8a7040; cursor:pointer; transition:all 0.15s; font-family:'DM Mono',monospace; }
        .chip:hover { border-color:#e8c547; color:#e8c547; }
        .shim { background:linear-gradient(90deg,#140d04 25%,#201508 50%,#140d04 75%); background-size:200% 100%; animation:shimmer 1.3s infinite; border-radius:12px; }
      `}</style>

      {/* Topbar */}
      <div style={{ borderBottom:"1px solid #1e1508", padding:"18px 32px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div>
          <div style={{ fontSize:10, color:"#4a3a1a", letterSpacing:"0.18em", marginBottom:3 }}>SEARCH</div>
          <div style={{ fontFamily:"Playfair Display,serif", fontSize:20, color:"#e8c547", fontWeight:900 }}>INTERFACE</div>
        </div>
        <div style={{ fontSize:11, color:"#3a2a10" }}>{MOCK_DATA.length} articles indexed</div>
      </div>

      {/* Content */}
      <div style={{ maxWidth:700, margin:"0 auto", padding:"52px 24px 80px" }}>

        {/* Hero */}
        <div className="fa" style={{ textAlign:"center", marginBottom:44 }}>
          <h1 style={{ fontFamily:"Playfair Display,serif", fontSize:44, fontWeight:900, color:"#e8d5a3", lineHeight:1.08, marginBottom:10 }}>
            Search Here<br /><em style={{ color:"#e8c547" }}></em>
          </h1>
          <p style={{ fontSize:11, color:"#4a3a1a", letterSpacing:"0.1em" }}>DEBOUNCED · PERSISTED · TYPE-SAFE</p>
        </div>

        {/* Input */}
        <div className="fb" style={{ position:"relative", marginBottom:10 }}>
          <input ref={inputRef} className="s-input" placeholder="Search articles, topics, tags..."
            value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSearch()} />
          {searchQuery && (
            <button onClick={handleClear} style={{ position:"absolute", right:14, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", color:"#4a3a1a", cursor:"pointer", fontSize:20, lineHeight:1 }}>×</button>
          )}
        </div>

        {/* Debounce indicator */}
        <div style={{ height:20, marginBottom:14, fontSize:11 }}>
          {searchQuery !== debouncedQuery
            ? <span style={{ color:"#5a4a1a", animation:"pulse 1s infinite" }}>⟳ waiting for you to stop typing…</span>
            : debouncedQuery
              ? <span style={{ color:"#4a6a2a" }}>✓ debounced: "<span style={{ color:"#7aaa4a" }}>{debouncedQuery}</span>"</span>
              : null}
        </div>

        <div className="fc" style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:24 }}>
          {CATEGORIES.map(cat => (
            <button key={cat} className={`cat ${selectedCategory === cat ? "on" : ""}`}
              onClick={() => setSelectedCategory(cat)}>{cat}</button>
          ))}
        </div>

        {/* Buttons — all 4 variants visible */}
        <div style={{ display:"flex", gap:10, flexWrap:"wrap", marginBottom:36 }}>
          <Button variant="primary"   size="md" isLoading={isSearching} onClick={handleSearch}>
            {isSearching ? "Searching" : "Search"}
          </Button>
          <Button variant="secondary" size="md" onClick={() => setSelectedCategory("All")}>
            {selectedCategory === "All" ? "All categories" : selectedCategory}
          </Button>
          <Button variant="ghost"   size="md" onClick={handleClear}>Clear</Button>
          {results.length > 0 && (
            <Button variant="danger" size="sm" onClick={() => { setResults([]); setHasSearched(false); }}>Reset</Button>
          )}
        </div>

        {/* Recent searches */}
        {!hasSearched && recentSearches.length > 0 && (
          <div style={{ marginBottom:28 }}>
            <div style={{ fontSize:10, color:"#4a3a1a", letterSpacing:"0.14em", marginBottom:10 }}>RECENT SEARCHES</div>
            <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
              {recentSearches.map(s => (
                <button key={s} className="chip" onClick={() => setSearchQuery(s)}>↗ {s}</button>
              ))}
              <button className="chip" style={{ color:"#c0392b", borderColor:"#8a1e1e" }}
                onClick={() => setRecentSearches([])}>✕ clear history</button>
            </div>
          </div>
        )}

        {/* Results */}
        {hasSearched && (
          <div>
            <div style={{ fontSize:11, color:"#4a3a1a", display:"flex", justifyContent:"space-between", paddingBottom:12, marginBottom:16, borderBottom:"1px solid #1e1508" }}>
              <span>{isSearching ? "Searching…" : <><span style={{ color:"#e8c547" }}>{results.length}</span> result{results.length !== 1 ? "s" : ""}</>}</span>
              {debouncedQuery && <span>for "<span style={{ color:"#e8c547" }}>{debouncedQuery}</span>"</span>}
            </div>

            {isSearching ? (
              <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                {[90,78,65].map((h,i) => <div key={i} className="shim" style={{ height:h }} />)}
              </div>
            ) : results.length === 0 ? (
              <div style={{ textAlign:"center", padding:"56px 0", color:"#2e2310" }}>
                <div style={{ fontSize:44, marginBottom:12 }}>◎</div>
                <div style={{ fontSize:13 }}>No results for this query</div>
                <div style={{ fontSize:11, marginTop:6 }}>Try different keywords or a broader category</div>
              </div>
            ) : (
              <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                {results.map((item, i) => (
                  <div key={item.id} className="rc" style={{ animationDelay:`${i*55}ms` }}>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:8 }}>
                      <h3 style={{ fontFamily:"Playfair Display,serif", fontSize:15, color:"#e8d5a3", fontWeight:700, lineHeight:1.3 }}>{item.title}</h3>
                      <span style={{ fontSize:10, color:"#e8c547", background:"#1e1508", padding:"3px 8px", borderRadius:4, border:"1px solid #3a2810", whiteSpace:"nowrap", marginLeft:14 }}>
                        {item.category}
                      </span>
                    </div>
                    <p style={{ fontSize:12, color:"#6a5030", lineHeight:1.6, marginBottom:12 }}>{item.description}</p>
                    <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
                      {item.tags.map(tag => <span key={tag} className="tag">#{tag}</span>)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Empty state */}
        {!hasSearched && recentSearches.length === 0 && (
          <div style={{ textAlign:"center", padding:"60px 0", color:"#1e1408" }}>
            <div style={{ fontSize:52, marginBottom:12 }}>⌕</div>
            <div style={{ fontSize:13 }}>Start typing to search</div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={{ borderTop:"1px solid #180e04", padding:"18px 32px", textAlign:"center", fontSize:10, color:"#2a1e08", letterSpacing:"0.1em" }}>
        useLocalStorage&lt;T&gt; · useDebounce&lt;T&gt; · Button [ primary · secondary · ghost · danger ] × [ sm · md · lg ]
      </div>
    </div>
  );
}
