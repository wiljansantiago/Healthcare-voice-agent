import React, { createContext, useRef, useState } from "react";
import run from "../gemini";
import tts from "../tts";
import stt from "../stt";
import { useNavigate } from "react-router-dom";

export const datacontext = createContext();

function UserContext({ children }) {
    const isListening = useRef(false);
    const [messages, setMessages] = useState([]);
    const [status, setStatus] = useState("Idle");
    const navigate = useNavigate();

    const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

    function speak(text) {
        // Pause listening while the assistant speaks so the mic doesn't capture
        // the synthesized audio. Both the STT and TTS layers are
        // provider-agnostic; the active TTS provider (60db or browser) only
        // signals when playback finishes, and we resume STT then.
        if (isListening.current) {
            stt.pause();
            setStatus("Speaking");
        }

        const handleEnd = () => {
            if (isListening.current) {
                stt.resume();
                setStatus("Listening");
            } else {
                setStatus("Idle");
            }
        };

        tts.speak(text, { onEnd: handleEnd });
    }

    async function aiResponse(prompt) {
        setMessages(prev => [...prev, { sender: "Patient", text: prompt }]);

        const text = await run(prompt);
        let cleanedText = text.replace(/^Agent:\s*/i, "").trim();

        setMessages(prev => [...prev, { sender: "Assistant", text: cleanedText }]);
        speak(cleanedText);
    }

    function connect() {
        isListening.current = true;
        setStatus("Listening");
        stt.start({
            onResult: (transcript) => {
                console.log("Patient said:", transcript);
                aiResponse(transcript);
            },
            onError: (err) => {
                console.error("STT error:", err);
                setStatus("Idle");
            },
        });
        console.log("Mic started");
    }

    async function disconnect() {
        isListening.current = false;
        stt.stop();
        tts.cancel();
        setStatus("Idle");
        console.log("Mic stopped");

        console.log("Full Conversation:");
        messages.forEach((msg, index) => {
            console.log(`${index + 1}. ${msg.sender}: ${msg.text}`);
        });

        const patientMessages = messages
            .filter(msg => msg.sender === "Patient")
            .map(msg => msg.text)
            .join(" ");

        const symptomPhrases = patientMessages
            .split(/[.?!]/)
            .map(s => s.trim())
            .filter(Boolean);

        console.log("Extracted Phrases:", symptomPhrases);

        try {
            console.log("Sending phrases to LangGraph:", symptomPhrases);
            const response = await fetch(`${BACKEND_URL}/run_langgraph`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phrases: symptomPhrases }),
            });

            const data = await response.json();
            console.log("Received LangGraph response:", data);
            navigate("/recommendation", { state: data });

        } catch (error) {
            console.error("Error during LangGraph execution:", error);
        }
    }

    const value = {
        connect,
        disconnect,
        messages,
        status,
    };

    return (
        <datacontext.Provider value={value}>
            {children}
        </datacontext.Provider>
    );
}

export default UserContext;
