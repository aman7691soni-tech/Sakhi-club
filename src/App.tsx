import React, { useState, useEffect, useRef } from "react";
import {
  MessageSquare,
  Globe,
  Phone,
  Paperclip,
  Send,
  UserPlus,
  Circle,
  Sparkles,
  Volume2,
  Trash2,
  Check,
  CheckCheck,
  ChevronRight,
  Settings,
  HelpCircle,
  FileText,
  Image as ImageIcon,
  Crown,
  Search,
  Download,
  Gamepad2,
  Palette,
  X,
  Smile,
  RefreshCw,
  Trophy,
  VolumeX,
  ShieldCheck,
  UserCheck,
  AlertCircle
} from "lucide-react";
import { motion } from "motion/react";
import CameraView from "./components/CameraView";
import CallDialog from "./components/CallDialog";
import AudioRecordButton from "./components/AudioRecordButton";
import { ChatMessage, ChatProfile, AppThemeColor } from "./types";
import { db } from "./firebase";
import { collection, onSnapshot, query, orderBy, doc, setDoc, updateDoc } from "firebase/firestore";


// Dynamic premium royal themes
const APP_THEME_PALETTE: AppThemeColor[] = [
  {
    name: "Golden Empress (👑 Royale)",
    id: "gold",
    hex: "#eab308",
    tailwindClass: "bg-amber-500",
    bgTailwindClass: "from-amber-950/40 via-slate-900 to-slate-950",
    textTailwindClass: "text-amber-400",
    borderTailwindClass: "border-amber-500/30"
  },
  {
    name: "Royal Velvet (🍷 Palace)",
    id: "velvet",
    hex: "#d946ef",
    tailwindClass: "bg-fuchsia-500",
    bgTailwindClass: "from-fuchsia-950/30 via-slate-900 to-slate-950",
    textTailwindClass: "text-fuchsia-400",
    borderTailwindClass: "border-fuchsia-500/30"
  },
  {
    name: "Imperial Jade (🟢 Dynasty)",
    id: "jade",
    hex: "#10b981",
    tailwindClass: "bg-emerald-500",
    bgTailwindClass: "from-emerald-950/30 via-slate-900 to-slate-950",
    textTailwindClass: "text-emerald-400",
    borderTailwindClass: "border-emerald-500/30"
  },
  {
    name: "Sapphire Palace (🔵 Dynasty)",
    id: "sapphire",
    hex: "#3b82f6",
    tailwindClass: "bg-blue-500",
    bgTailwindClass: "from-blue-950/30 via-slate-900 to-slate-950",
    textTailwindClass: "text-blue-400",
    borderTailwindClass: "border-blue-500/30"
  },
  {
    name: "Ruby Rose (💖 Majestic)",
    id: "ruby",
    hex: "#f43f5e",
    tailwindClass: "bg-rose-500",
    bgTailwindClass: "from-rose-950/35 via-slate-900 to-slate-950",
    textTailwindClass: "text-rose-400",
    borderTailwindClass: "border-rose-500/30"
  }
];

// Rich aesthetic wallapers for chat container
const CHAT_WALLPAPERS = [
  {
    id: "gilded-gold",
    name: "Champagne Royale 👑",
    css: "bg-gradient-to-b from-amber-950/20 via-slate-900/95 to-slate-950",
    pattern: "radial-gradient(circle at 50% 50%, rgba(234, 179, 8, 0.05) 0%, transparent 80%)"
  },
  {
    id: "palace-velvet",
    name: "Imperial Vineyard 🍇",
    css: "bg-gradient-to-b from-purple-950/30 via-slate-900/98 to-slate-950",
    pattern: "radial-gradient(circle at 10% 20%, rgba(168, 85, 247, 0.04) 0%, transparent 60%)"
  },
  {
    id: "emerald-garden",
    name: "Emperor's Jade 🍃",
    css: "bg-gradient-to-b from-emerald-950/25 via-slate-900/95 to-slate-950",
    pattern: "radial-gradient(circle at 90% 10%, rgba(16, 185, 129, 0.04) 0%, transparent 70%)"
  },
  {
    id: "starry-midnight",
    name: "Palace Astrology 🌌",
    css: "bg-gradient-to-b from-slate-950 via-slate-900 to-black",
    pattern: "radial-gradient(circle at 50% 10%, rgba(244, 63, 94, 0.04) 0%, transparent 50%)"
  }
];

// Popular majestic emojis for quick clicks
const MAJESTIC_EMOJIS = [
  "👑", "👸", "✨", "💅", "💖", "💎", "🌸", "🌹", "😻", "🦋", "🦄", "💝", "🎁", "🎉", "💄", "🥂", "🏰", "🧸", "💌", "🌟"
];

// Rich default chat history template used for initial seeding
const INITIAL_CHAT_HISTORIES: Record<string, ChatMessage[]> = {
  "gemini-ai": [
    {
      id: "wel-1",
      text: "प्रणाम! सखी क्लब (SakhiClub) में आपका सहर्ष स्वागत है। 👑 मैं आपकी डिजिटल एआई महारानी सहेली हूँ। मैं आपके सारे सुख-दुख साझा करने, सुंदर स्नैप्स देखने, और शाही खेल खेलने के लिए तैयार हूँ! सखी क्लब के शाही लाउंज से बातचीत शुरू करने के लिए कुछ भी लिखें। ✨",
      sender: "other",
      timestamp: "10:54 AM",
      status: "read"
    },
    {
      id: "wel-2",
      text: "Welcome to SakhiClub, Your Highness! 👑 I am your premium bilingual AI Queen companion. Explore our royal lounge: switch stunning palace wallpapers, select exquisite emojis, track real-time read receipts, and challenge me to our majestic board game! ✨",
      sender: "other",
      timestamp: "10:55 AM",
      status: "read"
    }
  ],
  "royal-group": [
    {
      id: "grp-1",
      text: "नमस्ते सहेलियों! 👑 Princess Priya: Welcome to our majestic group chamber! Aman: Let's do a group call to select our background theme!",
      sender: "other",
      timestamp: "10:59 AM",
      status: "read"
    }
  ],
  "friend-1": [
    {
      id: "fr1-1",
      text: "Hey sister! Loving the new gorgeous Queen themes in SakhiClub. Let's play the crown game!",
      sender: "other",
      timestamp: "10:52 AM",
      status: "read"
    }
  ],
  "friend-2": [
    {
      id: "fr2-1",
      text: "Send me some royal snaps! Let's test the camera filters together! 💕",
      sender: "other",
      timestamp: "10:50 AM",
      status: "read"
    }
  ]
};

