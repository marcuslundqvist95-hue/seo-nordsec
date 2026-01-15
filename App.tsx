
import React, { useState, useEffect, useMemo } from 'react';
import { generateProductSEO } from './services/geminiService';
import { AppState, SEOOutput } from './types';
import { ProductCard } from './components/ProductCard';
import { Shield, Upload, Search, Sparkles, Download, Trash2, Hash, Filter } from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('nordsec_history');
    return {
      isProcessing: false,
      inputs: [],
      results: saved ? JSON.parse(saved) : [],
      error: null,
    };
  });

  const [currentInput, setCurrentInput] = useState<string>('');
  const [currentSKU, setCurrentSKU] = useState<string>('');
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    localStorage.setItem('nordsec_history', JSON.stringify(state.results));
  }, [state.results]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setCurrentImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const processProduct = async () => {
    if (!currentInput && !currentImage) return;

    setState(prev => ({ ...prev, isProcessing: true, error: null }));
    
    try {
      const result = await generateProductSEO({
        text: currentInput,
        imageUrl: currentImage || undefined,
        sku: currentSKU
      });

      setState(prev => ({
        ...prev,
        isProcessing: false,
        results: [result, ...prev.results]
      }));
      
      setCurrentInput('');
      setCurrentSKU('');
      setCurrentImage(null);
    } catch (err) {
      console.error(err);
      setState(prev => ({
        ...prev,
        isProcessing: false,
        error: "Kunde inte generera data. Kontrollera din anslutning eller att din beskrivning/länk är giltig."
      }));
    }
  };

  const clearHistory = () => {
    if (window.confirm("Är du säker på att du vill rensa all historik?")) {
      setState(prev => ({ ...prev, results: [] }));
    }
  };

  const exportToCSV = () => {
    if (state.results.length === 0) return;
    const headers = ["SKU", "Produktnamn", "H1", "Beskrivning", "Vikt (gram)", "Meta Title", "Meta Description", "Taggar"];
    const rows = state.results.map(r => [
      r.sku, r.productTitle, r.h1, 
      r.description.replace(/\n/g, " "),
      r.weightGram, r.metaTitle, r.metaDescription, r.tags.join(", ")
    ]);
    const csvContent = [headers, ...rows].map(e => e.map(String).map(v => `"${v.replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob(["\ufeff" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `nordsec_norce_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const filteredResults = useMemo(() => {
    if (!searchQuery) return state.results;
    const query = searchQuery.toLowerCase();
    return state.results.filter(r => 
      r.productTitle.toLowerCase().includes(query) || 
      r.sku.toLowerCase().includes(query) ||
      r.h1.toLowerCase().includes(query)
    );
  }, [state.results, searchQuery]);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-slate-900 text-white py-12 px-4 shadow-lg border-b-4 border-blue-600">
        <div className="max-w-4xl mx-auto flex flex-col items-center text-center">
          <div className="bg-blue-600 p-3 rounded-2xl mb-6 shadow-xl">
             <Shield size={40} className="text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-2 uppercase">
            Nordsec <span className="text-blue-500 italic">Norce PIM</span>
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl font-medium">
            Exakt datagenerering för Nordsec-produkter. Optimerad för Norce PIM.
          </p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-12 -mt-8">
        <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden mb-12">
          <div className="bg-slate-50 border-b border-slate-100 px-8 py-4 flex items-center gap-2">
            <Sparkles size={18} className="text-blue-600" />
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Skapa Norce Produkt</span>
          </div>
          <div className="p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-2">
                <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                  <Search size={16} /> Leverantörsinfo (Länk/Text)
                </label>
                <textarea
                  className="w-full px-5 py-4 rounded-2xl border-2 border-slate-200 bg-white text-slate-800 focus:border-blue-500 outline-none transition-all h-32 font-medium"
                  placeholder="Klistra in länk eller beskrivning..."
                  value={currentInput}
                  onChange={(e) => setCurrentInput(e.target.value)}
                />
              </div>
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                    <Hash size={16} /> Artikelnummer
                  </label>
                  <input
                    className="w-full px-5 py-4 rounded-2xl border-2 border-slate-200 bg-white text-slate-800 focus:border-blue-500 outline-none font-bold"
                    placeholder="T.ex. 100-22"
                    value={currentSKU}
                    onChange={(e) => setCurrentSKU(e.target.value)}
                  />
                </div>
                <div>
                  <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" id="image-upload" />
                  <label htmlFor="image-upload" className="flex items-center gap-3 p-4 border-2 border-dashed border-slate-200 rounded-2xl cursor-pointer hover:bg-slate-50 block">
                    <Upload size={18} className="text-slate-400" />
                    <span className="text-xs font-bold text-slate-400 uppercase">{currentImage ? 'Bild vald' : 'Ladda upp bild'}</span>
                  </label>
                </div>
              </div>
            </div>

            {state.error && (
              <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm font-bold animate-pulse">
                {state.error}
              </div>
            )}

            <button
              onClick={processProduct}
              disabled={state.isProcessing || (!currentInput && !currentImage)}
              className="w-full h-16 bg-blue-600 text-white text-lg font-black rounded-2xl hover:bg-blue-700 disabled:bg-slate-100 disabled:text-slate-300 transition-all shadow-xl active:scale-[0.98] uppercase flex items-center justify-center gap-3"
            >
              {state.isProcessing ? "Analyserar..." : "Generera för Norce"}
              {!state.isProcessing && <Sparkles size={20} />}
            </button>
          </div>
        </div>

        {/* Historik & Sök */}
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-4 w-full md:w-auto">
              <h2 className="text-xl font-black text-slate-800 uppercase pl-2 whitespace-nowrap">Historik</h2>
              <div className="relative w-full md:w-64">
                <Filter size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="text"
                  placeholder="Sök i historik..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:border-blue-500"
                />
              </div>
            </div>
            
            <div className="flex gap-2 w-full md:w-auto">
              <button 
                onClick={exportToCSV} 
                disabled={state.results.length === 0}
                className="flex-1 md:flex-none px-4 py-2 bg-slate-900 text-white text-xs font-black rounded-xl uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-blue-600 transition-colors disabled:opacity-50"
              >
                <Download size={14} /> Export CSV
              </button>
              <button 
                onClick={clearHistory}
                disabled={state.results.length === 0}
                className="p-2 text-slate-300 hover:text-red-500 transition-colors disabled:opacity-50"
              >
                <Trash2 size={20}/>
              </button>
            </div>
          </div>

          {filteredResults.length === 0 && state.results.length > 0 && (
            <div className="text-center py-12 bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl">
              <Search size={32} className="mx-auto text-slate-300 mb-4" />
              <p className="text-slate-500 font-bold uppercase text-xs tracking-widest">Inga artiklar matchar din sökning</p>
            </div>
          )}

          <div className="space-y-4">
            {filteredResults.map((res) => (
              <ProductCard key={res.timestamp} data={res} />
            ))}
          </div>
        </div>
      </main>
      
      <footer className="py-12 text-center text-slate-400 text-xs font-bold uppercase tracking-[0.3em]">
        Nordsec Norce Engine &bull; Optimerad för Norce PIM
      </footer>
    </div>
  );
};

export default App;
