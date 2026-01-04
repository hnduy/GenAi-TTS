
import React, { useState } from 'react';
import { VoiceName, HistoryItem } from './types';
import { generateTTS } from './services/gemini';
import { decodeBase64, pcmToWavBlob } from './utils/audio';
import CodeDisplay from './components/CodeDisplay';

const VOICES = [
  { id: VoiceName.Kore, label: 'Kore (Mạnh mẽ, Trầm)', icon: 'fa-mars' },
  { id: VoiceName.Puck, label: 'Puck (Nhẹ nhàng, Trẻ)', icon: 'fa-venus' },
  { id: VoiceName.Charon, label: 'Charon (Ấm áp, Trung niên)', icon: 'fa-user' },
  { id: VoiceName.Fenrir, label: 'Fenrir (Sâu lắng, Uy lực)', icon: 'fa-ghost' },
  { id: VoiceName.Zephyr, label: 'Zephyr (Tươi vui, Sáng)', icon: 'fa-wind' },
];

const App: React.FC = () => {
  const [text, setText] = useState('Xin chào, bạn có thể biến dự án này thành website của riêng mình. Tôi sẽ hướng dẫn bạn cách triển khai lên Vercel hoặc Netlify để sử dụng mọi lúc mọi nơi.');
  const [selectedVoice, setSelectedVoice] = useState<VoiceName>(VoiceName.Kore);
  const [isLoading, setIsLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [activeTab, setActiveTab] = useState<'preview' | 'colab' | 'streamlit' | 'build'>('preview');

  const handleGenerate = async () => {
    if (!text.trim()) {
      setError('Vui lòng nhập văn bản cần chuyển đổi.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const base64Pcm = await generateTTS(text, selectedVoice);
      const pcmBytes = decodeBase64(base64Pcm);
      const wavBlob = await pcmToWavBlob(pcmBytes);
      const url = URL.createObjectURL(wavBlob);
      
      setAudioUrl(url);
      
      const newHistoryItem: HistoryItem = {
        id: Math.random().toString(36).substr(2, 9),
        text,
        voice: selectedVoice,
        timestamp: Date.now(),
        audioUrl: url
      };
      
      setHistory(prev => [newHistoryItem, ...prev].slice(0, 5));
    } catch (err: any) {
      setError(err.message || 'Đã xảy ra lỗi khi tạo giọng nói. Hãy kiểm tra API Key.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (audioUrl) {
      const link = document.createElement('a');
      link.href = audioUrl;
      link.download = `VietTTS_${Date.now()}.wav`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
      <header className="mb-10 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-2xl shadow-lg mb-4">
          <i className="fa-solid fa-rocket text-3xl text-white"></i>
        </div>
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-2">
          VietTTS: Làm chủ dự án
        </h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
          Tự xây dựng Website, ứng dụng Desktop và Mobile từ mã nguồn này.
        </p>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Văn bản Tiếng Việt
            </label>
            <textarea
              className="w-full h-48 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none text-slate-800"
              placeholder="Nhập nội dung của bạn tại đây..."
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <label className="block text-sm font-semibold text-slate-700 mb-4">
              Chọn Giọng Đọc
            </label>
            <div className="space-y-2">
              {VOICES.map((voice) => (
                <button
                  key={voice.id}
                  onClick={() => setSelectedVoice(voice.id)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${
                    selectedVoice === voice.id
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-sm'
                      : 'border-slate-100 hover:border-slate-300 text-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${selectedVoice === voice.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                      <i className={`fa-solid ${voice.icon}`}></i>
                    </div>
                    <span className="font-medium">{voice.label}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={isLoading || !text.trim()}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-bold rounded-2xl shadow-xl shadow-indigo-200 transition-all flex items-center justify-center gap-2"
          >
            {isLoading ? <i className="fa-solid fa-circle-notch fa-spin"></i> : <i className="fa-solid fa-play"></i>}
            {isLoading ? 'Đang tạo...' : 'Tạo Giọng Nói'}
          </button>
          
          {error && (
            <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm flex items-start gap-3">
              <i className="fa-solid fa-triangle-exclamation"></i>
              <span>{error}</span>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="flex p-1 bg-slate-200 rounded-xl w-fit flex-wrap gap-1">
            <button onClick={() => setActiveTab('preview')} className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === 'preview' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>Preview</button>
            <button onClick={() => setActiveTab('colab')} className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === 'colab' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>Colab</button>
            <button onClick={() => setActiveTab('streamlit')} className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === 'streamlit' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>Streamlit</button>
            <button onClick={() => setActiveTab('build')} className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === 'build' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>
              <i className="fa-solid fa-earth-asia mr-1"></i> Xây dựng Website & Mobile
            </button>
          </div>

          {activeTab === 'preview' ? (
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200 min-h-[300px] flex flex-col items-center justify-center">
              {audioUrl ? (
                <div className="w-full text-center space-y-6">
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-600">
                    <i className="fa-solid fa-check text-4xl"></i>
                  </div>
                  <audio src={audioUrl} controls className="w-full" />
                  <button onClick={handleDownload} className="px-8 py-3 bg-slate-900 text-white rounded-xl font-bold">Tải file .WAV</button>
                </div>
              ) : (
                <div className="text-slate-300 text-center">
                  <i className="fa-solid fa-headphones text-6xl mb-4"></i>
                  <p>Kết quả sẽ hiển thị ở đây</p>
                </div>
              )}
            </div>
          ) : activeTab === 'build' ? (
            <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
              {/* Web Hosting Guide */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <i className="fa-solid fa-cloud-arrow-up text-blue-500"></i>
                  1. Triển khai Website riêng
                </h3>
                <div className="space-y-4">
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <p className="font-bold text-slate-700 mb-2">Cách 1: Vercel / Netlify (Nhanh nhất)</p>
                    <ol className="text-sm text-slate-600 list-decimal list-inside space-y-1">
                      <li>Tải mã nguồn này về máy tính.</li>
                      <li>Đưa lên GitHub cá nhân.</li>
                      <li>Kết nối GitHub với <b>Vercel.com</b>.</li>
                      <li>Vào phần <b>Environment Variables</b>, thêm <code>API_KEY</code> là khóa Gemini của bạn.</li>
                      <li>Trang web sẽ tự động chạy tại <code>ten-ban.vercel.app</code>.</li>
                    </ol>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <p className="font-bold text-slate-700 mb-2">Cách 2: GitHub Pages (Hoàn toàn miễn phí)</p>
                    <p className="text-sm text-slate-600">Phù hợp nếu bạn muốn làm trang Portfolio. Lưu ý: Cần cẩn thận khi lưu API Key trực tiếp trong code (nên bắt người dùng nhập key).</p>
                  </div>
                </div>
              </div>

              {/* Security Alert */}
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6">
                <h3 className="text-lg font-bold text-amber-800 mb-2 flex items-center gap-2">
                  <i className="fa-solid fa-shield-halved"></i>
                  Bảo mật API Key
                </h3>
                <p className="text-sm text-amber-700">
                  Khi tạo website riêng, nếu bạn dán thẳng API Key vào code, người khác có thể vào xem mã nguồn và lấy cắp khóa của bạn. 
                  <br/><br/>
                  <b>Lời khuyên:</b> Sử dụng phiên bản <b>Streamlit</b> mà tôi đã cung cấp, vì nó cho phép người dùng tự nhập Key của chính họ vào thanh bên (Sidebar), giúp trang web của bạn an toàn tuyệt đối.
                </p>
              </div>

              {/* Mobile & Desktop */}
              <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-xl">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <i className="fa-solid fa-laptop-code text-indigo-400"></i>
                  2. Desktop & Mobile
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                    <p className="font-bold text-indigo-300 mb-2 italic">Windows/Mac App</p>
                    <p className="text-xs text-white/70">Sử dụng <b>PyInstaller</b> để đóng gói mã Streamlit thành file .EXE. Chỉ cần 1 câu lệnh duy nhất.</p>
                  </div>
                  <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                    <p className="font-bold text-emerald-300 mb-2 italic">Android APK</p>
                    <p className="text-xs text-white/70">Sử dụng <b>Flet</b> (Python) hoặc <b>Capacitor</b> (Web) để xuất file APK cài lên điện thoại.</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4 animate-in fade-in">
              <CodeDisplay text={text} voice={selectedVoice} type={activeTab === 'colab' ? 'colab' : 'streamlit'} />
            </div>
          )}
        </div>
      </main>

      <footer className="mt-20 pt-8 border-t border-slate-200 text-center text-slate-500 text-sm">
        <p>&copy; {new Date().getFullYear()} VietTTS Pro - Cộng đồng AI Việt Nam</p>
      </footer>
    </div>
  );
};

export default App;