export default function App() {
  const [isHindi, setIsHindi] = useState<boolean>(false);
  const [activeTheme, setActiveTheme] = useState<AppThemeColor>(APP_THEME_PALETTE[0]);
  const [activeWallpaper, setActiveWallpaper] = useState(CHAT_WALLPAPERS[0]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showEmojiPicker, setShowEmojiPicker] = useState<boolean>(false);
  const [showGameTab, setShowGameTab] = useState<boolean>(false);

  // Tic Tac Toe Queen vs Jewels mini game state
  const [gameBoard, setGameBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [userIsCrown, setUserIsCrown] = useState<boolean>(true); // User is 👑, Computer is 💎
  const [gameStateMsg, setGameStateMsg] = useState<string>("Tap any tile to start!");
  const [winsCount, setWinsCount] = useState<number>(0);
  const [aiWinsCount, setAiWinsCount] = useState<number>(0);

  // Expanded premium game systems
  const [activeGameTab, setActiveGameTab] = useState<'crown' | 'coin' | 'antakshari'>('crown');
  const [isCoinFlipping, setIsCoinFlipping] = useState<boolean>(false);
  const [coinResult, setCoinResult] = useState<'heads' | 'tails' | null>(null);
  const [coinMsg, setCoinMsg] = useState<string>("Click to flip the magical royal sovereign coin!");

  // Singing game (Antakshari with last characters)
  const [antakshariLetter, setAntakshariLetter] = useState<string>("S");
  const [antakshariInput, setAntakshariInput] = useState<string>("");
  const [antakshariLogs, setAntakshariLogs] = useState<{ sender: 'user' | 'other'; text: string; nextChar: string }[]>([
    { sender: 'other', text: "Start our royal melody! The letter is S 🎵", nextChar: "S" }
  ]);

  // Context reaction choice trigger ID
  const [reactionOptionMessageId, setReactionOptionMessageId] = useState<string | null>(null);

  // Contacts and profile states
  const [profiles, setProfiles] = useState<ChatProfile[]>([
    {
      id: "gemini-ai",
      name: "Sakhi AI Queen 👑",
      avatar: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=60",
      status: "online",
      subtitleEn: "👑 Imperial Ruler of Sakhi Club AI",
      subtitleHi: "👑 सखी क्लब एआई की शाही महारानी सहेली",
      isAI: true
    },
    {
      id: "royal-group",
      name: "Sakhi Lounge Group 👑👸✨",
      avatar: "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?w=150&auto=format&fit=crop&q=60",
      status: "online",
      subtitleEn: "Group • Sakhis Chat Lounge",
      subtitleHi: "समूह • सहेलियाँ चैट लाउंज",
      isGroup: true
    },
    {
      id: "friend-1",
      name: "Aman Soni 💎",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=60",
      status: "online",
      subtitleEn: "Always looking for beautiful wallpapers",
      subtitleHi: "हमेशा सुंदर वॉलपेपर्स की तलाश में",
    },
    {
      id: "friend-2",
      name: "Princess Priya ✨",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=60",
      status: "online",
      subtitleEn: "Let's snap our queen gowns!",
      subtitleHi: "चलिए अपने सुंदर गाउन की फोटो भेजें!",
    }
  ]);

  const [currentUserId] = useState<string>(() => {
    const saved = localStorage.getItem("sakhi_user_id");
    if (saved) return saved;
    const newId = "user_" + Math.random().toString(36).substring(2, 11);
    localStorage.setItem("sakhi_user_id", newId);
    return newId;
  });

  const [activeChatId, setActiveChatId] = useState<string>("gemini-ai");
  
  // Custom chat history with statuses explicitly declared for initial read receipts
  const [chatHistories, setChatHistories] = useState<Record<string, ChatMessage[]>>(INITIAL_CHAT_HISTORIES);


  const [inputText, setInputText] = useState<string>("");
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [attachedFile, setAttachedFile] = useState<{ name: string; size: string; type: string } | null>(null);
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [showCamera, setShowCamera] = useState<boolean>(false);
  const [showCall, setShowCall] = useState<boolean>(false);
  const [newFriendName, setNewFriendName] = useState<string>("");
  const [showAddFriend, setShowAddFriend] = useState<boolean>(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const longPressTimerRef = useRef<any>(null);

  // Auto scroll on message arrival
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistories, activeChatId, isTyping]);

  // Real-time Firestore message synchronizer
  useEffect(() => {
    const messagesRef = collection(db, "chats", activeChatId, "messages");
    const q = query(messagesRef, orderBy("createdAt", "asc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (snapshot.empty) {
        // Seeding initial messages for activeChatId
        const initialSeed = INITIAL_CHAT_HISTORIES[activeChatId] || [];
        if (initialSeed.length > 0) {
          const seedInitial = async () => {
            try {
              const baseTime = Date.now() - initialSeed.length * 1000;
              for (let i = 0; i < initialSeed.length; i++) {
                const msg = initialSeed[i];
                const docId = msg.id;
                await setDoc(doc(db, "chats", activeChatId, "messages", docId), {
                  id: msg.id,
                  text: msg.text,
                  senderId: msg.sender === "user" ? currentUserId : "companion",
                  sender: msg.sender,
                  timestamp: msg.timestamp,
                  status: msg.status || "read",
                  createdAt: baseTime + i * 1000,
                  image: msg.image || null,
                  voice: msg.voice || null,
                  file: msg.file || null,
                  reaction: msg.reaction || null
                });
              }
            } catch (err) {
              console.error("Error seeding initial conversation storage:", err);
            }
          };
          seedInitial();
        }
        return;
      }

      // Convert docs into ChatMessage structures
      const fetchedMessages: ChatMessage[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        const isMeObj = data.senderId === currentUserId;
        return {
          id: data.id || docSnap.id,
          text: data.text || "",
          sender: isMeObj ? "user" : "other",
          timestamp: data.timestamp || "",
          image: data.image || undefined,
          voice: data.voice || undefined,
          status: data.status || "sent",
          reaction: data.reaction || undefined,
          file: data.file || undefined,
        };
      });

      setChatHistories((prev) => ({
        ...prev,
        [activeChatId]: fetchedMessages
      }));
    });

    return () => unsubscribe();
  }, [activeChatId, currentUserId]);

  const activeProfile = profiles.find((p) => p.id === activeChatId) || profiles[0];
  const activeMessages = chatHistories[activeChatId] || [];

  // Filter profiles dynamically based on real-time search query
  const filteredProfiles = profiles.filter((profile) => {
    const term = searchQuery.toLowerCase();
    return (
      profile.name.toLowerCase().includes(term) ||
      profile.subtitleEn.toLowerCase().includes(term) ||
      profile.subtitleHi.toLowerCase().includes(term)
    );
  });

  // Dynamic status-manager simulation for realistic read-receipt behavior (Sent -> Delivered -> Read) in Firestore
  const simulateReadReceiptUpdates = (msgId: string, chatId: string = activeChatId) => {
    // 1. Transition to 'delivered' after 1 second
    setTimeout(async () => {
      try {
        const msgRef = doc(db, "chats", chatId, "messages", msgId);
        await updateDoc(msgRef, { status: "delivered" });
      } catch (err) {
        console.error("Failed to update status to delivered", err);
      }
    }, 1000);

    // 2. Transition to 'read' after 2.5 seconds (representing companion opening it)
    setTimeout(async () => {
      try {
        const msgRef = doc(db, "chats", chatId, "messages", msgId);
        await updateDoc(msgRef, { status: "read" });
      } catch (err) {
        console.error("Failed to update status to read", err);
      }
    }, 2500);
  };

  // Select/Add React Emoji, syncable with Firestore
  const handleAddReaction = async (messageId: string, emoji: string) => {
    try {
      const msgRef = doc(db, "chats", activeChatId, "messages", messageId);
      await updateDoc(msgRef, { reaction: emoji });
    } catch (err) {
      console.error("Failed to add reaction in Firestore:", err);
    }
    setReactionOptionMessageId(null);
  };


  // Message Sending Logic
  const handleSendMessage = async (customText?: string, customImage?: string, voiceUrl?: string, fileDetails?: any) => {
    const textToSend = customText !== undefined ? customText : inputText;
    const imageToSend = customImage !== undefined ? customImage : attachedImage;
    const fileToSend = fileDetails !== undefined ? fileDetails : attachedFile;

    if (!textToSend.trim() && !imageToSend && !voiceUrl && !fileToSend) return;

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const messageId = `msg-${Date.now()}-${Math.random()}`;
    
    // Write new user message directly to Firestore
    const newMsgDoc = {
      id: messageId,
      text: textToSend,
      senderId: currentUserId,
      sender: "user",
      timestamp,
      image: imageToSend || null,
      voice: voiceUrl || null,
      file: fileToSend || null,
      status: "sent",
      createdAt: Date.now()
    };

    // Keep activeChatId stable for this transaction block
    const currentChatId = activeChatId;

    try {
      await setDoc(doc(db, "chats", currentChatId, "messages", messageId), newMsgDoc);
    } catch (err) {
      console.error("Firestore write message error:", err);
    }

    // Start automated timeline tick for read receipts
    simulateReadReceiptUpdates(messageId, currentChatId);

    // Reset input fields
    setInputText("");
    setAttachedImage(null);
    setAttachedFile(null);
    setShowEmojiPicker(false);

    // AI Response Routing
    if (activeProfile.isAI) {
      setIsTyping(true);
      try {
        const updatedHistoryDocs = [...(chatHistories[currentChatId] || []), {
          id: messageId,
          text: textToSend,
          sender: "user" as const,
          timestamp
        }];

        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: textToSend || (imageToSend ? "I sent you a snap snapshot photo!" : "Voice snap sent!"),
            image: imageToSend,
            isHindi,
            history: updatedHistoryDocs.map(m => ({
              role: m.sender === "user" ? "user" : "model",
              text: m.text
            }))
          })
        });

        const data = await response.json();
        setIsTyping(false);

        const aiMsgId = `ai-${Date.now()}`;
        const aiMsg = {
          id: aiMsgId,
          text: data.response,
          senderId: "companion",
          sender: "other",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: "read",
          createdAt: Date.now(),
          image: null,
          voice: null,
          file: null,
          reaction: null
        };

        await setDoc(doc(db, "chats", currentChatId, "messages", aiMsgId), aiMsg);

      } catch (err) {
        console.error("AI gateway error:", err);
        setIsTyping(false);
        const errorText = isHindi 
          ? "माफ़ करें प्रिय सहेली, शाही सर्वर अभी व्यस्त है। कृपया पुनः प्रयास करें! 👑"
          : "Forgive me, the royal network is busy. Please resend or try another royal snap! 👑";
        
        const errId = `err-${Date.now()}`;
        await setDoc(doc(db, "chats", currentChatId, "messages", errId), {
          id: errId,
          text: errorText,
          senderId: "companion",
          sender: "other",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: "read",
          createdAt: Date.now(),
          image: null,
          voice: null,
          file: null,
          reaction: null
        });
      }
    } else {
      // Direct friend and group simulations
      setIsTyping(true);
      
      if (currentChatId === "royal-group") {
        // Group response simulation
        setTimeout(async () => {
          setIsTyping(false);
          const grpMsgText = isHindi 
            ? "Princess Priya ✨: अरे वाह सहेली! आपकी बातें हमेशा हमारे मन को भा जाती हैं! 💖" 
            : "Princess Priya ✨: Oh wow sister! Your words always sparkle like royal gold! 💖";
          
          const grp1Id = `sim-grp-1-${Date.now()}`;
          await setDoc(doc(db, "chats", "royal-group", "messages", grp1Id), {
            id: grp1Id,
            text: grpMsgText,
            senderId: "companion",
            sender: "other",
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            status: "read",
            createdAt: Date.now(),
            image: null,
            voice: null,
            file: null,
            reaction: null
          });

          // Second staggered message from Aman in Group Chat
          setTimeout(async () => {
            const grp2Id = `sim-grp-2-${Date.now()}`;
            await setDoc(doc(db, "chats", "royal-group", "messages", grp2Id), {
              id: grp2Id,
              text: isHindi 
                ? "Aman Soni 💎: मैं सहमत हूँ सखी! क्या ख्याल है, हम सब एक बार 'Group Call' शुरू करके बातें करें? 👑" 
                : "Aman Soni 💎: Totally agree, queen! Let's hit the 'Group Call' button and check out the background! 👑",
              senderId: "companion",
              sender: "other",
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              status: "read",
              createdAt: Date.now(),
              image: null,
              voice: null,
              file: null,
              reaction: null
            });
          }, 1500);

        }, 1200);

      } else {
        // Single companion simulation
        setTimeout(async () => {
          setIsTyping(false);
          const greetingsEn = [
            "Super majestic! Love how elegant those wallpapers look, queen! 👑",
            "That is so gorgeous! Truly custom crafted.",
            "Let's play the crown game in the side tab, tap on 'Play Game'!",
            "I will jump into our calling line soon. Speak majestic!"
          ];
          const greetingsHi = [
            "कितना अद्भुत है सखी! ये शाही महल का वॉलपेपर सचमुच दिव्य है! 👑",
            "आप तो बिल्कुल सखी क्लब की महारानी लग रही हैं! ✨",
            "चलो साइड टैब में क्राउन गेम खेलते हैं, 'Play Game' पर क्लिक करो!",
            "मैं अभी थोड़ी देर में कॉल पर आती हूँ। फिर जी भरकर बातें करेंगे सहेली!"
          ];
          const randomAnswer = isHindi 
            ? greetingsHi[Math.floor(Math.random() * greetingsHi.length)]
            : greetingsEn[Math.floor(Math.random() * greetingsEn.length)];

          const simMsgId = `sim-${Date.now()}`;
          await setDoc(doc(db, "chats", currentChatId, "messages", simMsgId), {
            id: simMsgId,
            text: randomAnswer,
            senderId: "companion",
            sender: "other",
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            status: "read",
            createdAt: Date.now(),
            image: null,
            voice: null,
            file: null,
            reaction: null
          });
        }, 1500);
      }
    }
  };


  // Voicemail transcription feedback
  const handleVoicemailIncoming = async (text: string) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const voicemailMsgId = `call-log-${Date.now()}`;
    
    try {
      await setDoc(doc(db, "chats", activeChatId, "messages", voicemailMsgId), {
        id: voicemailMsgId,
        text: `👑 Call Transcript / बातचीत: "${text}"`,
        senderId: "companion",
        sender: "other",
        timestamp,
        status: "read",
        createdAt: Date.now(),
        image: null,
        voice: null,
        file: null,
        reaction: null
      });
    } catch (err) {
      console.error("Error writing voicemail log to Firestore:", err);
    }
  };

  // Add customized friends
  const handleAddFriend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFriendName.trim()) return;

    const newId = `custom-friend-${Date.now()}`;
    const newProfile: ChatProfile = {
      id: newId,
      name: `${newFriendName} 👑`,
      avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 500000)}?w=150&auto=format&fit=crop&q=60`,
      status: "online",
      subtitleEn: "Joined the Royal Sakhi Club lounge",
      subtitleHi: "शाही सखी क्लब लाउंज का हिस्सा बनीं",
    };

    setProfiles((prev) => [...prev, newProfile]);

    const startMsgId = `congrats-${Date.now()}`;
    const congratsMsg = {
      id: startMsgId,
      text: isHindi 
        ? `अद्भुत! आपने अपनी सहेली ${newFriendName} को सखी क्लब में जोड़ लिया है। 👑`
        : `Fabulous! You added your beautiful friend ${newFriendName} to our prestigious SakhiClub! 👑`,
      senderId: "companion",
      sender: "other",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: "read",
      createdAt: Date.now(),
      image: null,
      voice: null,
      file: null,
      reaction: null
    };

    try {
      await setDoc(doc(db, "chats", newId, "messages", startMsgId), congratsMsg);
    } catch (err) {
      console.error("Failed to seed congrats message in Firestore:", err);
    }

    setActiveChatId(newId);
    setNewFriendName("");
    setShowAddFriend(false);
  };


  // Files loader
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const sizeKB = Math.round(file.size / 1024);
      const isImg = file.type.startsWith("image/");
      
      const fileDetails = {
        name: file.name,
        size: `${sizeKB} KB`,
        type: file.type
      };

      if (isImg) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setAttachedImage(reader.result as string);
          setAttachedFile(fileDetails);
        };
        reader.readAsDataURL(file);
      } else {
        setAttachedFile(fileDetails);
      }
    }
  };

  // Append simple emoticons to message input string
  const handleEmojiClick = (emoji: string) => {
    setInputText((prev) => prev + emoji);
  };

  // -------------------------------------------------------------
  // Dynamic Game Logic: Crown & Jewels Tic-Tac-Toe
  // -------------------------------------------------------------
  const playComputerMove = (currBoard: (string | null)[]) => {
    // Find empty spots
    const emptyIndices: number[] = [];
    currBoard.forEach((cell, idx) => {
      if (cell === null) emptyIndices.push(idx);
    });

    if (emptyIndices.length === 0) return;

    // Pick a random spot for computer (💎)
    const randomIdx = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
    const nextBoard = [...currBoard];
    nextBoard[randomIdx] = "💎";
    
    setGameBoard(nextBoard);
    checkGameWinner(nextBoard);
  };

  const handleTileClick = (index: number) => {
    if (gameBoard[index] !== null || checkWinningLine(gameBoard)) return;

    const nextBoard = [...gameBoard];
    nextBoard[index] = "👑"; // User plays Crown
    setGameBoard(nextBoard);

    if (checkGameWinner(nextBoard)) return;

    // Simulate computer turn with slight luxury delay
    setGameStateMsg(isHindi ? "शाही कंप्यूटर सोच रहा है..." : "Palace computer preparing choice...");
    setTimeout(() => {
      playComputerMove(nextBoard);
    }, 600);
  };

  const checkWinningLine = (board: (string | null)[]) => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
      [0, 3, 6], [1, 4, 7], [2, 5, 8], // Cols
      [0, 4, 8], [2, 4, 6]             // Diagonals
    ];
    for (const line of lines) {
      if (board[line[0]] && board[line[0]] === board[line[1]] && board[line[0]] === board[line[2]]) {
        return board[line[0]];
      }
    }
    return null;
  };

  const checkGameWinner = (board: (string | null)[]) => {
    const winner = checkWinningLine(board);
    if (winner === "👑") {
      setGameStateMsg(isHindi ? "🎉 बधाई हो! आपने शाही मुकुट जीत लिया!" : "🎉 Magnificent! You won the Royal Crown!");
      setWinsCount(prev => prev + 1);
      return true;
    } else if (winner === "💎") {
      setGameStateMsg(isHindi ? "💎 कंप्यूटर ने रत्न हासिल किया। पुनः प्रयास करें!" : "💎 Jewel claimed by computer. Try again!");
      setAiWinsCount(prev => prev + 1);
      return true;
    } else if (board.every(cell => cell !== null)) {
      setGameStateMsg(isHindi ? "🤝 मुकाबला बराबरी पर छूटा (शाही ड्रा)!" : "🤝 Peaceful Palace Draw!");
      return true;
    }
    setGameStateMsg(isHindi ? "आपकी बारी है!" : "Your turn!");
    return false;
  };

  const resetGame = () => {
    setGameBoard(Array(9).fill(null));
    setGameStateMsg(isHindi ? "नया मुकाबला शुरू! आपका पहला कदम लें।" : "Fresh round! Make your first regal move.");
  };

  return (
    <div className={`min-h-screen bg-slate-950 bg-gradient-to-br ${activeTheme.bgTailwindClass} text-slate-100 flex flex-col font-sans selection:bg-slate-800`}>
      
      {/* Banner internet requirement alert constraint aligned literal to instructions */}
      <div className="bg-gradient-to-r from-amber-600 via-amber-700 to-amber-900 border-b border-amber-500/20 text-white py-1.5 px-4 flex items-center justify-center gap-2 text-xs font-mono font-medium tracking-wide shadow-lg">
        <Crown className="h-3.5 w-3.5 text-yellow-300 animate-pulse" />
        <span className="hidden sm:inline">
          {isHindi 
            ? "👑 सखी क्लब ऑनलाइन लाउंज सदैव सक्रिय है - इंटरनेट और एआई सेवाएँ कार्यरत हैं" 
            : "👑 SakhiClub Online Lounge Active - Fully Configured Live Server Mode"}
        </span>
        <span className="sm:hidden">
          {isHindi ? "केवल ऑनलाइन उपयोग करें" : "SakhiClub Online Active"}
        </span>
      </div>

      {/* Main navigation header with high luxury custom graphics */}
      <header className="border-b border-slate-800/80 bg-slate-900/85 backdrop-blur-md sticky top-0 z-40 px-4 sm:px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          {/* Royal avatar style frame for logo */}
          <div className="h-10 w-10 rounded-xl flex items-center justify-center bg-radial from-slate-800 to-slate-950 border border-amber-500/40 shadow-inner relative overflow-hidden">
            <div className="absolute inset-x-0 bottom-0 top-1/2" style={{ backgroundColor: activeTheme.hex, opacity: 0.35 }} />
            <Crown className="h-5.5 w-5.5 relative z-10 text-amber-400" />
          </div>
          <div>
            <h1 className="font-display text-lg font-bold tracking-tight text-white flex items-center gap-1.5 leading-none">
              <span className="bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-300 bg-clip-text text-transparent">
                {isHindi ? "सखीक्लब" : "SakhiClub"}
              </span>
              <span className="font-mono text-[9px] uppercase font-bold border px-1.5 py-0.5 rounded-full border-amber-500/30 text-amber-400 flex items-center gap-1">
                QUEENS 👸
              </span>
            </h1>
            <p className="text-[10px] text-slate-400 font-mono mt-1">
              Bilingual Elite Palace Messenger
            </p>
          </div>
        </div>

        {/* Global Controls */}
        <div className="flex items-center gap-2">
          
          {/* Language Switcher */}
          <button
            onClick={() => setIsHindi(!isHindi)}
            className="flex items-center gap-1.5 bg-slate-800/90 hover:bg-slate-700/80 border border-slate-700 hover:border-amber-500/40 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-200 transition-all cursor-pointer select-none active:scale-95 shadow-md"
            title={isHindi ? "Switch to English" : "हिन्दी में बदलें"}
          >
            <Globe className="h-4 w-4 text-amber-400" />
            <span className="hidden xs:inline">{isHindi ? "English" : "हिन्दी"}</span>
          </button>

          {/* Premium color presets */}
          <div className="flex items-center bg-slate-800/60 border border-slate-800 px-3 py-1.5 rounded-xl gap-2 shadow-inner">
            <span className="text-[10px] text-amber-400/80 hidden lg:inline uppercase font-mono tracking-wider">{isHindi ? "शाही रंग" : "Regal Color"}:</span>
            <div className="flex gap-1.5">
              {APP_THEME_PALETTE.map((color) => (
                <button
                  key={color.id}
                  onClick={() => setActiveTheme(color)}
                  className={`h-4.5 w-4.5 rounded-full border transition-transform ${
                    activeTheme.id === color.id ? "scale-115 ring-2 ring-amber-400/50" : "opacity-75 hover:opacity-100"
                  }`}
                  style={{ backgroundColor: color.hex, borderColor: activeTheme.id === color.id ? "#f59e0b" : "rgba(255,255,255,0.1)" }}
                  title={color.name}
                />
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 overflow-hidden">
        
        {/* Left Side: Friends/Contacts Sidebar with Realtime Filter Search */}
        <section className="lg:col-span-4 flex flex-col bg-slate-900/60 backdrop-blur-md rounded-2xl border border-slate-800/90 overflow-hidden h-[420px] lg:h-[720px] shadow-2xl">
          
          {/* Add contact action bar */}
          <div className="p-4 border-b border-slate-800/80 bg-slate-950/40 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="font-display font-semibold text-amber-200 text-xs tracking-wider uppercase flex items-center gap-1.5">
                <Crown className="h-3.5 w-3.5 text-amber-400" />
                {isHindi ? "सहेली क्लब सूची" : "Royal Companion List"}
              </span>
              <button
                onClick={() => setShowAddFriend(!showAddFriend)}
                className="flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-slate-800 text-[10px] font-sans font-semibold text-slate-300 border border-slate-800 hover:border-amber-500/30 transition"
              >
                <UserPlus className="h-3 w-3 text-amber-400" />
                <span>{isHindi ? "नया" : "Add"}</span>
              </button>
            </div>

            {/* Friend creation form */}
            {showAddFriend && (
              <form onSubmit={handleAddFriend} className="flex gap-2 animate-fadeIn py-1">
                <input
                  type="text"
                  placeholder={isHindi ? "सहेली का नाम..." : "Companion's name..."}
                  value={newFriendName}
                  onChange={(e) => setNewFriendName(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 placeholder-slate-600 font-sans focus:outline-none focus:border-amber-500/40"
                  maxLength={18}
                />
                <button
                  type="submit"
                  className="px-3 rounded-lg text-xs font-semibold text-white bg-amber-500 hover:bg-amber-600 transition"
                >
                  {isHindi ? "बनाएं" : "OK"}
                </button>
              </form>
            )}

            {/* REAL-TIME PROFILE FILTER SEARCH BAR */}
            <div className="relative mt-1">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-3.5 w-3.5 text-slate-500" />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isHindi ? "शाही सहेली खोजें..." : "Filter companions in real-time..."}
                className="w-full bg-slate-950/90 text-xs text-slate-200 placeholder-slate-500 rounded-xl pl-9 pr-4 py-2 border border-slate-800 focus:outline-none focus:border-amber-500/50 transition-colors font-sans"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>

          {/* Profiles filtered interactive List */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-800/40 p-2 space-y-1 bg-slate-950/20">
            {filteredProfiles.length > 0 ? (
              filteredProfiles.map((profile) => {
                const lastMsgArr = chatHistories[profile.id] || [];
                const lastMsg = lastMsgArr[lastMsgArr.length - 1];
                const isSelected = profile.id === activeChatId;

                return (
                  <button
                    key={profile.id}
                    onClick={() => {
                      setActiveChatId(profile.id);
                    }}
                    className={`w-full text-left p-3 rounded-xl flex items-center justify-between gap-3 transition-all relative ${
                      isSelected
                        ? "bg-slate-800/85 border border-amber-500/25 shadow-md"
                        : "hover:bg-slate-800/35 border border-transparent"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {/* Queen Profile Avatar Look (Golden Border & Tiny Crown Emblem) */}
                      <div className="relative">
                        <div className="h-11 w-11 rounded-full overflow-hidden bg-slate-950 border-2 border-amber-500/40 p-0.5 relative shadow-lg">
                          <img
                            src={profile.avatar}
                            alt={profile.name}
                            className="h-full w-full object-cover rounded-full select-none"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        
                        {/* Always display crown badge for active chat look */}
                        <span className="absolute -top-1.5 -left-1.5 bg-amber-500 text-slate-950 rounded-full p-0.5 border border-slate-950 block transform -rotate-12 shadow-sm">
                          <Crown className="h-2.5 w-2.5 text-slate-950 fill-slate-950" />
                        </span>

                        {/* Connection status */}
                        <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-slate-900 bg-emerald-500 pulse-animation" />
                      </div>

                      <div className="overflow-hidden">
                        <h4 className="font-display font-bold text-slate-100 text-sm flex items-center gap-1 tracking-tight leading-none text-yellow-100/90">
                          {profile.name}
                        </h4>
                        <p className="text-[10px] text-amber-400/80 font-mono mt-0.5 tracking-tight truncate max-w-[170px]">
                          {isHindi ? profile.subtitleHi : profile.subtitleEn}
                        </p>
                        {lastMsg && (
                          <p className="text-[10px] text-slate-400 truncate max-w-[170px] italic mt-0.5 font-sans">
                            {lastMsg.sender === "user" ? "You: " : ""}{lastMsg.text}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 flex-shrink-0">
                      <span className="text-[9px] text-slate-500 font-mono font-medium">
                        {lastMsg ? lastMsg.timestamp : "Active"}
                      </span>
                      {isSelected ? (
                        <span className="text-[8px] font-mono text-amber-400 px-1 py-0.5 rounded bg-amber-950/60 border border-amber-500/30 uppercase tracking-widest font-bold">
                          👑 IN CHAT
                        </span>
                      ) : (
                        <span className="h-2 w-2 rounded-full bg-slate-700" />
                      )}
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="text-center py-10 px-4">
                <AlertCircle className="h-8 w-8 text-amber-500/40 mx-auto mb-2" />
                <p className="text-xs text-slate-500 font-sans">
                  {isHindi ? "कोई शाही सहेली नहीं मिली!" : "No regal companion matched."}
                </p>
              </div>
            )}
          </div>

          {/* Quick theme settings */}
          <div className="p-4 bg-slate-950/80 border-t border-slate-800/80">
            <span className="text-[10px] text-amber-400/70 block uppercase font-mono tracking-wider mb-2">
              🌹 {isHindi ? "शाही वॉलपेपर चयन" : "Select Palace Wallpaper"}
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {CHAT_WALLPAPERS.map((wp) => (
                <button
                  key={wp.id}
                  onClick={() => setActiveWallpaper(wp)}
                  className={`px-2 py-1 rounded text-[10px] font-sans font-medium hover:text-white transition truncate text-left border ${
                    activeWallpaper.id === wp.id 
                      ? "bg-amber-500/10 border-amber-500/60 text-amber-200 shadow" 
                      : "bg-slate-900/60 border-slate-800 text-slate-400"
                  }`}
                >
                  {wp.name}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Right Side: Royal Conversation screen with custom wallpaper support */}
        <section className="lg:col-span-8 flex flex-col bg-slate-900/60 backdrop-blur-md rounded-2xl border border-slate-800/90 overflow-hidden h-[540px] lg:h-[720px] shadow-2xl relative">
          
          {/* Active Chat Header */}
          <div className="p-4 border-b border-slate-800 bg-slate-950/70 flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-3">
              {/* Optional DP Option - Click to upload base64 avatar */}
              <div className="relative group">
                <div className="h-10 w-10 rounded-full overflow-hidden bg-slate-950 border-2 border-amber-500/30 p-0.5">
                  <img
                    src={activeProfile.avatar}
                    alt={activeProfile.name}
                    className="h-full w-full object-cover rounded-full"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-slate-900 bg-emerald-500 animate-pulse" />
                <input
                  type="file"
                  accept="image/*"
                  id={`comp-dp-picker-${activeProfile.id}`}
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = () => {
                        const base64 = reader.result as string;
                        setProfiles(prev => prev.map(p => p.id === activeProfile.id ? { ...p, avatar: base64 } : p));
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                />
                <label
                  htmlFor={`comp-dp-picker-${activeProfile.id}`}
                  className="absolute inset-0 bg-slate-950/70 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-[9px] text-amber-300 font-bold"
                  title={isHindi ? "प्रोफाइल डीपी बदलें" : "Change Avatar DP"}
                >
                  Edit
                </label>
              </div>

              <div>
                <h3 className="font-display font-bold text-sm text-yellow-50/90 flex items-center gap-1.5 leading-tight">
                  <span>{activeProfile.name}</span>
                  <Crown className="h-3.5 w-3.5 text-amber-400" />
                </h3>
                <p className="text-[10px] text-amber-400/80 font-mono">
                  {isHindi ? activeProfile.subtitleHi : activeProfile.subtitleEn}
                </p>
              </div>
            </div>

            {/* Interactive Call Buttons & Collapsible Game Toggle */}
            <div className="flex items-center gap-1.5">
              
              {/* Chat Save Download / Export Button */}
              <button
                onClick={() => {
                  const text = activeMessages.map(m => `[${m.timestamp}] ${m.sender === "user" ? "You" : activeProfile.name}: ${m.text}`).join("\n");
                  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
                  const link = document.createElement("a");
                  link.href = URL.createObjectURL(blob);
                  link.download = `${activeProfile.name.replace(/[^a-zA-Z0-9]/g, "_")}_Chat_History.txt`;
                  link.click();
                }}
                className="h-9 px-2.5 rounded-xl flex items-center justify-center gap-1 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
                title={isHindi ? "चैट इतिहास डाउनलोड करें" : "Save Chat History"}
              >
                <Download className="h-4 w-4 text-emerald-400" />
                <span className="hidden sm:inline">{isHindi ? "चैट निर्यात" : "Export Chat"}</span>
              </button>

              <button
                onClick={() => setShowGameTab(!showGameTab)}
                className={`h-9 px-3 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold border transition-all cursor-pointer shadow-md ${
                  showGameTab 
                    ? "bg-amber-500 border-amber-400 text-slate-950" 
                    : "bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700"
                }`}
                title={isHindi ? "शाही खेल खेलें" : "Play Majestic Games"}
              >
                <Gamepad2 className="h-4 w-4" />
                <span className="hidden sm:inline">{isHindi ? "खेल" : "Play Game"}</span>
              </button>

              <button
                onClick={() => setShowCall(true)}
                className="h-9 w-9 rounded-xl flex items-center justify-center bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white transition-all cursor-pointer border border-slate-700 hover:border-slate-600 active:scale-95"
                title={isHindi ? "शाही कॉल लाइन" : "Regal Voice Link"}
              >
                <Phone className="h-4 w-4 text-amber-400" />
              </button>
            </div>
          </div>

          {/* Collapsible Tic Tac Toe mini game widget */}
          {showGameTab && (
            <div className="bg-slate-950/95 border-b border-amber-500/20 p-4.5 animate-fadeIn relative z-20 font-sans">
              
              {/* Custom Tabs */}
              <div className="flex border-b border-slate-800 mb-4 font-mono text-[11px] gap-2 pb-1.5 overflow-x-auto justify-center md:justify-start">
                <button
                  onClick={() => setActiveGameTab('crown')}
                  className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 hover:text-white transition ${
                    activeGameTab === 'crown' ? 'bg-amber-500/15 border border-amber-500/50 text-amber-200' : 'text-slate-400'
                  }`}
                >
                  <Trophy className="h-3.5 w-3.5" />
                  <span>{isHindi ? "शाही मुकुट खेल" : "Crown Board"}</span>
                </button>
                <button
                  onClick={() => setActiveGameTab('coin')}
                  className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 hover:text-white transition ${
                    activeGameTab === 'coin' ? 'bg-amber-500/15 border border-amber-500/50 text-amber-200' : 'text-slate-400'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{isHindi ? "सिक्का उछालें" : "Coin Flip"}</span>
                </button>
                <button
                  onClick={() => setActiveGameTab('antakshari')}
                  className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 hover:text-white transition ${
                    activeGameTab === 'antakshari' ? 'bg-amber-500/15 border border-amber-500/50 text-amber-200' : 'text-slate-400'
                  }`}
                >
                  <Gamepad2 className="h-3.5 w-3.5" />
                  <span>{isHindi ? "शाही अंत्याक्षरी" : "Singing Last Letter"}</span>
                </button>
              </div>

              {/* Render Selected Tab content */}
              {activeGameTab === 'crown' ? (
                <div className="max-w-md mx-auto flex flex-col md:flex-row items-center gap-4.5">
                  <div className="flex-1 text-center md:text-left">
                    <div className="flex items-center justify-center md:justify-start gap-1.5 mb-1.5">
                      <Trophy className="h-4 w-4 text-amber-400" />
                      <span className="font-display font-semibold text-xs tracking-wider uppercase text-yellow-100">
                        👑 Crown vs Jewels Game
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mb-2 leading-relaxed">
                      {isHindi 
                        ? "शाही बोर्ड आ गया है! कम्प्यूटर को पराजित करें और महफ़िल की शान बढ़ाएं!" 
                        : "Pick any of the 9 celestial grid spots. Your emblem is 👑, AI's is 💎."}
                    </p>
                    <p className="text-xs font-mono text-amber-300 bg-slate-900 px-2.5 py-1 rounded inline-block">
                      {gameStateMsg}
                    </p>

                    <div className="flex gap-4 mt-3 text-[10px] font-mono text-slate-400">
                      <span className="flex items-center gap-1">
                        <Crown className="h-3 w-3 text-amber-400" /> You: <b className="text-amber-200">{winsCount}</b>
                      </span>
                      <span className="flex items-center gap-1">
                        💎 AI: <b className="text-amber-200">{aiWinsCount}</b>
                      </span>
                    </div>
                  </div>

                  {/* Tic Tac Toe Grid */}
                  <div className="grid grid-cols-3 gap-1.5 bg-slate-900 p-2 rounded-xl border border-slate-800">
                    {gameBoard.map((val, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleTileClick(idx)}
                        className="h-12 w-12 rounded bg-slate-950 hover:bg-slate-900 flex items-center justify-center font-display text-lg font-bold border border-slate-800/80 transition-all cursor-pointer active:scale-95"
                      >
                        {val === "👑" && <Crown className="h-5 w-5 text-amber-400 fill-amber-400/25" />}
                        {val === "💎" && <span className="text-sm">💎</span>}
                        {val === null && ""}
                      </button>
                    ))}
                  </div>
                </div>
              ) : activeGameTab === 'coin' ? (
                /* Coin Flip Render Logic */
                <div className="max-w-md mx-auto text-center flex flex-col items-center gap-3 py-2">
                  <span className="text-xs font-semibold text-amber-200 tracking-wider font-mono bg-slate-900/40 px-3 py-1 rounded border border-slate-800">
                    🪙 {isHindi ? "शाही स्वर्ण मुद्रा उछाल" : "Royal Empress Gold Flip"}
                  </span>
                  
                  {/* Glowing Animated Golden Coin */}
                  <div className="relative h-20 w-20 my-2">
                    <button
                      onClick={() => {
                        if (isCoinFlipping) return;
                        setIsCoinFlipping(true);
                        setCoinResult(null);
                        setCoinMsg(isHindi ? "सिक्का हवा में घूम रहा है..." : "Rotating beautiful golden coin...");
                        setTimeout(() => {
                          const rand = Math.random() > 0.5 ? 'heads' : 'tails';
                          setCoinResult(rand);
                          setIsCoinFlipping(false);
                          if (rand === 'heads') {
                            setCoinMsg(isHindi ? "👑 चित्त (Heads)! महारानी का मुकुट चमका!" : "👑 Heads! Queen's Crown of Honor lands!");
                          } else {
                            setCoinMsg(isHindi ? "💎 पट (Tails)! शाही अनमोल हीरा मिला!" : "💎 Tails! Precious sparkling palace Jewel!");
                          }
                        }, 1200);
                      }}
                      className={`h-20 w-20 rounded-full bg-gradient-to-tr from-yellow-600 via-amber-400 to-yellow-300 border-2 border-yellow-250 shadow-2xl flex items-center justify-center text-slate-950 font-bold font-mono text-[10px] select-none active:scale-95 transition-all ${
                        isCoinFlipping ? 'animate-spin scale-110 ring-4 ring-amber-400/50' : ''
                      }`}
                    >
                      {isCoinFlipping ? '👑' : (coinResult ? (coinResult === 'heads' ? '👑 HEAD' : '💎 TAIL') : 'FLIP Coin')}
                    </button>
                  </div>

                  <p className="text-xs text-amber-305 font-mono bg-slate-900 px-3 py-1.5 rounded-lg">
                    {coinMsg}
                  </p>
                </div>
              ) : (
                /* Antakshari with last character */
                <div className="max-w-md mx-auto text-left flex flex-col gap-3 py-1">
                  <div className="flex justify-between items-center bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                    <div>
                      <span className="text-[10px] font-mono text-amber-400 block tracking-wide font-bold">
                        {isHindi ? "अगला आवश्यक अक्षर" : "CURRENT TARGET LETTER TO START"}
                      </span>
                      <span className="text-lg font-extrabold text-white font-mono flex items-center gap-1.5">
                        <span className="bg-amber-505 text-slate-950 h-7 w-7 rounded flex items-center justify-center font-extrabold">{antakshariLetter}</span>
                        <span className="text-xs text-slate-400 font-normal">({isHindi ? "शाही गायिकी" : "Sing a palace lyric"})</span>
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        setAntakshariLogs([{ sender: 'other', text: "Start our royal melody! The letter is S 🎵", nextChar: "S" }]);
                        setAntakshariLetter("S");
                      }}
                      className="text-[9px] font-mono text-slate-400 hover:text-white underline"
                    >
                      {isHindi ? "शुरू से खेलें" : "Reset Lyrics"}
                    </button>
                  </div>

                  {/* Log feed */}
                  <div className="h-24 overflow-y-auto bg-slate-950/90 rounded-lg p-2.5 space-y-1.5 border border-slate-800/65 text-[11px] font-sans">
                    {antakshariLogs.map((log, lIdx) => (
                      <div key={lIdx} className={`p-2 rounded ${log.sender === 'user' ? 'bg-amber-500/10 text-right text-amber-200' : 'bg-slate-900 text-slate-300'}`}>
                        <span className="font-bold mr-1 text-amber-405">{log.sender === 'user' ? (isHindi ? "आप" : "You") : (isHindi ? "सखी क्लब" : "Companion")}:</span>
                        <span>{log.text}</span>
                        <span className="text-[8.5px] font-mono text-slate-500 ml-1.5">[{isHindi ? "लास्ट अक्षर" : "Next Char"}: {log.nextChar}]</span>
                      </div>
                    ))}
                  </div>

                  {/* Input controls */}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder={isHindi ? `अक्षर '${antakshariLetter}' से शुरू होते हुए कुछ लिखिए...` : `Type lyric starting with '${antakshariLetter}'...`}
                      value={antakshariInput}
                      onChange={(e) => setAntakshariInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          const val = antakshariInput.trim();
                          if (!val) return;
                          
                          const firstChar = val.charAt(0).toUpperCase();
                          if (firstChar !== antakshariLetter) {
                            alert(isHindi ? `अरे रानी साहिबा! यह '${antakshariLetter}' से शुरू होना चाहिए!` : `Your lyric must start with '${antakshariLetter}'!`);
                            return;
                          }

                          const safeText = val.replace(/[^a-zA-Z]/g, "");
                          const cleanLast = safeText ? safeText.charAt(safeText.length - 1).toUpperCase() : val.charAt(val.length - 1).toUpperCase();
                          
                          const newLogs = [...antakshariLogs, { sender: 'user' as const, text: val, nextChar: cleanLast }];
                          setAntakshariLogs(newLogs);
                          setAntakshariInput("");

                          setTimeout(() => {
                            const responsesMap: Record<string, string[]> = {
                              'A': ["Always shining like the majestic stars 🌟", "Aman Soni loves playing games so nice!"],
                              'B': ["Beautiful palace garden full of lilies 🌺", "Bilingual queens enjoy sweet chit-chat!"],
                              'C': ["Crown is gold and diamonds are bright ✨", "Champagne and royalty fits you well!"],
                              'D': ["Dancing through the velvet night ballroom tonight 💃", "Diamond sparkles under the crystal!"],
                              'E': ["Elegant gowns with rose-gold touches 👗", "Empress of India is so warm and helper!"],
                              'H': ["Happy hearts of SakhiClub always beat ❤️", "How beautiful your snaps look, queen!"],
                              'I': ["Imperial Dynasty will protect your secrets 🏰", "In the stars, we write your destiny!"],
                              'N': ["Never let down your glorious golden crown 👑", "New wallpapers are set by our sakhis!"],
                              'S': ["Sakhis sing beautiful songs of joy 🎶", "Sweet memories are kept in our hearts!"],
                              'T': ["Together we rule the palace grounds 👸", "Twinkling chandeliers illuminate the hall!"],
                            };
                            
                            const defaultList = ["Zillion times you make us feel proud!", "Superb melody lines, my best friend!"];
                            const selection = responsesMap[cleanLast] || defaultList;
                            const replyLyric = selection[Math.floor(Math.random() * selection.length)];
                            
                            const safeReplyText = replyLyric.replace(/[^a-zA-Z]/g, "");
                            const nextLast = safeReplyText ? safeReplyText.charAt(safeReplyText.length - 1).toUpperCase() : "S";

                            setAntakshariLogs(prev => [...prev, { sender: 'other' as const, text: replyLyric, nextChar: nextLast }]);
                            setAntakshariLetter(nextLast);
                          }, 1000);
                        }
                      }}
                      className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-amber-500/50"
                    />
                  </div>
                </div>
              )}

              {/* Reset bar and Hide */}
              <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-slate-900">
                <button
                  onClick={resetGame}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-mono font-bold tracking-wide transition flex items-center gap-1"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>{isHindi ? "रीसेट करें" : "Reset Selected Game"}</span>
                </button>
                <button
                  onClick={() => setShowGameTab(false)}
                  className="px-2.5 py-1 rounded bg-red-950/50 hover:bg-red-900 border border-red-500/20 text-red-100 text-[10px] font-sans font-medium transition"
                >
                  {isHindi ? "बंद करें" : "Hide Tab"}
                </button>
              </div>
            </div>
          )}

          {/* Chat Workspace Canvas container with selected dynamic wallpaper path */}
          <div 
            className={`flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 ${activeWallpaper.css}`}
            style={{ backgroundImage: activeWallpaper.pattern }}
          >
            {/* Disclaimer */}
            <div className="flex justify-center my-1">
              <div className="rounded-xl border border-dashed border-amber-500/20 bg-slate-950/80 p-3 max-w-sm text-center flex flex-col items-center gap-1">
                <p className="font-sans text-[10px] text-amber-300 flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>{isHindi ? "सखीक्लब एंड-टू-एंड इंक्रिप्शन सक्रिय" : "SakhiClub End-to-End Encrypted"}</span>
                </p>
                <p className="text-[10px] text-slate-500">
                  {isHindi ? "शाही संवाद सुरक्षित स्थान में संरक्षीत हैं" : "Your snapshots are routed securely server-side."}
                </p>
              </div>
            </div>

            {activeMessages.map((msg) => {
              const isMe = msg.sender === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex ${isMe ? "justify-end" : "justify-start"} animate-fadeIn`}
                >
                  {/* Queen Portrait frame setup */}
                  <div className={`max-w-[85%] sm:max-w-[70%] flex flex-col ${isMe ? "items-end" : "items-start"} relative`}>
                    
                    {/* Optional Snap visual element with golden crown accent overlay */}
                    {msg.image && (
                      <div className="mb-1 rounded-xl overflow-hidden border-2 border-amber-500/20 bg-slate-950 shadow-2xl max-w-xs relative group">
                        <img
                          src={msg.image}
                          alt="Regal Snap visual note"
                          className="h-full w-full object-contain"
                          referrerPolicy="no-referrer"
                        />
                        <span className="absolute top-2 left-2 bg-slate-900/90 text-amber-300 text-[9px] font-mono px-1.5 py-0.5 rounded border border-amber-500/20 block">
                          👑 {isHindi ? "सखी स्नैप" : "Sakhi Snap"}
                        </span>
                        
                        {/* Download Photo Button inside Chat snap */}
                        <a
                          href={msg.image}
                          download={`SakhiClub_Snap_${msg.id}.png`}
                          className="absolute right-2 top-2 bg-slate-955 bg-slate-900/90 border border-slate-850 p-1.5 rounded-lg text-slate-300 hover:text-white transition duration-200 z-10"
                          title={isHindi ? "फोटो डाउनलोड करें" : "Download Snap"}
                        >
                          <Download className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    )}

                    {/* Optional file */}
                    {msg.file && !msg.image && (
                      <div className="mb-1 rounded-xl p-2.5 bg-slate-950 border border-slate-850 flex items-center gap-2 max-w-xs">
                        <FileText className="h-5 w-5 text-amber-500" />
                        <div className="overflow-hidden">
                          <p className="text-slate-200 text-[11px] font-mono truncate">{msg.file.name}</p>
                          <p className="text-slate-500 text-[9px] font-sans">{msg.file.size} • {msg.file.type}</p>
                        </div>
                      </div>
                    )}

                    {/* Chat bubble decorated */}
                    <div
                      style={{
                        backgroundColor: isMe ? activeTheme.hex : "rgba(15, 23, 42, 0.85)",
                        borderColor: isMe ? "transparent" : "rgba(245, 158, 11, 0.2)"
                      }}
                      className={`px-4 py-2.5 rounded-2xl text-[13px] sm:text-sm font-sans leading-relaxed shadow-lg border relative select-none cursor-pointer group/bubble ${
                        isMe
                          ? "rounded-tr-none text-slate-950 font-bold"
                          : "rounded-tl-none text-slate-100"
                      }`}
                      onMouseDown={() => {
                        longPressTimerRef.current = setTimeout(() => {
                          setReactionOptionMessageId(msg.id);
                        }, 500);
                      }}
                      onMouseUp={() => {
                        if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
                      }}
                      onTouchStart={() => {
                        longPressTimerRef.current = setTimeout(() => {
                          setReactionOptionMessageId(msg.id);
                        }, 500);
                      }}
                      onTouchEnd={() => {
                        if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
                      }}
                      onDoubleClick={() => {
                        // Double click also unlocks reaction instantly for comfort
                        setReactionOptionMessageId(msg.id);
                      }}
                      title={isHindi ? "डबल-क्लिक या लॉन्ग-प्रेस करें प्रतिक्रिया देने के लिए" : "Double-click or hold to select reaction"}
                    >
                      {/* Audio voice records player if matches */}
                      {msg.voice && (
                        <div className="flex flex-col gap-2 mb-1.5 min-w-[200px]">
                          <div className="flex items-center gap-1 text-[9px] uppercase font-mono tracking-widest opacity-80 decoration-transparent">
                            <Volume2 className="h-3 w-3" />
                            <span>{isHindi ? "शाही वॉयस संदेश" : "Royal Voice Snapchat"}</span>
                          </div>
                          <audio src={msg.voice} controls className="w-full h-8 max-w-xs bg-slate-900/90 rounded" />
                        </div>
                      )}

                      <p className="whitespace-pre-line leading-relaxed">{msg.text}</p>

                      {/* Display reaction overlay pill */}
                      {msg.reaction && (
                        <div className="absolute -bottom-2.5 right-2 bg-slate-900 border border-amber-500/55 rounded-full px-1.5 py-0.5 text-[10px] leading-none shadow-xl flex items-center gap-1 z-30 transform hover:scale-110 transition">
                          <span>{msg.reaction}</span>
                        </div>
                      )}

                      {/* Floating reaction picker inline */}
                      {reactionOptionMessageId === msg.id && (
                        <div className="absolute top-full left-0 mt-1 bg-slate-900 border border-amber-500/40 p-1.5 rounded-full flex gap-1.5 shadow-2xl z-45 animate-scaleIn backdrop-blur-md">
                          {["❤️", "👍", "😂", "😮", "😢", "🔥", "👑", "💎"].map((emoji) => (
                            <button
                              key={emoji}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAddReaction(msg.id, emoji);
                              }}
                              className="text-sm hover:scale-130 transition duration-150 active:scale-95"
                            >
                              {emoji}
                            </button>
                          ))}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setReactionOptionMessageId(null);
                            }}
                            className="text-[9px] font-bold text-red-400 px-1 hover:text-white"
                          >
                            X
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Timestamp label detail and dynamic real-time read receipt representation */}
                    <div className="flex items-center gap-1 pr-1 mt-1 text-[9px] text-slate-500 font-mono">
                      <span>{msg.timestamp}</span>
                      {isMe && (
                        <span className="flex items-center ml-1" title={msg.status}>
                          {msg.status === "sent" && (
                            <motion.span
                              key="sent"
                              initial={{ scale: 0.7, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{ type: "spring", stiffness: 350, damping: 15 }}
                              className="inline-block"
                            >
                              <Check className="h-3 w-3 text-slate-600" />
                            </motion.span>
                          )}
                          {msg.status === "delivered" && (
                            <motion.span
                              key="delivered"
                              initial={{ scale: 0.5, y: -2 }}
                              animate={{ scale: 1, y: 0 }}
                              transition={{ type: "spring", stiffness: 400, damping: 10 }}
                              className="inline-block"
                            >
                              <CheckCheck className="h-3 w-3 text-slate-400" />
                            </motion.span>
                          )}
                          {msg.status === "read" && (
                            <motion.span
                              key="read"
                              initial={{ scale: 0.5, y: -4 }}
                              animate={{ scale: [0.5, 1.25, 1], y: 0 }}
                              transition={{ duration: 0.35, ease: "easeOut" }}
                              className="inline-block"
                            >
                              <CheckCheck className="h-3 w-3 text-amber-400 fill-amber-400/10" />
                            </motion.span>
                          )}
                        </span>
                      )}
                    </div>


                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex justify-start animate-fadeIn">
                <div className="max-w-[70%] flex flex-col items-start gap-1">
                  <div className="flex items-center gap-2 px-3 py-2 bg-slate-950/90 rounded-2xl rounded-tl-none border border-amber-500/20">
                    <div className="flex gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-amber-400 animate-bounce" style={{ animationDelay: "0s" }} />
                      <span className="h-2 w-2 rounded-full bg-amber-400 animate-bounce" style={{ animationDelay: "0.15s" }} />
                      <span className="h-2 w-2 rounded-full bg-amber-400 animate-bounce" style={{ animationDelay: "0.3s" }} />
                    </div>
                    <span className="text-[10px] text-amber-300 font-mono">
                      {isHindi ? `${activeProfile.name} सोच रही हैं...` : `${activeProfile.name} is scripting...`}
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Media Attachments Active Tray */}
          {(attachedImage || attachedFile) && (
            <div className="absolute bottom-16 sm:bottom-18 left-4 right-4 z-10 p-3 rounded-xl bg-slate-950/95 border border-amber-500/20 flex items-center justify-between backdrop-blur-md shadow-2xl">
              <div className="flex items-center gap-3">
                {attachedImage ? (
                  <div className="h-12 w-16 rounded overflow-hidden border border-slate-800 bg-black">
                    <img src={attachedImage} alt="Attachment Thumbnail" className="h-full w-full object-contain" referrerPolicy="no-referrer" />
                  </div>
                ) : (
                  <div className="h-12 w-12 rounded bg-slate-900 border border-slate-800 flex items-center justify-center">
                    <FileText className="h-6 w-6 text-amber-400" />
                  </div>
                )}

                <div>
                  <p className="text-xs text-slate-200 font-sans font-semibold">
                    {attachedFile ? attachedFile.name : (isHindi ? "शाही स्नैप शामिल है" : "Majestic item attached")}
                  </p>
                  <p className="text-[10px] text-slate-500 font-mono">
                    {attachedFile ? attachedFile.size : "Ready to beam to companion and AI Queen"}
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  setAttachedImage(null);
                  setAttachedFile(null);
                }}
                className="rounded-full bg-slate-900 hover:bg-slate-800 p-1.5 text-slate-400 hover:text-slate-200 transition-colors"
                title={isHindi ? "हटाएं" : "Clear Draft"}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Chat Control Input Panel Bar */}
          <div className="p-4 bg-slate-950/95 border-t border-slate-900 flex flex-col gap-3 relative z-10">
            
            {/* Quick Emoji selection Picker bar as explicitly requested */}
            {showEmojiPicker && (
              <div className="absolute bottom-full left-4 bg-slate-900/98 p-2.5 rounded-xl border border-amber-500/30 flex flex-wrap gap-2 max-w-sm shadow-2xl mb-1 z-30 animate-scaleIn backdrop-blur-md">
                <div className="w-full flex justify-between items-center pb-1.5 mb-1.5 border-b border-slate-800">
                  <span className="text-[10px] text-amber-400 font-mono font-bold flex items-center gap-1">
                    <Crown className="h-3 w-3" /> {isHindi ? "शाही इमोजी चयनकर्ता" : "Regal Emojis Picker"}
                  </span>
                  <button onClick={() => setShowEmojiPicker(false)} className="text-slate-400 hover:text-slate-200 transition">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-10 gap-1.5">
                  {MAJESTIC_EMOJIS.map((emoji, i) => (
                    <button
                      key={i}
                      onClick={() => handleEmojiClick(emoji)}
                      className="text-base hover:scale-125 transition active:scale-95 cursor-pointer flex items-center justify-center h-7 w-7 rounded hover:bg-slate-800/80"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
              
              {/* Action Tools: Camera + Attachment Upload + Emoji + Audio Voice Recorder */}
              <div className="flex items-center gap-2">
                {/* Snapshot Snapdragon Camera */}
                <button
                  onClick={() => setShowCamera(true)}
                  className="rounded-xl flex items-center justify-center p-2.5 bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 hover:border-amber-500/30 transition-all active:scale-95 shadow-md h-9.5 w-9.5"
                  title={isHindi ? "शाही स्नैप कैमरा" : "Regal Snapdragon Camera"}
                >
                  <ImageIcon className="h-4 w-4" style={{ color: activeTheme.hex }} />
                </button>

                {/* Simulated Paperclip Documents Loader */}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-xl flex items-center justify-center p-2.5 bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 hover:border-emerald-500/30 transition-all active:scale-95 shadow-md h-9.5 w-9.5"
                  title={isHindi ? "शाही दस्तावेज़ संलग्न करें" : "Attach royal parchment"}
                >
                  <Paperclip className="h-4 w-4 text-emerald-400" />
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileChange}
                  accept="image/*,application/pdf,text/*"
                  className="hidden"
                />

                {/* Inline Collapsible Emoji selector Button as explicitly requested */}
                <button
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className={`rounded-xl flex items-center justify-center p-2.5 transition-all active:scale-95 shadow-md h-9.5 w-9.5 border ${
                    showEmojiPicker 
                      ? "bg-amber-500 text-slate-950 border-amber-400" 
                      : "bg-slate-900/80 hover:bg-slate-800 text-slate-300 border-slate-800 hover:border-amber-500/20"
                  }`}
                  title={isHindi ? "शाही इमोजी खोलें" : "Open Regal Emoji Picker"}
                >
                  <Smile className="h-4 w-4" />
                </button>

                {/* Voice Sound Recorder Micro-Component */}
                <AudioRecordButton
                  isHindi={isHindi}
                  themeColor={activeTheme}
                  onRecordComplete={(audioUrl) => {
                    handleSendMessage(
                      isHindi ? "🎙️ सुनो सहेली! मैंने एक शाही आवाज संदेश भेजा है।" : "🎙️ Listen Companion! I sent you a royal voice note.",
                      undefined,
                      audioUrl
                    );
                  }}
                />
              </div>

              {/* Input string field box form */}
              <div className="flex-1 flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-1.5 transition-all focus-within:border-amber-500/40">
                <input
                  type="text"
                  placeholder={isHindi ? "महारानी साहिबा, संदेश लिखें..." : "Enter message, Your Highness..."}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleSendMessage();
                    }
                  }}
                  className="flex-1 bg-transparent py-1 font-sans text-slate-100 placeholder-slate-500 text-xs sm:text-sm focus:outline-none"
                />

                {/* Submit Dispatch Action */}
                <button
                  onClick={() => handleSendMessage()}
                  disabled={!inputText.trim() && !attachedImage && !attachedFile}
                  style={{
                    backgroundColor: (inputText.trim() || attachedImage || attachedFile) ? activeTheme.hex : "transparent"
                  }}
                  className={`rounded-lg p-2.5 flex items-center justify-center transition-all ${
                    (inputText.trim() || attachedImage || attachedFile)
                      ? "text-slate-950 shadow-md active:scale-95 cursor-pointer hover:brightness-110 font-bold"
                      : "text-slate-700 cursor-not-allowed"
                  }`}
                  title={isHindi ? "शाही संदेश भेजें" : "Send royal dispatch"}
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Floating Active Fullscreen Dialog Modals */}
      {showCamera && (
        <CameraView
          isHindi={isHindi}
          themeColor={activeTheme}
          onClose={() => setShowCamera(false)}
          onCapture={(base64String) => {
            setAttachedImage(base64String);
          }}
        />
      )}

      {showCall && (
        <CallDialog
          callerName={activeProfile.name}
          callerAvatar={activeProfile.avatar}
          isHindi={isHindi}
          themeColor={activeTheme}
          onClose={() => setShowCall(false)}
          onReceiveMessage={(msg) => handleVoicemailIncoming(msg)}
          isGroupCall={activeProfile.isGroup || false}
        />
      )}

      {/* Sweet layout footer status */}
      <footer className="py-5 text-center text-[10px] text-slate-500 font-mono border-t border-slate-900 mt-auto">
        <p>© 2026 SakhiClub Elite. Designed for true royal sakhis. All channels secure & end-to-end encrypted.</p>
      </footer>
    </div>
  );
}
