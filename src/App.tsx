import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  MapPin, 
  ShieldCheck, 
  Truck, 
  ArrowRight, 
  Clock, 
  Send, 
  RefreshCw, 
  Compass, 
  Users, 
  ShoppingBag, 
  HelpCircle, 
  Leaf,
  CheckCircle2,
  CalendarDays,
  Flame,
  Hammer,
  Scissors,
  Gem,
  Droplet
} from 'lucide-react';
import { MAKERS, CRAFT_CATEGORIES } from './data';
import { Maker, CraftCategory, Message } from './types';
import heroFlatlay from './assets/images/forge_find_hero_flatlay_1781373900585.jpg';

export default function App() {
  const [activeTab, setActiveTab] = useState<'journal' | 'guild' | 'collections' | 'support'>('journal');
  const [messages, setMessages] = useState<Message[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isFernTyping, setIsFernTyping] = useState(false);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [apiMode, setApiMode] = useState<'gemini' | 'fallback' | 'checking'>('checking');
  const [imageFailed, setImageFailed] = useState<Record<string, boolean>>({});

  const getCategoryIcon = (id: string) => {
    switch (id) {
      case 'ceramics':
        return <Flame className="w-8 h-8" />;
      case 'leather-goods':
      case 'leather goods':
        return <Scissors className="w-8 h-8" />;
      case 'woodwork':
        return <Hammer className="w-8 h-8" />;
      case 'jewellery':
        return <Gem className="w-8 h-8" />;
      case 'glasswork':
        return <Droplet className="w-8 h-8" />;
      case 'textiles':
        return <Scissors className="w-8 h-8" />;
      default:
        return <Sparkles className="w-8 h-8" />;
    }
  };
  
  // Ref for auto-scrolling chat panel
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Initial greeting triggers on mount
  useEffect(() => {
    // Check backend health and see if Gemini is ready
    fetch('/api/health')
      .then(res => res.json())
      .then(data => {
        setApiMode(data.geminiConfigured ? 'gemini' : 'fallback');
      })
      .catch(() => {
        setApiMode('fallback');
      });

    // Populate initial greeting
    setMessages([
      {
        id: 'initial',
        role: 'assistant',
        text: "Hello, I am Fern, gifting advisor here at Forge & Find. I would be absolutely delighted to guide you through our Bristol-based collective of small-batch British makers to locate the perfect handcrafted gift today.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  }, []);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isFernTyping]);

  // Determine current question state to show adaptive quick-reply chips
  const getUserMessageCount = () => {
    return messages.filter(m => m.role === 'user').length;
  };

  const getQuickReplies = () => {
    const userCount = getUserMessageCount();
    if (userCount === 0) {
      return [
        "A milestone anniversary",
        "A warm housewarming celebration",
        "A quiet retirement ceremony",
        "A birthday token of love"
      ];
    }
    if (userCount === 1) {
      return [
        "A dear friend who adores rugged raw nature",
        "My lifelong partner who values clean minimalist angles",
        "An elegant relative who enjoys rich luxurious textures",
        "A passionate cook who needs durable, functional beauty"
      ];
    }
    if (userCount === 2) {
      return [
        "Tactile thrown Ceramics",
        "Vegetable-tanned Leatherwork",
        "Storm-fallen Wood carving",
        "Delicate seaside Jewellery",
        "Traditional hand-blown Glasswork",
        "Hand-loomed organic Textiles"
      ];
    }
    if (userCount === 3) {
      return [
        "Entry (£15–£40)",
        "Mid (£40–£150)",
        "Premium (£150+)"
      ];
    }
    return []; // No quick suggestions when recommended or completed
  };

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setUserInput('');
    setIsFernTyping(true);

    try {
      const payloadMessages = [...messages, userMsg].map(m => ({
        role: m.role,
        text: m.text
      }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: payloadMessages })
      });

      const data = await response.json();
      
      // Artificial slight delay to represent Fern's "unhurried, thoughtful" pace
      setTimeout(() => {
        setMessages(prev => [...prev, {
          id: `fern-${Date.now()}`,
          role: 'assistant',
          text: data.text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
        setIsFernTyping(false);
      }, 750);

    } catch (err) {
      console.error(err);
      setTimeout(() => {
        setMessages(prev => [...prev, {
          id: `fern-err-${Date.now()}`,
          role: 'assistant',
          text: "I am reflecting deeply on your thoughts. The artisan wind is gentle today—please let me share that our collections are always open to explore.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
        setIsFernTyping(false);
      }, 750);
    }
  };

  const resetJourney = () => {
    setMessages([
      {
        id: `initial-${Date.now()}`,
        role: 'assistant',
        text: "Hello, I am Fern, gifting advisor here at Forge & Find. I would be absolutely delighted to guide you through our Bristol-based collective of small-batch British makers to locate the perfect handcrafted gift today.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
    setUserInput('');
  };

  // Helper to trigger predefined support routes
  const handleSupportInquiry = (topic: string) => {
    handleSendMessage(`I'd like to ask about ${topic}.`);
    setActiveTab('journal');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F2EBE1] selection:bg-[#BF6146]/20 selection:text-[#1B3022]">
      
      {/* Editorial Announcement Banner */}
      <div className="bg-[#1B3022] text-[#FAF7F2] text-xs uppercase tracking-[0.25em] font-medium py-3 px-4 text-center border-b border-[#1B3022]/20 flex flex-col sm:flex-row justify-center items-center gap-2">
        <span>Handcrafted in Britain • 200+ Vetted Makers Since 2021</span>
        <span className="hidden sm:inline opacity-40">|</span>
        <span className="text-[#BF6146]">Free delivery on orders over £50 • Dispatch in 3-5 Working Days</span>
      </div>

      {/* Luxury Serif Title & Master Header */}
      <header className="py-10 px-6 max-w-7xl mx-auto w-full text-center border-b border-[#D1C7B7]">
        <div className="inline-flex items-center gap-3 justify-center mb-4">
          <Leaf className="text-[#BF6146] w-5 h-5 animate-pulse" />
          <span className="font-serif italic text-lg text-[#1B3022]">Established 2021 | Bristol Gateway</span>
          <Leaf className="text-[#BF6146] w-5 h-5 rotate-180 animate-pulse" />
        </div>
        
        <h1 className="font-serif text-5xl md:text-7xl text-[#1B3022] tracking-tight uppercase mb-3 font-semibold">
          Forge & Find
        </h1>
        
        <p className="font-serif italic text-xl md:text-2xl text-[#1B3022]/75 max-w-2xl mx-auto mb-8 font-light">
          Bristol’s premier artisan collective of unhurried handcrafts and small-batch maker treasures
        </p>

        {/* Dynamic AI Mode Badge */}
        <div className="mb-8 inline-flex items-center gap-2 px-3 py-1 bg-[#1B3022]/5 border border-[#D1C7B7] rounded-full text-xs text-[#1B3022]/70">
          <span className={`w-2 h-2 rounded-full ${apiMode === 'gemini' ? 'bg-emerald-600' : 'bg-amber-600 animate-pulse'}`}></span>
          <span>Fern’s Gifting Core: <strong>{apiMode === 'gemini' ? 'Lyrical AI (Gemini 3.5)' : 'Artisan Rule-Based Fallback'}</strong></span>
        </div>

        {/* Luxury Journal Tab Navigation */}
        <nav className="flex flex-wrap justify-center gap-2 md:gap-4 max-w-xl mx-auto">
          <button
            id="tab-journal"
            onClick={() => setActiveTab('journal')}
            className={`font-serif text-base uppercase tracking-wider px-5 py-2.5 rounded-none border transition-all duration-300 ${
              activeTab === 'journal' 
                ? 'bg-[#1B3022] text-[#FAF7F2] border-[#1B3022] shadow-sm' 
                : 'bg-transparent text-[#1B3022]/70 hover:text-[#1B3022] hover:bg-[#1B3022]/5 border-transparent'
            }`}
          >
            I. The Gifting Journal
          </button>
          
          <button
            id="tab-guild"
            onClick={() => setActiveTab('guild')}
            className={`font-serif text-base uppercase tracking-wider px-5 py-2.5 rounded-none border transition-all duration-300 ${
              activeTab === 'guild' 
                ? 'bg-[#1B3022] text-[#FAF7F2] border-[#1B3022] shadow-sm' 
                : 'bg-transparent text-[#1B3022]/70 hover:text-[#1B3022] hover:bg-[#1B3022]/5 border-transparent'
            }`}
          >
            II. Vetted Maker Guild
          </button>

          <button
            id="tab-collections"
            onClick={() => setActiveTab('collections')}
            className={`font-serif text-base uppercase tracking-wider px-5 py-2.5 rounded-none border transition-all duration-300 ${
              activeTab === 'collections' 
                ? 'bg-[#1B3022] text-[#FAF7F2] border-[#1B3022] shadow-sm' 
                : 'bg-transparent text-[#1B3022]/70 hover:text-[#1B3022] hover:bg-[#1B3022]/5 border-transparent'
            }`}
          >
            III. Artisan Collections
          </button>

          <button
            id="tab-support"
            onClick={() => setActiveTab('support')}
            className={`font-serif text-base uppercase tracking-wider px-5 py-2.5 rounded-none border transition-all duration-300 ${
              activeTab === 'support' 
                ? 'bg-[#1B3022] text-[#FAF7F2] border-[#1B3022] shadow-sm' 
                : 'bg-transparent text-[#1B3022]/70 hover:text-[#1B3022] hover:bg-[#1B3022]/5 border-transparent'
            }`}
          >
            IV. Maker Care
          </button>
        </nav>
      </header>

      {/* Atmospheric Full-Width Flatlay Description Banner (Hero) */}
      <section className="relative w-full max-w-7xl mx-auto px-6 mt-4">
        <div className="relative h-64 md:h-80 w-full overflow-hidden border border-[#D1C7B7]">
          
          {/* Styled Background Image */}
          <img 
            src={heroFlatlay} 
            alt="Forge and Find artisan flatlay showcasing wooden chisels, sea glass, textiles and raw clay slabs" 
            className="w-full h-full object-cover brightness-[0.85] contrast-[1.05]"
            referrerPolicy="no-referrer"
            onError={(e) => {
              // Hide image container on failure and show fallback banner block
              e.currentTarget.style.display = 'none';
            }}
          />

          {/* Full-width text flatlay description fallback panel / overlay */}
          <div className="absolute inset-0 bg-[#1B3022]/75 flex flex-col justify-center items-center text-center p-6 md:p-12 text-[#FAF7F2] backdrop-blur-[1px]">
            <span className="font-serif uppercase tracking-[0.2em] text-xs text-[#BF6146] mb-2 font-medium">In Our Element • Bristol Studio Flatlay</span>
            <p className="font-serif text-xl md:text-3xl max-w-4xl italic font-light leading-relaxed">
              "A serene artisan flatlay: hand-thrown river silt clay, raw burnised tan leather offcuts, chiselled English oak panels, sea glass fragments gleaming with Atlantic salt, and hand-loomed flax thread basking under the soft morning light of a Bristol workshop."
            </p>
            <div className="mt-4 flex gap-4 text-xs font-mono opacity-85 uppercase tracking-widest text-[#FAF7F2]/80">
              <span>Clay • Oak • Leather • Sea Glass • Flax</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Pane */}
      <main className="flex-grow max-w-7xl mx-auto w-full px-6 py-10">
        
        {/* TAB I: THE GIFTING JOURNAL (CHAT WITH FERN) */}
        {activeTab === 'journal' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left sidebar card for Fern’s ethos */}
            <div className="lg:col-span-4 bg-[#FAF7F2] p-6 border border-[#D1C7B7] shadow-editorial flex flex-col gap-5">
              <div className="flex items-center gap-3 border-b border-[#D1C7B7] pb-4">
                <div className="w-12 h-12 rounded-full border border-[#1B3022]/20 flex items-center justify-center bg-white text-[#1B3022] shadow-sm">
                  <span className="font-serif text-xl italic font-bold text-[#1B3022]">F</span>
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-[#1B3022]">Fern’s Gifting Ethos</h3>
                  <p className="text-xs text-[#1B3022]/60 font-mono">ESTABLISHED ADVISOR</p>
                </div>
              </div>

              <blockquote className="font-serif italic text-base text-[#1B3022]/80 leading-relaxed bg-white p-4 border-l-2 border-[#BF6146] shadow-sm">
                "Every craft item contains the breath of the blower, the strike of the mallet, or the fire of the kiln. My role is simply to match that spirit with your recipient's heart."
              </blockquote>

              <div className="text-xs text-[#1B3022]/85 flex flex-col gap-2">
                <p className="font-semibold underline uppercase tracking-wider text-[#6B5E4C]">Unplanned Queries?</p>
                <p className="text-[#4A443B]">If you require shipment tracking, order cancellations, customized maker commissions, or are an artisan applying to join, use our support redirect options under Maker Care.</p>
              </div>

              {/* Dynamic Interaction Status panel */}
              <div className="mt-2 border-t border-[#D1C7B7] pt-4">
                <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#6B5E4C] mb-3">Discovery Status</p>
                <div className="flex flex-col gap-2.5 text-xs">
                  <div className={`flex items-center gap-2 transition-opacity duration-300 ${getUserMessageCount() === 0 ? 'text-[#1B3022] font-semibold opacity-100' : 'text-[#6B5E4C]/60 opacity-70'}`}>
                    <div className={`w-2 h-2 rounded-full ${getUserMessageCount() >= 1 ? 'bg-emerald-600' : (getUserMessageCount() === 0 ? 'bg-[#BF6146] animate-pulse' : 'bg-[#D1C7B7]')}`}></div>
                    <span>Occasion {getUserMessageCount() >= 1 && '✓'}</span>
                  </div>
                  <div className={`flex items-center gap-2 transition-opacity duration-300 ${getUserMessageCount() === 1 ? 'text-[#1B3022] font-semibold opacity-100' : 'text-[#6B5E4C]/60 opacity-70'}`}>
                    <div className={`w-2 h-2 rounded-full ${getUserMessageCount() >= 2 ? 'bg-emerald-600' : (getUserMessageCount() === 1 ? 'bg-[#BF6146] animate-pulse' : 'bg-[#D1C7B7]')}`}></div>
                    <span>Recipient {getUserMessageCount() >= 2 && '✓'}</span>
                  </div>
                  <div className={`flex items-center gap-2 transition-opacity duration-300 ${getUserMessageCount() === 2 ? 'text-[#1B3022] font-semibold opacity-100' : 'text-[#6B5E4C]/60 opacity-70'}`}>
                    <div className={`w-2 h-2 rounded-full ${getUserMessageCount() >= 3 ? 'bg-emerald-600' : (getUserMessageCount() === 2 ? 'bg-[#BF6146] animate-pulse' : 'bg-[#D1C7B7]')}`}></div>
                    <span>Craft Type {getUserMessageCount() >= 3 && '✓'}</span>
                  </div>
                  <div className={`flex items-center gap-2 transition-opacity duration-300 ${getUserMessageCount() === 3 ? 'text-[#1B3022] font-semibold opacity-100' : 'text-[#6B5E4C]/60 opacity-70'}`}>
                    <div className={`w-2 h-2 rounded-full ${getUserMessageCount() >= 4 ? 'bg-emerald-600' : (getUserMessageCount() === 3 ? 'bg-[#BF6146] animate-pulse' : 'bg-[#D1C7B7]')}`}></div>
                    <span>Budget {getUserMessageCount() >= 4 && '✓'}</span>
                  </div>
                  <div className={`flex items-center gap-2 transition-opacity duration-300 ${getUserMessageCount() >= 4 ? 'text-[#1B3022] font-semibold opacity-100' : 'text-[#6B5E4C]/45 opacity-45'}`}>
                    <div className={`w-2 h-2 rounded-full ${getUserMessageCount() >= 4 ? 'bg-emerald-600' : 'bg-[#D1C7B7]'}`}></div>
                    <span>Recommendations {getUserMessageCount() >= 4 && '✓'}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 border-t border-[#D1C7B7] pt-4">
                <button 
                  onClick={resetJourney}
                  className="w-full py-3 px-4 border border-[#1B3022] text-[#1B3022] hover:bg-[#1B3022] hover:text-[#FAF7F2] font-serif transition-colors duration-200 uppercase tracking-widest text-xs flex justify-center items-center gap-2"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Start Journey Afresh
                </button>
              </div>
            </div>

            {/* Chat Box Element */}
            <div className="lg:col-span-8 flex flex-col border border-[#D1C7B7] bg-white shadow-editorial h-[600px] overflow-hidden">
              {/* Header inside Advisor interface */}
              <div className="bg-[#1B3022] text-[#FAF7F2] px-6 py-4 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#BF6146]" />
                  <span className="font-serif uppercase tracking-wider text-sm">Gifting Enquiry with Fern</span>
                </div>
                <div className="text-xs bg-white/10 py-1 px-3 border border-white/20 text-[#FAF7F2]/90">
                  Bristol Guild • 200+ Vetted Makers
                </div>
              </div>

              {/* Chat history list */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#FAF7F2] border-b border-[#D1C7B7]">
                {messages.map((msg) => (
                  <div 
                    key={msg.id} 
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[85%] p-5 shadow-sm ${
                      msg.role === 'user' 
                        ? 'bg-[#BF6146] text-[#FAF7F2] rounded-none font-sans font-light' 
                        : 'bg-white border border-[#D1C7B7] text-[#1B3022] rounded-none font-serif text-lg leading-relaxed'
                    }`}>
                      <div className="flex justify-between items-center gap-4 mb-2 text-xs font-mono opacity-50 uppercase tracking-wider border-b border-black/5 pb-1">
                        <span>{msg.role === 'user' ? 'Gifting Seeker' : 'Fern, Gifting Advisor'}</span>
                        <span>{msg.timestamp}</span>
                      </div>
                      <p className="whitespace-pre-line">{msg.text}</p>
                    </div>
                  </div>
                ))}

                {isFernTyping && (
                  <div className="flex justify-start">
                    <div className="max-w-[80%] p-4 bg-[#FAF7F2]/60 border border-[#D1C7B7] text-[#1B3022] font-serif italic text-base animate-pulse">
                      Fern is thoughtfully reflecting on materials, budget layers, and UK makers...
                    </div>
                  </div>
                )}
                
                <div ref={chatEndRef} />
              </div>

              {/* Suggestions Panel / Discovery helpers */}
              {getQuickReplies().length > 0 && (
                <div className="px-6 py-3 bg-[#FAF7F2]/80 border-b border-[#D1C7B7] flex flex-wrap gap-2 items-center">
                  <span className="text-xs font-mono text-[#1B3022]/65 uppercase mr-1">Suggested replies:</span>
                  {getQuickReplies().map((replyText, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendMessage(replyText)}
                      className="text-xs font-sans bg-white hover:bg-[#1B3022] hover:text-[#FAF7F2] border border-[#D1C7B7] text-[#1B3022]/90 py-1.5 px-3 transition-colors duration-150 rounded-none cursor-pointer"
                    >
                      {replyText}
                    </button>
                  ))}
                </div>
              )}

              {/* Message Entry Input */}
              <div className="p-4 bg-white flex items-center gap-3">
                <input
                  type="text"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'enter' || e.key === 'Enter') handleSendMessage(userInput);
                  }}
                  placeholder="Share details of your gifting vision in an unhurried prose..."
                  className="flex-grow p-3 border border-[#D1C7B7] outline-none text-[#1B3022] focus:border-[#1B3022] font-sans text-sm bg-[#FAF7F2]/50"
                />
                
                <button
                  onClick={() => handleSendMessage(userInput)}
                  className="bg-[#1B3022] hover:bg-[#BF6146] text-[#FAF7F2] p-3 transition-colors duration-150 rounded-none flex items-center justify-center cursor-pointer"
                  aria-label="Send query"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>

            </div>

          </div>
        )}

        {/* TAB II: VETTED MAKER GUILD (MAKER DIRECTORY) */}
        {activeTab === 'guild' && (
          <div>
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="font-serif text-3xl md:text-4xl text-[#1B3022] mb-3">Our Vetted Maker Guild</h2>
              <p className="font-serif italic text-base text-[#1B3022]/75">
                Every piece is organic, small-batch, or one-of-a-kind, honoring ethical sourcing standards and geographic heritage.
              </p>

              {/* Directory Filter bar */}
              <div className="mt-8 flex flex-wrap justify-center gap-2">
                <button 
                  onClick={() => setSelectedCategoryFilter('all')}
                  className={`text-xs uppercase tracking-widest font-mono py-1.5 px-4 border ${selectedCategoryFilter === 'all' ? 'bg-[#1B3022] text-white border-[#1B3022]' : 'border-[#D1C7B7] hover:bg-[#1B3022]/5 text-[#1B3022]/80'}`}
                >
                  All Makers
                </button>
                {CRAFT_CATEGORIES.map(cat => (
                  <button 
                    key={cat.id}
                    onClick={() => setSelectedCategoryFilter(cat.id)}
                    className={`text-xs uppercase tracking-widest font-mono py-1.5 px-4 border ${selectedCategoryFilter === cat.id ? 'bg-[#1B3022] text-white border-[#1B3022]' : 'border-[#D1C7B7] hover:bg-[#1B3022]/5 text-[#1B3022]/80'}`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* List of custom Makers */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {MAKERS.filter(m => selectedCategoryFilter === 'all' || m.category === selectedCategoryFilter).map(maker => (
                <div key={maker.id} className="bg-white border border-[#D1C7B7] flex flex-col justify-between overflow-hidden shadow-sm hover:shadow-editorial transition-all duration-300">
                  
                  {/* Curated Visual Asset with fallback */}
                  <div className="relative h-52 bg-[#FAF7F2] w-full overflow-hidden border-b border-[#D1C7B7]">
                    {maker.imageAvailable ? (
                      // Displaying a high-quality known asset image
                      <img 
                        src={`https://picsum.photos/seed/${maker.id}/600/400`} 
                        alt={`${maker.name} fine handcrafted ${maker.category || 'artisan artwork'}`}
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      // Custom styled parchment fallback card - bearing the maker's name and craft category in serif typography
                      <div className="absolute inset-0 bg-[#FAF7F2] flex flex-col justify-center items-center p-6 text-center border border-[#D1C7B7] rounded-sm shadow-inner radial-gradient">
                        <div className="absolute inset-4 border border-[#1B3022]/10 flex flex-col justify-center items-center p-3">
                          <span className="font-serif italic text-xs uppercase tracking-widest text-[#BF6146] mb-1">British Maker Fallback Guild</span>
                          <h4 className="font-serif uppercase text-2xl tracking-wider text-[#1B3022] font-semibold my-1">{maker.name}</h4>
                          <span className="font-serif italic text-[#1B3022]/75 text-sm uppercase tracking-[0.1em] border-t border-[#1B3022]/20 pt-1.5 mt-2">{maker.category} Category</span>
                        </div>
                      </div>
                    )}

                    {/* Location Badge */}
                    <div className="absolute bottom-3 left-3 bg-[#FAF7F2] text-[#1B3022] text-xs font-mono py-1 px-3 border border-[#D1C7B7] flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#BF6146]" />
                      <span>{maker.location}</span>
                    </div>
                  </div>

                  {/* Maker Credentials Segment */}
                  <div className="p-6 flex-grow flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="font-serif text-2xl font-bold text-[#1B3022] uppercase tracking-tight">{maker.name}</h3>
                        
                        {maker.isVerified && (
                          <span className="text-xs text-[#1B3022] flex items-center gap-1 font-mono uppercase bg-[#1B3022]/10 px-2 py-1 border border-[#1B3022]/15">
                            <ShieldCheck className="w-3 h-3 text-[#1B3022]" /> Vetted
                          </span>
                        )}
                      </div>

                      {/* Bio in beautiful large italic typography */}
                      <p className="font-serif italic text-[#1B3022]/90 text-sm md:text-base leading-relaxed bg-white p-3 border-l border-[#BF6146]/40 mb-4 shadow-sm">
                        "{maker.bio}"
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#D1C7B7] mt-2">
                      <span className="text-xs uppercase tracking-widest text-[#BF6146] font-mono font-medium block mb-1">Featured Journal Choice</span>
                      <div className="flex justify-between items-baseline mb-1">
                        <p className="font-serif font-bold text-base text-[#1B3022]">{maker.featuredProduct.name}</p>
                        <p className="text-[#1B3022] font-mono font-semibold ml-2">£{maker.featuredProduct.price}</p>
                      </div>
                      <p className="text-xs text-[#1B3022]/70 mb-3">{maker.featuredProduct.description}</p>
                      
                      <div className="flex justify-between items-center text-[11px] uppercase tracking-wide font-mono text-[#1B3022]/65">
                        <span>Tier: {maker.featuredProduct.priceTier}</span>
                        <span>{maker.featuredProduct.price >= 50 ? '✓ Free Delivery' : '+ £3.95 Post'}</span>
                      </div>
                    </div>

                  </div>

                </div>
              ))}
            </div>

          </div>
        )}

        {/* TAB III: ARTISAN COLLECTIONS (CATEGORY SHOWCASE) */}
        {activeTab === 'collections' && (
          <div>
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="font-serif text-3xl md:text-4xl text-[#1B3022] mb-3">Artisan Craft Collections</h2>
              <p className="font-serif italic text-base text-[#1B3022]/75">
                Each category represents strict adherence to regional handcrafting methods. Dive into carefully priced tiers.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {CRAFT_CATEGORIES.map(category => {
                const hasImage = category.imageAvailable && category.imageUrl && !imageFailed[category.id];
                return (
                  <div key={category.id} className="bg-white border border-[#D1C7B7] shadow-sm flex flex-col justify-between hover:border-[#BF6146]/45 transition-all duration-300 hover:shadow-editorial overflow-hidden group">
                    
                    {/* Full-width visual element */}
                    {hasImage ? (
                      <div className="relative h-48 w-full overflow-hidden border-b border-[#D1C7B7]">
                        <img 
                          src={category.imageUrl} 
                          alt={`${category.name} craft category`}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                          onError={() => {
                            setImageFailed(prev => ({ ...prev, [category.id]: true }));
                          }}
                        />
                        {/* Subtle dark overlay */}
                        <div className="absolute inset-0 bg-black/35 group-hover:bg-black/40 transition-colors duration-300"></div>
                        {/* Category name in white serif typography overlaid on top */}
                        <div className="absolute inset-0 flex items-center justify-center p-4 text-center">
                          <h3 className="font-serif text-3xl font-bold text-[#FAF7F2] uppercase tracking-[0.05em] drop-shadow-md">
                            {category.name}
                          </h3>
                        </div>
                      </div>
                    ) : (
                      <div className="relative h-48 w-full overflow-hidden border-b border-[#D1C7B7] bg-[#FAF7F2] parchment-texture-bg flex flex-col items-center justify-center p-6 select-none">
                        {/* Large, decorative craft icon relevant to the category in terracotta on parchment */}
                        <div className="flex flex-col items-center justify-center gap-3">
                          <div className="w-14 h-14 rounded-full border border-[#D1C7B7] flex items-center justify-center bg-white text-[#BF6146] shadow-sm transition-transform duration-300 group-hover:scale-110">
                            {getCategoryIcon(category.id)}
                          </div>
                          
                          <div className="text-[10px] uppercase font-mono tracking-[0.25em] text-[#1B3022]/40 font-bold">
                            Ethical Craft Guild
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Content details block */}
                    <div className="p-6 flex-grow flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex justify-between items-center mb-4">
                          <span className="text-xs font-mono text-[#BF6146]/80 uppercase tracking-widest bg-[#BF6146]/5 py-1 px-2 mb-1">British Guild</span>
                          <span className="text-xs font-mono text-gray-500 uppercase">{category.makersCount} Vetted Makers</span>
                        </div>

                        {/* Display Category Name in body ONLY if visual card has no image (since it's not already overlaid in white on the image) */}
                        {!hasImage && (
                          <h3 className="font-serif text-2xl font-bold text-[#1B3022] uppercase tracking-tight mb-2">
                            {category.name}
                          </h3>
                        )}

                        <p className="font-sans text-sm text-[#1B3022]/80 leading-relaxed mb-4">
                          {category.description}
                        </p>
                        
                        {/* Clear pricing labels */}
                        <div className="bg-[#FAF7F2] p-3 border border-[#D1C7B7] rounded-none mb-6">
                          <span className="text-xs uppercase tracking-widest text-[#1B3022]/60 font-mono block mb-1">Strict Pricing Tiers</span>
                          <p className="font-mono text-xs font-semibold text-[#1B3022]">
                            {category.priceRange}
                          </p>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-[#D1C7B7] flex justify-between items-center">
                        <div>
                          <span className="text-[10px] uppercase font-mono text-gray-400 block">Featured Maker</span>
                          <span className="font-serif text-sm font-bold text-[#1B3022]">{category.featuredMakerName}</span>
                        </div>

                        <button 
                          onClick={() => {
                            setSelectedCategoryFilter(category.id);
                            setActiveTab('guild');
                          }}
                          className="text-xs tracking-widest uppercase font-mono font-bold text-[#BF6146] hover:text-[#1B3022] flex items-center gap-1 pt-2 transition-colors duration-150 cursor-pointer"
                        >
                          Browse Guild <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>

            {/* Delivery Philosophy Card */}
            <div className="mt-12 bg-[#1B3022] text-[#FAF7F2] p-8 border border-[#1B3022] flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="hidden sm:flex w-12 h-12 bg-white/10 rounded-full justify-center items-center text-[#BF6146]">
                  <Truck className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-serif text-xl font-bold uppercase tracking-wide">Our Unhurried Delivery Guarantee</h4>
                  <p className="font-sans text-sm text-[#FAF7F2]/85 max-w-2xl mt-1">
                    Every packaging box is hand-wrapped in recycled organic parchment wrappers. Rest assured, orders over £50 are delivered absolutely free, arriving safely on your doorstep within 3–5 working days.
                  </p>
                </div>
              </div>
              <div className="font-mono text-xl text-[#BF6146] uppercase tracking-widest font-semibold border border-[#BF6146]/30 px-4 py-2">
                FREE over £50
              </div>
            </div>

          </div>
        )}

        {/* TAB IV: MAKER CARE & SUPPORT (REDIREDIRECTS & RESOURCES) */}
        {activeTab === 'support' && (
          <div className="max-w-4xl mx-auto">
            
            <div className="text-center mb-10">
              <h2 className="font-serif text-3xl md:text-4xl text-[#1B3022] mb-3">Maker Care & Assistance</h2>
              <p className="font-serif italic text-base text-[#1B3022]/75">
                We handle every administrative query with close personal care. If your enquiry sits outside Gifting, allow us to guide you.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              
              <div className="bg-[#FAF7F2] border border-[#D1C7B7] p-6 hover:shadow-editorial transition-all duration-200 flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 bg-white border border-[#D1C7B7] rounded-full flex justify-center items-center text-[#BF6146] mb-4">
                    <Clock className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif text-2xl text-[#1B3022] uppercase font-bold mb-2">Delivery Tracking</h3>
                  <p className="text-sm font-sans text-[#1B3022]/80 leading-relaxed mb-4">
                    Track the progress of your masterfully packaged shipping or verify current courier schedules.
                  </p>
                </div>
                <button
                  onClick={() => handleSupportInquiry('delivery tracking status')}
                  className="w-full py-2.5 bg-transparent hover:bg-[#1B3022] border border-[#1B3022] text-[#1B3022] hover:text-[#FAF7F2] font-mono text-xs uppercase tracking-widest transition-colors duration-150 cursor-pointer"
                >
                  Consult Support Core
                </button>
              </div>

              <div className="bg-[#FAF7F2] border border-[#D1C7B7] p-6 hover:shadow-editorial transition-all duration-200 flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 bg-white border border-[#D1C7B7] rounded-full flex justify-center items-center text-[#BF6146] mb-4">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif text-2xl text-[#1B3022] uppercase font-bold mb-2 font-semibold">Returns & Exchanges</h3>
                  <p className="text-sm font-sans text-[#1B3022]/80 leading-relaxed mb-4">
                    Understand our ethical satisfaction pledge. If your item isn't perfectly suited, returns are accepted within 14 days.
                  </p>
                </div>
                <button
                  onClick={() => handleSupportInquiry('returning my order')}
                  className="w-full py-2.5 bg-transparent hover:bg-[#1B3022] border border-[#1B3022] text-[#1B3022] hover:text-[#FAF7F2] font-mono text-xs uppercase tracking-widest transition-colors duration-150 cursor-pointer"
                >
                  Settle Return Process
                </button>
              </div>

              <div className="bg-[#FAF7F2] border border-[#D1C7B7] p-6 hover:shadow-editorial transition-all duration-200 flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 bg-white border border-[#D1C7B7] rounded-full flex justify-center items-center text-[#BF6146] mb-4">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif text-2xl text-[#1B3022] uppercase font-bold mb-2">Bespoke Commissions</h3>
                  <p className="text-sm font-sans text-[#1B3022]/80 leading-relaxed mb-4">
                    Connect directly with individual artisans to design bespoke sizes, patterns, or specific engravings for items.
                  </p>
                </div>
                <button
                  onClick={() => handleSupportInquiry('a custom commission request')}
                  className="w-full py-2.5 bg-transparent hover:bg-[#1B3022] border border-[#1B3022] text-[#1B3022] hover:text-[#FAF7F2] font-mono text-xs uppercase tracking-widest transition-colors duration-150 cursor-pointer"
                >
                  Arrange Artist Commission
                </button>
              </div>

              <div className="bg-[#FAF7F2] border border-[#D1C7B7] p-6 hover:shadow-editorial transition-all duration-200 flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 bg-white border border-[#D1C7B7] rounded-full flex justify-center items-center text-[#BF6146] mb-4">
                    <Users className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif text-2xl text-[#1B3022] uppercase font-bold mb-2">Maker Applications</h3>
                  <p className="text-sm font-sans text-[#1B3022]/80 leading-relaxed mb-4">
                    Are you a British-based designer or classic handcrafter looking to join our ethical guild of 200+ vetted artisans?
                  </p>
                </div>
                <button
                  onClick={() => handleSupportInquiry('maker applications')}
                  className="w-full py-2.5 bg-transparent hover:bg-[#1B3022] border border-[#1B3022] text-[#1B3022] hover:text-[#FAF7F2] font-mono text-xs uppercase tracking-widest transition-colors duration-150 cursor-pointer"
                >
                  Enquire to Join Guild
                </button>
              </div>

            </div>

            {/* Strict Redirection Pledge Indicator */}
            <div className="bg-[#FAF7F2] p-6 border-2 border-dashed border-[#D1C7B7] text-center max-w-xl mx-auto rounded-none">
              <ShieldCheck className="w-8 h-8 text-[#1B3022] mx-auto mb-3" />
              <h4 className="font-serif text-lg font-bold text-[#1B3022] uppercase mb-1">Our Official Redirection Policy</h4>
              <p className="text-xs font-sans text-[#1B3022]/75 leading-relaxed">
                Forge & Find prioritizes direct personal care. For security and quality assurance, all tracking, cancellations, applications, or custom orders pass securely to the Forge & Find support administrators via the Core Support Hub. No unofficial lines are authorized.
              </p>
            </div>

          </div>
        )}

      </main>

      {/* Exquisite Footer */}
      <footer className="bg-[#1B3022] text-[#FAF7F2]/90 border-t border-[#1B3022]/35 mt-16 px-6 py-12">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="flex flex-col gap-3">
            <h3 className="font-serif text-2xl tracking-wider uppercase font-semibold text-white">Forge & Find</h3>
            <p className="text-xs font-sans leading-relaxed text-[#FAF7F2]/70 max-w-xs">
              Connecting premium British makers with collectors of beautiful, slow-batch handcrafted treasures. Based in beautiful Bristol, UK.
            </p>
            <p className="text-xs font-mono text-[#BF6146] mt-2">© 2021-2026 Forge & Find Collective Ltd</p>
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="font-serif text-sm tracking-wider uppercase text-[#BF6146] font-medium">Vetted Categories</h4>
            <div className="grid grid-cols-2 gap-1 text-xs font-mono text-[#FAF7F2]/80">
              <span>• Ceramics</span>
              <span>• Leather Goods</span>
              <span>• Woodwork</span>
              <span>• Jewellery</span>
              <span>• Glasswork</span>
              <span>• Textiles</span>
            </div>
          </div>

          <div className="flex flex-col gap-3 text-xs">
            <h4 className="font-serif text-sm tracking-wider uppercase text-[#BF6146] font-medium">Ethically Compliant Trust</h4>
            <p className="leading-relaxed text-[#FAF7F2]/70">
              Each maker in our list undergoes quarterly on-site vetting in the UK. Materials must respect soil conservation guidelines or recycle pre-consumer waste blocks.
            </p>
            <div className="flex gap-2 items-center mt-2 bg-white/5 p-2 border border-white/10 max-w-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span className="font-mono text-[10px]">VERIFIED BRITISH GUILD MEMBER</span>
            </div>
          </div>

        </div>
      </footer>

    </div>
  );
}
