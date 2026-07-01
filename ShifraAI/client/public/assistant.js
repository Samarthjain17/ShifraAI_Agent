// 🚀 AURA AI - Multi-Language Embed Script (With Desi Hindi Accent) 🚀

(function() {
    const currentScript = document.currentScript;
    const userId = currentScript.getAttribute('data-user-id');
    const serverUrl = "http://localhost:8000"; 

    if (!userId) {
        console.error("❌ AURA AI: data-user-id is missing in the script tag!");
        return;
    }

    // 1. Premium CSS Inject
    const style = document.createElement('style');
    style.innerHTML = `
        .aura-floating-btn { position: fixed; bottom: 20px; right: 20px; width: 60px; height: 60px; border-radius: 50%; background: linear-gradient(135deg, #6366f1, #a855f7); color: white; border: none; cursor: pointer; box-shadow: 0 4px 15px rgba(0,0,0,0.2); z-index: 999999; font-size: 28px; display: flex; align-items: center; justify-content: center; transition: transform 0.3s ease; }
        .aura-floating-btn:hover { transform: scale(1.1); }
        .aura-chat-window { position: fixed; bottom: 90px; right: 20px; width: 350px; height: 500px; background: white; border-radius: 20px; box-shadow: 0 10px 40px rgba(0,0,0,0.15); z-index: 999999; display: none; flex-direction: column; overflow: hidden; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; border: 1px solid #f3f4f6; transition: all 0.3s ease-in-out; }
        .aura-header { background: linear-gradient(135deg, #6366f1, #a855f7); color: white; padding: 15px 20px; text-align: center; font-weight: 600; font-size: 16px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); display: flex; justify-content: space-between; align-items: center;}
        .aura-body { flex: 1; padding: 20px; overflow-y: auto; background: #f9fafb; display: flex; flex-direction: column; gap: 12px; scroll-behavior: smooth; }
        .aura-controls { padding: 15px; background: white; border-top: 1px solid #f3f4f6; display: flex; justify-content: center; align-items: center; }
        .aura-mic-btn { width: 55px; height: 55px; border-radius: 50%; background: #ef4444; color: white; border: none; cursor: pointer; font-size: 24px; box-shadow: 0 4px 15px rgba(239, 68, 68, 0.4); transition: background 0.2s ease; display: flex; justify-content: center; align-items: center; }
        .aura-msg { max-width: 85%; padding: 12px 16px; border-radius: 16px; font-size: 14px; line-height: 1.5; word-wrap: break-word; animation: fadeIn 0.3s ease-out; }
        .aura-msg.ai { background: white; color: #374151; align-self: flex-start; border-bottom-left-radius: 4px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); border: 1px solid #f3f4f6;}
        .aura-msg.user { background: linear-gradient(135deg, #6366f1, #a855f7); color: white; align-self: flex-end; border-bottom-right-radius: 4px; box-shadow: 0 2px 8px rgba(99, 102, 241, 0.25); }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .aura-typing { display: flex; gap: 4px; padding: 16px 20px; align-items: center; width: fit-content;}
        .aura-typing .dot { width: 6px; height: 6px; background: #a855f7; border-radius: 50%; animation: typing 1.4s infinite ease-in-out both; }
        .aura-typing .dot:nth-child(1) { animation-delay: -0.32s; }
        .aura-typing .dot:nth-child(2) { animation-delay: -0.16s; }
        @keyframes typing { 0%, 80%, 100% { transform: scale(0); } 40% { transform: scale(1); } }
    `;
    document.head.appendChild(style);

    // 2. HTML Structure
    const container = document.createElement('div');
    container.id = "aura-widget-container";
    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'aura-floating-btn';
    toggleBtn.innerHTML = '✨'; 
    const chatWindow = document.createElement('div');
    chatWindow.className = 'aura-chat-window';
    chatWindow.innerHTML = `
        <div class="aura-header"><span>🤖 AURA AI Assistant</span></div>
        <div class="aura-body" id="aura-chat-body">
            <div class="aura-msg ai">Hi! Tap the mic and ask me anything.</div>
        </div>
        <div class="aura-controls"><button class="aura-mic-btn" id="aura-mic-btn">🎙️</button></div>
    `;
    container.appendChild(chatWindow);
    container.appendChild(toggleBtn);
    document.body.appendChild(container);

    // 3. Widget Toggle Logic
    let isOpen = false;
    const chatBody = document.getElementById('aura-chat-body');
    toggleBtn.addEventListener('click', () => {
        isOpen = !isOpen;
        chatWindow.style.display = isOpen ? 'flex' : 'none';
        toggleBtn.innerHTML = isOpen ? '✖' : '✨';
        if (isOpen) chatBody.scrollTop = chatBody.scrollHeight;
    });

    function appendMessage(text, sender) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `aura-msg ${sender}`;
        msgDiv.innerText = text;
        chatBody.appendChild(msgDiv);
        chatBody.scrollTop = chatBody.scrollHeight;
    }

    let typingElement = null;
    function showTyping() {
        typingElement = document.createElement('div');
        typingElement.className = 'aura-msg ai aura-typing';
        typingElement.innerHTML = '<div class="dot"></div><div class="dot"></div><div class="dot"></div>';
        chatBody.appendChild(typingElement);
        chatBody.scrollTop = chatBody.scrollHeight;
    }
    function removeTyping() {
        if (typingElement && chatBody.contains(typingElement)) { 
            chatBody.removeChild(typingElement); 
            typingElement = null; 
        }
    }

    // 4. 🚀 BACKEND API CALL
    async function askAuraBackend(userMessage) {
        showTyping();
        try {
            const response = await fetch(`${serverUrl}/api/widget/ask`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, message: userMessage })
            });
            const data = await response.json();
            removeTyping();

            if (!response.ok || data.error) {
                appendMessage("❌ " + (data.error || "Server failed."), 'ai');
                speakText(data.error || "Server failed.");
                return;
            }
            appendMessage(data.response || data.answer, 'ai');
            speakText(data.response || data.answer);
        } catch (error) {
            removeTyping();
            appendMessage("Sorry, my servers are currently down. 🧘‍♂️", 'ai');
            speakText("Sorry, servers down.");
        }
    }

    // 5. 🧠 ADVANCED ACCENT & VOICE SWITCHER (Hindi / English)
    window.speechSynthesis.getVoices(); // Pre-load voices

    function speakText(text) {
        if (!text) return;
        if (window.speechSynthesis.speaking) window.speechSynthesis.cancel();
        
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.0; // Normal speed for natural tone

        // Auto-Detect Language using Regex
        const isHindi = /[\u0900-\u097F]/.test(text);
        utterance.lang = isHindi ? 'hi-IN' : 'en-IN'; 
        
        // Find authentic Indian/Hindi voice
        const voices = window.speechSynthesis.getVoices();
        let targetVoice;

        if (isHindi) {
            targetVoice = voices.find(v => v.lang === 'hi-IN' || v.name.includes('Hindi'));
        } else {
            targetVoice = voices.find(v => v.lang === 'en-IN' || v.name.includes('India'));
        }

        if (targetVoice) {
            utterance.voice = targetVoice;
        }

        window.speechSynthesis.speak(utterance);
    }

    // 6. 🔥 DSP ENGINE & SPEECH RECOGNITION
    const micBtn = document.getElementById('aura-mic-btn');
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition;
    
    if (SpeechRecognition) {
        recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.lang = 'hi-IN'; // Good for catching both Hindi & English
    }

    let isListening = false;
    let audioContext, analyser, microphone, dataArray, animationId;

    async function startVisualizer() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
            analyser = audioContext.createAnalyser();
            analyser.fftSize = 256; 
            microphone = audioContext.createMediaStreamSource(stream);
            microphone.connect(analyser);
            dataArray = new Uint8Array(analyser.frequencyBinCount);
            micBtn.style.background = '#22c55e';
            visualize();
        } catch (err) {
            console.error("Mic access denied", err);
            micBtn.style.background = '#22c55e';
        }
    }

    function visualize() {
        if (!isListening) { resetMicStyle(); return; }
        animationId = requestAnimationFrame(visualize);
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
        let scale = 1 + ((sum / dataArray.length) / 256) * 0.4; 
        micBtn.style.transform = `scale(${scale})`;
    }

    function stopVisualizer() {
        if (animationId) cancelAnimationFrame(animationId);
        if (microphone) microphone.disconnect();
        if (audioContext) audioContext.close();
        resetMicStyle();
    }

    function resetMicStyle() {
        micBtn.style.background = '#ef4444'; 
        micBtn.style.transform = `scale(1)`;
    }

    micBtn.addEventListener('click', () => {
        if (!recognition) return alert("Browser not supported.");
        if (window.speechSynthesis.speaking) window.speechSynthesis.cancel(); 

        if (isListening) {
            recognition.stop();
            stopVisualizer();
        } else {
            if (!isOpen) { 
                isOpen = true; 
                chatWindow.style.display = 'flex'; 
                toggleBtn.innerHTML = '✖'; 
            }
            recognition.start();
            startVisualizer(); 
        }
    });

    recognition.onstart = () => isListening = true;
    recognition.onend = () => { isListening = false; stopVisualizer(); };
    recognition.onresult = async (event) => {
        const transcript = event.results[0][0].transcript;
        appendMessage(transcript, 'user');
        await askAuraBackend(transcript);
    };

})();