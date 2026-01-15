
import React, { useState } from 'react';
import { SEOOutput } from '../types';
import { 
  ClipboardIcon, CheckIcon, ExternalLinkIcon, Weight, Ruler, Box, Lock, 
  LayoutList, Info, TrendingUp, ChevronDown, ChevronUp, Search as SearchIcon, Tags
} from 'lucide-react';

interface Props {
  data: SEOOutput;
}

const formatDescription = (text: string) => {
  return text.split('\n').map((line, i) => {
    const formattedLine = line.split(/(\*\*.*?\*\*)/).map((part, j) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={j} className="text-slate-900 font-black">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
    return <p key={i} className={line.trim() === '' ? 'h-4' : 'mb-3'}>{formattedLine}</p>;
  });
};

export const ProductCard: React.FC<Props> = ({ data: initialData }) => {
  const [data] = useState(initialData);
  const [isExpanded, setIsExpanded] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const copyToClipboard = (e: React.MouseEvent, text: string, field: string) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const CopyButton = ({ text, field }: { text: string; field: string }) => (
    <button
      onClick={(e) => copyToClipboard(e, text, field)}
      className="p-1.5 hover:bg-white hover:shadow-sm rounded-lg transition-all border border-transparent hover:border-slate-200"
      title="Kopiera till urklipp"
    >
      {copiedField === field ? (
        <CheckIcon size={14} className="text-green-500" />
      ) : (
        <ClipboardIcon size={14} className="text-slate-400" />
      )}
    </button>
  );

  return (
    <div className="bg-white border border-slate-200 rounded-3xl shadow-lg overflow-hidden mb-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      {/* Header - Alltid synlig */}
      <div 
        className={`px-8 py-5 flex justify-between items-center cursor-pointer transition-colors ${isExpanded ? 'bg-slate-900 text-white' : 'bg-white hover:bg-slate-50 text-slate-900'}`}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-6">
          <div className="flex flex-col gap-0.5">
            <label className={`text-[10px] font-black uppercase tracking-widest ${isExpanded ? 'text-blue-400' : 'text-slate-400'}`}>Artikelnummer</label>
            <div className="flex items-center gap-2">
              <span className="font-mono text-lg font-bold">{data.sku || 'EJ ANGIVET'}</span>
            </div>
          </div>
          <div className="h-8 w-px bg-slate-200 hidden md:block" />
          <div className="flex flex-col gap-0.5">
            <label className={`text-[10px] font-black uppercase tracking-widest ${isExpanded ? 'text-blue-400' : 'text-slate-400'}`}>Produktnamn</label>
            <span className="font-bold text-lg line-clamp-1">{data.productTitle}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          {!isExpanded && data.competitorInfo && data.competitorInfo.length > 0 && (
            <div className="hidden lg:flex items-center gap-2 px-3 py-1 bg-green-50 border border-green-100 rounded-full">
              <TrendingUp size={12} className="text-green-600" />
              <span className="text-[10px] font-black text-green-700 uppercase">Hittade priser</span>
            </div>
          )}
          <div className={`p-2 rounded-full transition-transform ${isExpanded ? 'bg-slate-800 text-blue-400' : 'bg-slate-100 text-slate-400'}`}>
            {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </div>
        </div>
      </div>
      
      {/* Expanderbart innehåll */}
      {isExpanded && (
        <div className="p-8 space-y-10 border-t border-slate-100 animate-in slide-in-from-top-2 duration-300 bg-white">
          {/* Titlar */}
          <div className="space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <div className="flex items-center justify-between mb-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Fullständigt produktnamn (Norce)</label>
                <CopyButton text={data.productTitle} field="title" />
              </div>
              <h3 className="text-2xl font-black text-slate-800">{data.productTitle}</h3>
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <div className="flex items-center justify-between mb-1">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">H1-Rubrik</label>
                <CopyButton text={data.h1} field="h1" />
              </div>
              <span className="text-lg font-bold text-slate-700">{data.h1}</span>
            </div>
          </div>

          {/* Marknadsöverblick */}
          {data.competitorInfo && data.competitorInfo.length > 0 && (
            <div className="space-y-4">
              <label className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                <TrendingUp size={16} className="text-green-500" /> Marknadsöverblick & Prisjämförelse
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {data.competitorInfo.map((comp, i) => (
                  <a 
                    key={i} 
                    href={comp.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="bg-green-50/50 border border-green-100 p-4 rounded-2xl hover:bg-green-100 transition-all group"
                  >
                    <div className="text-[10px] font-black text-green-700 uppercase mb-1 flex items-center justify-between">
                      {comp.retailerName}
                      <ExternalLinkIcon size={10} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="text-lg font-black text-slate-800">{comp.price}</div>
                    <div className="text-[10px] text-green-600 font-bold mt-1 uppercase">Se hos återförsäljare</div>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Beskrivning */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Info size={16} className="text-blue-500" /> Säljande Beskrivning
              </label>
              <CopyButton text={data.description} field="desc" />
            </div>
            <div className="p-8 bg-slate-50 rounded-3xl border border-slate-100 text-[15px] leading-relaxed text-slate-600 shadow-inner">
              {formatDescription(data.description)}
            </div>
          </div>

          {/* Mått & Specifikationer */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <label className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                <Ruler size={16} className="text-blue-500" /> Måttspecifikationer
              </label>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                  <span className="text-[10px] font-black text-slate-400 uppercase block mb-3 border-b border-slate-100 pb-1">Utvändiga (mm)</span>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between font-mono"><span className="text-slate-400 uppercase text-[9px]">Höjd</span> <span className="font-bold text-slate-700">{data.specifications.external.height}</span></div>
                    <div className="flex justify-between font-mono"><span className="text-slate-400 uppercase text-[9px]">Bredd</span> <span className="font-bold text-slate-700">{data.specifications.external.width}</span></div>
                    <div className="flex justify-between font-mono"><span className="text-slate-400 uppercase text-[9px]">Djup</span> <span className="font-bold text-slate-700">{data.specifications.external.depth}</span></div>
                  </div>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                  <span className="text-[10px] font-black text-slate-400 uppercase block mb-3 border-b border-slate-100 pb-1">Invändiga (mm)</span>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between font-mono"><span className="text-slate-400 uppercase text-[9px]">Höjd</span> <span className="font-bold text-slate-700">{data.specifications.internal.height}</span></div>
                    <div className="flex justify-between font-mono"><span className="text-slate-400 uppercase text-[9px]">Bredd</span> <span className="font-bold text-slate-700">{data.specifications.internal.width}</span></div>
                    <div className="flex justify-between font-mono"><span className="text-slate-400 uppercase text-[9px]">Djup</span> <span className="font-bold text-slate-700">{data.specifications.internal.depth}</span></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                <Box size={16} className="text-blue-500" /> Egenskaper & Inredning
              </label>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-xl shadow-sm">
                  <div className="flex items-center gap-3">
                    <Weight size={14} className="text-slate-400" />
                    <span className="text-xs font-bold text-slate-600 uppercase">Vikt</span>
                  </div>
                  <span className="font-mono font-bold text-slate-800">{data.weightGram} g</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-xl shadow-sm">
                  <div className="flex items-center gap-3">
                    <Lock size={14} className="text-slate-400" />
                    <span className="text-xs font-bold text-slate-600 uppercase">Lås</span>
                  </div>
                  <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">{data.specifications.lockType}</span>
                </div>
                <div className="flex flex-col p-3 bg-white border border-slate-100 rounded-xl shadow-sm gap-2">
                  <div className="flex items-center gap-3">
                    <LayoutList size={14} className="text-slate-400" />
                    <span className="text-xs font-bold text-slate-600 uppercase">Inredningsdetaljer</span>
                  </div>
                  <span className="text-xs font-medium text-slate-800 italic ml-7">{data.specifications.interior}</span>
                </div>
              </div>
            </div>
          </div>

          {/* SEO Metadata - Återställd och Förbättrad */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <label className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
              <SearchIcon size={16} className="text-blue-600" /> Norce SEO Metadata
            </label>
            <div className="grid grid-cols-1 gap-4">
              {/* Meta Title */}
              <div className="bg-blue-50/50 p-5 rounded-2xl border border-blue-100/50">
                <div className="flex justify-between items-center mb-2">
                  <label className="text-[10px] font-black text-blue-900 uppercase tracking-wider">Meta Title</label>
                  <CopyButton text={data.metaTitle} field="mt" />
                </div>
                <div className="text-sm font-bold text-slate-800 bg-white p-3 rounded-xl border border-blue-100 shadow-sm">
                  {data.metaTitle}
                </div>
                <div className="mt-2 text-[9px] font-bold text-blue-400 uppercase">Rekommenderas: 50-60 tecken (Nuvarande: {data.metaTitle.length})</div>
              </div>
              
              {/* Meta Description */}
              <div className="bg-blue-50/50 p-5 rounded-2xl border border-blue-100/50">
                <div className="flex justify-between items-center mb-2">
                  <label className="text-[10px] font-black text-blue-900 uppercase tracking-wider">Meta Description</label>
                  <CopyButton text={data.metaDescription} field="md" />
                </div>
                <div className="text-xs font-medium text-slate-600 bg-white p-3 rounded-xl border border-blue-100 shadow-sm leading-relaxed">
                  {data.metaDescription}
                </div>
                <div className="mt-2 text-[9px] font-bold text-blue-400 uppercase">Rekommenderas: 150-160 tecken (Nuvarande: {data.metaDescription.length})</div>
              </div>

              {/* Tags/Keywords */}
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
                <div className="flex justify-between items-center mb-3">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Tags size={12} /> Produkt-taggar / Keywords
                  </label>
                  <CopyButton text={data.tags.join(', ')} field="tags" />
                </div>
                <div className="flex flex-wrap gap-2">
                  {data.tags.map((tag, idx) => (
                    <span key={idx} className="px-3 py-1 bg-white border border-slate-200 rounded-full text-[10px] font-bold text-slate-600 shadow-sm">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Källor */}
          {data.sources && data.sources.length > 0 && (
            <div className="pt-6 border-t border-slate-100">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-4">Verifierade källor & Allmän info</label>
              <div className="flex flex-wrap gap-3">
                {data.sources.map((s, i) => s.web && (
                  <a 
                    key={i} 
                    href={s.web.uri} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="px-4 py-2 bg-white border border-slate-200 rounded-full text-[10px] font-black text-slate-600 hover:text-blue-600 hover:border-blue-200 transition-all flex items-center gap-2 shadow-sm"
                  >
                    <ExternalLinkIcon size={12} className="text-blue-500" />
                    {s.web.title.length > 30 ? s.web.title.substring(0, 30) + '...' : s.web.title}
                  </a>
                ))}
              </div>
            </div>
          )}
          
          <div className="flex justify-end pt-4 border-t border-slate-100">
             <button 
               onClick={() => setIsExpanded(false)}
               className="text-xs font-black text-slate-400 uppercase hover:text-blue-600 transition-colors"
             >
               Stäng detaljerad vy
             </button>
          </div>
        </div>
      )}
    </div>
  );
};
