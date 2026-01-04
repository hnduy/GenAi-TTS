
import React, { useState } from 'react';
import { VoiceName } from '../types';

interface CodeDisplayProps {
  text: string;
  voice: VoiceName;
  type: 'colab' | 'streamlit';
}

const CodeDisplay: React.FC<CodeDisplayProps> = ({ text, voice, type }) => {
  const [copied, setCopied] = useState(false);

  const colabCode = `
# Cài đặt thư viện Gemini mới nhất
!pip install -U -q google-genai

import os
import wave
from google import genai
from google.genai import types
import IPython.display as ipd

# Khởi tạo Client
# Lưu ý: Trên Colab, bạn nên sử dụng 'Secrets' (biểu tượng chìa khóa ở thanh bên trái)
# và đặt tên là GEMINI_API_KEY để bảo mật.
try:
    from google.colab import userdata
    api_key = userdata.get('GEMINI_API_KEY')
except:
    api_key = "YOUR_API_KEY_HERE"

client = genai.Client(api_key=api_key)

def text_to_speech_vietnamese(text_input, voice_name="${voice}"):
    print(f"Đang xử lý: {text_input[:50]}...")
    response = client.models.generate_content(
        model='gemini-2.5-flash-preview-tts',
        contents=text_input,
        config=types.GenerateContentConfig(
            response_modalities=['AUDIO'],
            speech_config=types.SpeechConfig(
                voice_config=types.VoiceConfig(
                    prebuilt_voice_config=types.PrebuiltVoiceConfig(voice_name=voice_name)
                )
            )
        )
    )
    
    pcm_data = response.candidates[0].content.parts[0].inline_data.data
    output_filename = "output_viettts.wav"
    
    with wave.open(output_filename, 'wb') as wav_file:
        wav_file.setnchannels(1)
        wav_file.setsampwidth(2)
        wav_file.setframerate(24000)
        wav_file.writeframes(pcm_data)
        
    return output_filename

text = """${text}"""
filename = text_to_speech_vietnamese(text)
ipd.Audio(filename)
`.trim();

  const streamlitCode = `
import streamlit as st
import wave
import io
from google import genai
from google.genai import types

# Cấu hình giao diện trang
st.set_page_config(
    page_title="VietTTS Pro - Gemini AI", 
    page_icon="🎙️",
    layout="centered"
)

# Sidebar: Cấu hình API và Giọng đọc
with st.sidebar:
    st.title("⚙️ Cấu hình")
    
    # Ô nhập API Key với kiểu password để bảo mật
    api_key = st.text_input(
        "Google AI (Gemini) API Key", 
        type="password", 
        placeholder="Dán API Key của bạn vào đây...",
        help="Lấy key miễn phí tại: https://aistudio.google.com/app/apikey"
    )
    
    voice_option = st.selectbox(
        "Chọn giọng đọc ưu thích",
        ["Kore", "Puck", "Charon", "Fenrir", "Zephyr"],
        index=["Kore", "Puck", "Charon", "Fenrir", "Zephyr"].index("${voice}"),
        help="Mỗi giọng đọc có âm sắc và phong cách khác nhau."
    )
    
    st.divider()
    st.markdown("### Hướng dẫn")
    st.info("1. Nhập API Key\\n2. Nhập văn bản\\n3. Nhấn nút chuyển đổi\\n4. Nghe và tải file về")

# Giao diện chính
st.header("🎙️ Chuyển đổi Văn bản sang Giọng nói")
st.write("Sử dụng công nghệ Gemini 2.5 Flash mới nhất của Google.")

input_text = st.text_area(
    "Nội dung Tiếng Việt:", 
    value="""${text}""", 
    height=250,
    placeholder="Nhập nội dung bạn muốn chuyển thành giọng nói..."
)

if st.button("🚀 Chuyển đổi ngay", type="primary", use_container_width=True):
    if not api_key:
        st.error("❌ Vui lòng cung cấp API Key trong thanh bên (Sidebar) để tiếp tục!")
    elif not input_text.strip():
        st.warning("⚠️ Vui lòng nhập nội dung văn bản!")
    else:
        try:
            with st.spinner("Đang tạo giọng nói AI..."):
                # Khởi tạo client với API Key từ sidebar
                client = genai.Client(api_key=api_key)
                
                response = client.models.generate_content(
                    model='gemini-2.5-flash-preview-tts',
                    contents=input_text,
                    config=types.GenerateContentConfig(
                        response_modalities=['AUDIO'],
                        speech_config=types.SpeechConfig(
                            voice_config=types.VoiceConfig(
                                prebuilt_voice_config=types.PrebuiltVoiceConfig(voice_name=voice_option)
                            )
                        )
                    )
                )
                
                # Trích xuất dữ liệu âm thanh
                audio_part = response.candidates[0].content.parts[0]
                pcm_data = audio_part.inline_data.data
                
                # Chuyển đổi PCM 24kHz sang WAV để tương thích trình duyệt
                wav_io = io.BytesIO()
                with wave.open(wav_io, 'wb') as wav_file:
                    wav_file.setnchannels(1)
                    wav_file.setsampwidth(2)
                    wav_file.setframerate(24000)
                    wav_file.writeframes(pcm_data)
                
                audio_bytes = wav_io.getvalue()
                
                # Hiển thị kết quả
                st.success("✅ Đã tạo thành công!")
                st.audio(audio_bytes, format="audio/wav")
                
                # Nút tải xuống
                st.download_button(
                    label="📥 Tải xuống file âm thanh (.wav)",
                    data=audio_bytes,
                    file_name="viettts_output.wav",
                    mime="audio/wav",
                    use_container_width=True
                )
                
        except Exception as e:
            st.error(f"❌ Đã xảy ra lỗi: {str(e)}")
            st.info("Mẹo: Kiểm tra lại API Key hoặc kết nối mạng của bạn.")

st.divider()
st.caption("© 2025 VietTTS Pro | Powered by Gemini AI")
`.trim();

  const codeToDisplay = type === 'colab' ? colabCode : streamlitCode;
  const fileName = type === 'colab' ? 'viet_tts_colab.py' : 'streamlit_app.py';

  const handleCopy = () => {
    navigator.clipboard.writeText(codeToDisplay);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-900 rounded-xl overflow-hidden shadow-2xl">
      <div className="flex items-center justify-between px-4 py-2 bg-slate-800 border-b border-slate-700">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
        </div>
        <span className="text-xs font-mono text-slate-400">{fileName}</span>
        <button 
          onClick={handleCopy}
          className="text-slate-400 hover:text-white transition-colors text-sm flex items-center gap-1"
        >
          <i className={`fa-solid ${copied ? 'fa-check text-green-400' : 'fa-copy'}`}></i>
          {copied ? 'Copied!' : 'Copy Code'}
        </button>
      </div>
      <div className="p-4 overflow-x-auto max-h-[500px] overflow-y-auto custom-scrollbar">
        <pre className="text-blue-300 font-mono text-sm leading-relaxed">
          <code>{codeToDisplay}</code>
        </pre>
      </div>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #1e293b;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #475569;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #64748b;
        }
      `}</style>
    </div>
  );
};

export default CodeDisplay;
