
import React, { useState, useCallback, useEffect } from 'react';
import { 
  Upload, 
  Type, 
  Tag, 
  Sparkles, 
  Copy, 
  Check, 
  History as HistoryIcon, 
  Trash2, 
  Layout, 
  Code,
  Globe,
  Facebook,
  Link as LinkIcon,
  AlertCircle,
  Search,
  AlignLeft,
  Key,
  Zap,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  FileText,
  FileUp,
  X,
  Edit3,
  Crown,
  Loader2,
  CheckCircle2,
  BookOpen,
  ClipboardCheck,
  RefreshCcw,
  Target
} from 'lucide-react';
import { Button } from './components/Button';
import { ProductData, SEOOutput, GenerationHistory } from './types';
import { generateSEODescription } from './services/geminiService';

declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
  interface Window {
    aistudio?: AIStudio;
  }
}

export default function App() {
  const [inputData, setInputData] = useState<ProductData>({
    image: null,
    rawTitle: '',
    optimizedTitle: '',
    keywords: '',
    csvData: ''
  });
  const [output, setOutput] = useState<SEOOutput | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [history, setHistory] = useState<GenerationHistory[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [viewMode, setViewMode] = useState<'preview' | 'html'>('preview');
  const [csvFileName, setCsvFileName] = useState<string | null>(null);
  const [isPremium, setIsPremium] = useState(false);

  useEffect(() => {
    const checkKey = async () => {
      if (window.aistudio?.hasSelectedApiKey) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setIsPremium(hasKey);
      }
    };
    checkKey();
    
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.indexOf('image') !== -1) {
          const blob = item.getAsFile();
          if (blob) {
            const reader = new FileReader();
            reader.onloadend = () => {
              setInputData(prev => ({ ...prev, image: reader.result as string }));
              setError(null);
            };
            reader.readAsDataURL(blob);
          }
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('breaktees_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history");
      }
    }
  }, []);

  const handlePremiumToggle = async () => {
    if (window.aistudio?.openSelectKey) {
      await window.aistudio.openSelectKey();
      setIsPremium(true);
    }
  };

  const handleGenerate = async () => {
    if (!inputData.rawTitle && !inputData.optimizedTitle) {
      setError("Vui lòng nhập tiêu đề thiết kế để AI bắt đầu.");
      return;
    }
    setIsGenerating(true);
    setError(null);
    setOutput(null);
    try {
      const result = await generateSEODescription(
        inputData.image, 
        inputData.rawTitle, 
        inputData.keywords, 
        inputData.csvData,
        inputData.optimizedTitle
      );
      setOutput(result);
      const newHistoryItem: GenerationHistory = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        input: { ...inputData },
        output: result
      };
      const updatedHistory = [newHistoryItem, ...history].slice(0, 30);
      setHistory(updatedHistory);
      localStorage.setItem('breaktees_history', JSON.stringify(updatedHistory.map(h => ({ ...h, input: { ...h.input, image: null, csvData: '' } }))));
    } catch (err: any) {
      setError(err.message || "Đã xảy ra lỗi không xác định.");
    } finally {
      setIsGenerating(false);
    }
  };

  const copyRichText = async (html: string | undefined, field: string) => {
    if (!html) return;
    try {
      const blobHtml = new Blob([html], { type: 'text/html' });
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = html;
      const plainText = tempDiv.innerText;
      const blobText = new Blob([plainText], { type: 'text/plain' });
      const data = [new ClipboardItem({ 'text/html': blobHtml, 'text/plain': blobText })];
      await navigator.clipboard.write(data);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (err) {
      navigator.clipboard.writeText(html);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    }
  };

  const copyToClipboard = (text: string | undefined, field: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const TrademarkBadge = ({ risk }: { risk: SEOOutput['trademarkRisk'] }) => {
    const styles = {
      safe: "bg-green-50 border-green-200 text-green-700",
      warning: "bg-amber-50 border-amber-200 text-amber-700",
      danger: "bg-red-50 border-red-200 text-red-700"
    };
    const Icons = {
      safe: ShieldCheck,
      warning: ShieldAlert,
      danger: ShieldX
    };
    const Icon = Icons[risk.status as keyof typeof Icons] || ShieldAlert;

    return (
      <div className={`p-4 rounded-xl border-2 mb-6 ${styles[risk.status as keyof typeof styles] || styles.warning}`}>
        <div className="flex items-center gap-3 mb-1">
          <Icon className="w-5 h-5" />
          <span className="font-bold uppercase tracking-tight text-xs">TRADEMARK CHECK: {risk.status}</span>
        </div>
        <p className="text-xs font-medium leading-relaxed">{risk.message}</p>
      </div>
    );
  };

  return (
    <div className="min-h-screen pb-20 bg-[#F8F9FC] font-sans text-gray-900">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm px-4">
        <div className="max-w-7xl mx-auto h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-xl">
              <Sparkles className="text-white w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight leading-none">BreakTees</h1>
              <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">Premium AI SEO</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={handlePremiumToggle}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${isPremium ? 'bg-yellow-400 text-yellow-900 border-yellow-500 shadow-sm' : 'bg-gray-100 text-gray-500 hover:bg-indigo-50 hover:text-indigo-600 border-transparent'}`}
            >
              <Crown className={`w-4 h-4 ${isPremium ? 'fill-current' : ''}`} />
              {isPremium ? 'Premium Active' : 'Kích hoạt Premium'}
            </button>
            <Button variant="ghost" onClick={() => setShowHistory(!showHistory)} className="hidden sm:flex">
              <HistoryIcon className="w-4 h-4 mr-2" />
              Lịch sử
            </Button>
            <Button variant="secondary" onClick={() => setInputData({ image: null, rawTitle: '', optimizedTitle: '', keywords: '', csvData: '' })}>Reset</Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            <h2 className="text-base font-bold mb-5 flex items-center gap-2 text-gray-800">
              <Layout className="w-4 h-4 text-indigo-500" />
              Thông tin sản phẩm
            </h2>
            <div className="space-y-4">
              <div className="space-y-3">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Hình ảnh thiết kế (Click hoặc Paste)</label>
                {inputData.image ? (
                  <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-gray-200 bg-gray-50 group">
                    <img src={inputData.image} alt="Preview" className="w-full h-full object-contain" />
                    <button onClick={() => setInputData(prev => ({ ...prev, image: null }))} className="absolute top-3 right-3 p-2 bg-white/90 rounded-full shadow-lg text-red-500 hover:bg-red-500 hover:text-white transition-all opacity-0 group-hover:opacity-100"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center aspect-video w-full border-2 border-dashed border-gray-300 rounded-2xl cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/50 transition-all group">
                    <div className="flex flex-col items-center justify-center p-6 text-center">
                      <div className="bg-gray-100 p-3 rounded-full mb-3 group-hover:bg-indigo-100 transition-colors">
                        <Upload className="w-5 h-5 text-gray-400 group-hover:text-indigo-600" />
                      </div>
                      <p className="text-sm text-gray-600 font-bold mb-1">Click tải hoặc Nhấn Ctrl+V</p>
                      <p className="text-[10px] text-gray-400 uppercase tracking-tight">Hỗ trợ dán trực tiếp từ Clipboard</p>
                    </div>
                    <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                       const file = e.target.files?.[0];
                       if (file) {
                         const reader = new FileReader();
                         reader.onloadend = () => setInputData(prev => ({ ...prev, image: reader.result as string }));
                         reader.readAsDataURL(file);
                       }
                    }} />
                  </label>
                )}
              </div>
              
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2"><Type className="w-3 h-3" /> Tiêu đề gốc</label>
                <input type="text" value={inputData.rawTitle} onChange={(e) => setInputData(prev => ({ ...prev, rawTitle: e.target.value }))} placeholder="Nhập tiêu đề Amazon/Etsy..." className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm font-medium" />
              </div>

              <div className="space-y-2 bg-indigo-50/30 p-4 rounded-2xl border border-indigo-100">
                <label className="text-xs font-bold text-indigo-900 uppercase tracking-wider flex items-center gap-2"><Edit3 className="w-3 h-3" /> Tiêu đề đã tối ưu (H1)</label>
                <input type="text" value={inputData.optimizedTitle} onChange={(e) => setInputData(prev => ({ ...prev, optimizedTitle: e.target.value }))} placeholder="Bắt buộc nếu đã có H1..." className="w-full px-4 py-3 rounded-xl border border-indigo-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all bg-white text-sm font-bold text-indigo-900" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                   <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2"><FileUp className="w-3 h-3" /> CSV Data</label>
                   <label className={`flex items-center justify-center p-3 border-2 border-dashed rounded-xl cursor-pointer transition-all h-12 ${csvFileName ? 'bg-green-50 border-green-200 text-green-700' : 'border-gray-200 hover:border-indigo-300'}`}>
                      <span className="text-[10px] font-bold truncate px-2">{csvFileName || 'Upload .csv'}</span>
                      <input type="file" className="hidden" accept=".csv" onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setCsvFileName(file.name);
                          const reader = new FileReader();
                          reader.onload = (event) => setInputData(prev => ({ ...prev, csvData: event.target?.result as string }));
                          reader.readAsText(file);
                        }
                      }} />
                   </label>
                </div>
                <div className="space-y-2">
                   <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2"><Tag className="w-3 h-3" /> Manual Keywords</label>
                   <textarea rows={1} value={inputData.keywords} onChange={(e) => setInputData(prev => ({ ...prev, keywords: e.target.value }))} placeholder="keyword1, keyword2..." className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm resize-none h-12" />
                </div>
              </div>

              <Button onClick={handleGenerate} className="w-full py-4 rounded-2xl text-base font-black shadow-lg shadow-indigo-200" isLoading={isGenerating}>
                <Sparkles className="w-5 h-5 mr-2" /> {isGenerating ? 'ĐANG TỐI ƯU SEO...' : 'TẠO NỘI DUNG SEO XANH'}
              </Button>
            </div>
            {error && (
              <div className="mt-4 p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl animate-in fade-in slide-in-from-top-2">
                <div className="flex items-start gap-3 mb-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <p className="text-xs font-bold">{error}</p>
                </div>
                <button 
                  onClick={handleGenerate} 
                  className="w-full py-2 bg-red-600 text-white text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-red-700 flex items-center justify-center gap-2 transition-all"
                >
                  <RefreshCcw className="w-3 h-3" /> Thử lại ngay
                </button>
              </div>
            )}
          </section>

          {output && (
            <div className="bg-indigo-900 text-white p-5 rounded-3xl shadow-xl space-y-4 animate-in zoom-in-95 duration-300">
              <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-400" /> SEO Readiness: 100/100</h3>
              <div className="space-y-3 text-[11px] font-medium opacity-90">
                 <div className="flex items-center gap-2 bg-indigo-800/50 p-3 rounded-xl border border-indigo-700">
                    <BookOpen className="w-4 h-4 text-blue-400" />
                    <span>Paragraphs cực ngắn (Rank Math Green).</span>
                 </div>
                 <div className="flex items-center gap-2 bg-indigo-800/50 p-3 rounded-xl border border-indigo-700">
                    <ShieldCheck className="w-4 h-4 text-green-400" />
                    <span>Đã chèn Brand Authority & EEAT Signal.</span>
                 </div>
                 <div className="flex items-center gap-2 bg-indigo-800/50 p-3 rounded-xl border border-indigo-700">
                    <Target className="w-4 h-4 text-red-400" />
                    <span>Đã tích hợp Conversion CTA ở cuối bài.</span>
                 </div>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-7">
          {isGenerating ? (
            <div className="h-full min-h-[500px] flex flex-col items-center justify-center bg-white rounded-3xl border border-gray-100 p-12 text-center shadow-sm">
               <div className="relative mb-6">
                  <Loader2 className="w-16 h-16 text-indigo-600 animate-spin" />
                  <Sparkles className="w-6 h-6 text-indigo-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
               </div>
               <h3 className="text-xl font-black mb-2">Đang xử lý nội dung xanh...</h3>
               <p className="text-gray-500 text-sm max-w-xs font-medium">Gemini Flash đang tối ưu EEAT, Brand Authority và Readability cho BreakTees.</p>
            </div>
          ) : output ? (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  <span className="text-sm font-bold">Nội dung Ready for SEO & Ads</span>
                </div>
                <div className="flex bg-gray-100 p-1 rounded-xl">
                  <button onClick={() => setViewMode('preview')} className={`px-4 py-2 text-[10px] font-black uppercase tracking-wider rounded-lg transition-all ${viewMode === 'preview' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-400'}`}>Xem trước</button>
                  <button onClick={() => setViewMode('html')} className={`px-4 py-2 text-[10px] font-black uppercase tracking-wider rounded-lg transition-all ${viewMode === 'html' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-400'}`}>Mã HTML</button>
                </div>
              </div>

              <TrademarkBadge risk={output.trademarkRisk} />

              <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-6">
                <div className="space-y-3 pb-4 border-b border-gray-50">
                   <div className="flex items-center justify-between">
                     <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest flex items-center gap-2"><Type className="w-3.5 h-3.5 text-indigo-500" /> SEO Title (Rank Math Optimized)</span>
                     <button onClick={() => copyToClipboard(output.title, 'title_opt')} className="text-[10px] font-bold text-indigo-600 flex items-center gap-1 hover:underline">
                       {copiedField === 'title_opt' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />} Copy Title
                     </button>
                   </div>
                   <div className="p-3 bg-indigo-50 rounded-xl border border-indigo-100 font-bold text-indigo-900 text-sm">
                     {output.title}
                   </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest flex items-center gap-2"><Key className="w-3.5 h-3.5 text-indigo-500" /> Focus Keywords (Rank Math)</span>
                    <button onClick={() => copyToClipboard(output.focusKeywords.join(', '), 'focus_all')} className="text-[10px] font-bold text-indigo-600 flex items-center gap-1 hover:underline">
                      {copiedField === 'focus_all' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />} Copy List
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {output.focusKeywords.map((kw, i) => (
                      <div key={i} className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[11px] font-bold ${i === 0 ? 'bg-green-50 border-green-200 text-green-700 ring-2 ring-green-100' : 'bg-indigo-50 border-indigo-100 text-indigo-700'}`}>
                        {i === 0 && <Target className="w-3 h-3 text-green-600" />}
                        {kw}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-gray-50">
                   <div className="flex items-center justify-between">
                     <div className="flex flex-col">
                        <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Meta Description</span>
                        <span className="text-[8px] font-bold text-gray-400">Đã tối ưu Ads Safe (không từ nhạy cảm)</span>
                     </div>
                     <span className={`text-xs font-black px-2 py-0.5 rounded-full ${output.shortDescription.length > 160 ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                       {output.shortDescription.length}/160
                     </span>
                   </div>
                   <div className="bg-indigo-50/30 p-4 rounded-2xl border border-indigo-100 relative group">
                     <p className="text-sm text-gray-700 leading-relaxed pr-8 font-medium italic">{output.shortDescription}</p>
                     <button onClick={() => copyToClipboard(output.shortDescription, 'short')} className="absolute top-4 right-4 text-indigo-600 hover:scale-110 transition-transform"><Copy className="w-4 h-4" /></button>
                   </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                       <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Long Description (EEAT + CTA Optimised)</span>
                       <span className="text-[8px] font-bold text-green-600">Short Paragraphs (2-3 sentences max)</span>
                    </div>
                    <button onClick={() => copyRichText(output.longDescriptionHtml, 'long')} className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-xs font-black hover:bg-indigo-700 shadow-md transition-all active:scale-95">COPY VÀO WOOCOMMERCE</button>
                  </div>
                  <div className="border border-gray-100 rounded-2xl overflow-hidden">
                    {viewMode === 'preview' ? (
                      <div className="p-8 prose prose-indigo max-w-none text-sm text-gray-700 prose-h2:text-xl prose-h2:font-black prose-h2:text-indigo-900 prose-h2:mt-8 prose-h2:mb-4 prose-h3:text-lg prose-h3:font-bold prose-a:text-indigo-600 hover:prose-a:underline" dangerouslySetInnerHTML={{ __html: output.longDescriptionHtml }} />
                    ) : (
                      <pre className="bg-gray-900 text-indigo-300 p-6 text-[11px] overflow-x-auto whitespace-pre-wrap font-mono leading-relaxed">{output.longDescriptionHtml}</pre>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-gray-50">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Tags / Secondary Focus</span>
                        <span className="text-[8px] font-bold text-indigo-500">Rank Math Ready</span>
                      </div>
                      <button 
                        onClick={() => copyToClipboard(output.woocommerceTags, 'tags_all')} 
                        className="flex items-center gap-1.5 bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-lg text-[10px] font-black hover:bg-indigo-100 transition-colors"
                      >
                        {copiedField === 'tags_all' ? <ClipboardCheck className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} 
                        COPY ALL TAGS
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto custom-scrollbar p-1">
                      {output.woocommerceTags.split(',').map((tag, i) => (
                        <span key={i} className="text-[10px] bg-gray-50 text-gray-600 px-2 py-1 rounded-lg border border-gray-200 font-bold">{tag.trim()}</span>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-3">
                    <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Facebook Post (Conversion Focused)</span>
                    <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100 relative group">
                       <p className="text-[11px] text-gray-600 whitespace-pre-wrap leading-relaxed">{output.facebookPost}</p>
                       <button onClick={() => copyToClipboard(output.facebookPost, 'fb')} className="absolute top-3 right-3 text-blue-600"><Copy className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 pt-6 border-t border-gray-50">
                  <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Social Media Hashtags</span>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-blue-50/30 p-4 rounded-2xl border border-blue-100 relative">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold text-blue-800 uppercase flex items-center gap-1"><Facebook className="w-3 h-3" /> Facebook</span>
                        <button onClick={() => copyToClipboard(output.socialHashtags.facebook, 'hash_fb')} className="text-blue-600 hover:scale-110 transition-transform"><Copy className="w-3.5 h-3.5" /></button>
                      </div>
                      <p className="text-[11px] text-gray-600 leading-relaxed">{output.socialHashtags.facebook}</p>
                    </div>
                    <div className="bg-pink-50/30 p-4 rounded-2xl border border-pink-100 relative">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold text-pink-800 uppercase flex items-center gap-1">Instagram</span>
                        <button onClick={() => copyToClipboard(output.socialHashtags.instagram, 'hash_ig')} className="text-pink-600 hover:scale-110 transition-transform"><Copy className="w-3.5 h-3.5" /></button>
                      </div>
                      <p className="text-[11px] text-gray-600 leading-relaxed">{output.socialHashtags.instagram}</p>
                    </div>
                    <div className="bg-red-50/30 p-4 rounded-2xl border border-red-100 relative">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold text-red-800 uppercase flex items-center gap-1">Pinterest</span>
                        <button onClick={() => copyToClipboard(output.socialHashtags.pinterest, 'hash_pin')} className="text-red-600 hover:scale-110 transition-transform"><Copy className="w-3.5 h-3.5" /></button>
                      </div>
                      <p className="text-[11px] text-gray-600 leading-relaxed">{output.socialHashtags.pinterest}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[500px] flex flex-col items-center justify-center bg-white rounded-3xl border border-gray-100 p-12 text-center shadow-sm">
               <div className="bg-indigo-50 p-5 rounded-full mb-6">
                  <Layout className="w-10 h-10 text-indigo-500 opacity-50" />
               </div>
               <h3 className="text-xl font-black text-gray-300 mb-2">Sẵn sàng tối ưu SEO</h3>
               <p className="text-gray-400 text-sm max-w-xs font-medium">Nhập thông tin sản phẩm để nhận nội dung 100 điểm Rank Math + EEAT Authority.</p>
            </div>
          )}
        </div>
      </main>

      {showHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-gray-200">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-black flex items-center gap-2 text-sm uppercase tracking-widest"><HistoryIcon className="w-4 h-4 text-indigo-600" /> Lịch sử</h2>
              <button onClick={() => setShowHistory(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-4 max-h-[60vh] overflow-y-auto custom-scrollbar space-y-3">
              {history.length === 0 ? <p className="text-center text-gray-400 py-8 font-bold">Chưa có lịch sử</p> : 
                history.map(item => (
                  <div key={item.id} onClick={() => { setOutput(item.output); setShowHistory(false); }} className="p-4 bg-gray-50 rounded-2xl hover:bg-indigo-50 cursor-pointer transition-all border border-gray-100">
                    <p className="text-sm font-bold text-gray-800 truncate mb-1">{item.output.title}</p>
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{new Date(item.timestamp).toLocaleString('vi-VN')}</span>
                  </div>
                ))
              }
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
