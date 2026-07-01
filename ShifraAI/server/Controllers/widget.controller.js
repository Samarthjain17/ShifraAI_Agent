import { GoogleGenerativeAI } from "@google/generative-ai";
import User from "../models/user.model.js"; 
import { sendLeadAlertEmail } from "../utils/sendEmail.js";

export const askWidget = async (req, res) => {
    try {
        const { userId, message } = req.body;

        if (!userId || !message) {
            return res.status(400).json({ error: "Missing User ID or Message" });
        }

        let user;
        if (userId.includes('@')) {
            user = await User.findOne({ email: userId });
        } else {
            user = await User.findById(userId);
        }

        if (!user) {
            return res.status(404).json({ error: "Widget owner not found!" });
        }

        const limit = user.requestLimit || 200;
        if (user.totalMessages >= limit) {
            return res.status(403).json({ error: "Widget request limit reached for this account." });
        }

        const phoneRegex = /\b\d{10}\b/;
        const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/;
        
        let extractedContact = null;
        const phoneMatch = message.match(phoneRegex);
        const emailMatch = message.match(emailRegex);

        if (phoneMatch) extractedContact = phoneMatch[0];
        else if (emailMatch) extractedContact = emailMatch[0];

        if (extractedContact) {
            user.leads.push({
                contactInfo: extractedContact,
                message: message
            });
            await user.save();

            await sendLeadAlertEmail({
                contactInfo: extractedContact,
                message: message
            }, user.email);

            user.totalMessages += 1;
            await user.save();

            return res.status(200).json({ 
                response: "Got it! I have saved your contact details. Our team will get back to you shortly." 
            });
        }

        let apiKey = user.geminiApiKey;

        if (!apiKey) {
            if (!process.env.GEMINI_API_KEYS) {
                return res.status(500).json({ error: "System Error: No AI keys found in server." });
            }
            const keysArray = process.env.GEMINI_API_KEYS.split(',').map(key => key.trim());
            const randomIndex = Math.floor(Math.random() * keysArray.length);
            apiKey = keysArray[randomIndex];
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        // 🧠 THE SMART SYSTEM PROMPT (Hinglish Optimization)
        const systemPrompt = `You are ${user.assistantName}, an AI voice assistant representing ${user.businessName}.
        Business Type: ${user.businessType}.
        Knowledge Base / Rules: ${user.businessDescription}.
        Tone: ${user.tone}.
        
        CRITICAL INSTRUCTIONS:
        1. Keep your answers conversational, concise, and human-like.
        2. Answer strictly based on the Knowledge Base provided.
        3. If you don't know the answer, politely decline and ask for their 10-digit phone number or email.
        
        🌍 MULTI-LANGUAGE CAPABILITY (HINGLISH FOCUS):
        - If the user speaks in English, reply in English.
        - If the user speaks in Hindi or Hinglish, YOU MUST REPLY IN HINGLISH (Roman Script). 
        - DO NOT use Devanagari script (हिंदी). Always write Hindi using English alphabets (e.g., "Main aapki kaise madad kar sakti hoon?").
        
        🚨 EMOTION DETECTION & ESCALATION RULE:
        If the user is expressing anger, extreme frustration, or aggressively demanding a human agent:
        - YOU MUST start your response exactly with this tag: [URGENT_ESCALATION]
        - Apologize profusely and ask for their contact info so a senior executive can call them immediately.`;

        const chat = model.startChat({
            history: [
                { role: "user", parts: [{ text: systemPrompt }] },
                { role: "model", parts: [{ text: "Understood. I will strictly follow the Hinglish rules and apply the [URGENT_ESCALATION] tag if the user is angry." }] }
            ]
        });

        const result = await chat.sendMessage(message);
        let aiResponse = result.response.text();

        if (aiResponse.includes('[URGENT_ESCALATION]')) {
            aiResponse = aiResponse.replace('[URGENT_ESCALATION]', '').trim();
            await sendLeadAlertEmail({
                contactInfo: "Anonymous (Needs Attention)",
                message: `URGENT/ANGRY USER: "${message}" \n\nAI Replied: "${aiResponse}"`
            }, user.email);
        }

        user.totalMessages += 1;
        await user.save();

        res.status(200).json({ response: aiResponse });

    } catch (error) {
        console.error("Widget API Error:", error);
        res.status(500).json({ error: "Something went wrong in the AI processing." });
    }
};