// AUTO-PORTED from the host's original single-file AI Workspace
// (AI ML CYBER.html) — 72 curated, free platforms across 5 categories.

export interface WorkspaceCard {
  name: string;
  tag: string;
  url: string;
  color: string;
}

export interface WorkspaceCategory {
  id: string;
  label: string;
  cards: WorkspaceCard[];
}

export const WORKSPACE_CATEGORIES: WorkspaceCategory[] = [
  {
    "id": "google",
    "label": "Google & Gemini",
    "cards": [
      {
        "name": "Google Gemini App",
        "tag": "Multimodal Chat & Skills",
        "url": "https://gemini.google.com/",
        "color": "#4285F4"
      },
      {
        "name": "Google AI Studio",
        "tag": "Gemini 4 & API Console",
        "url": "https://aistudio.google.com/",
        "color": "#2563EB"
      },
      {
        "name": "Gemini Latest Models Docs",
        "tag": "Gemini 4 Carbon/Neon/H2",
        "url": "https://aistudio.google.com/docs/latest-model",
        "color": "#6366F1"
      },
      {
        "name": "Google Antigravity",
        "tag": "Agentic Coding IDE",
        "url": "https://antigravity.google/",
        "color": "#3A9CF8"
      },
      {
        "name": "Google Stitch",
        "tag": "UI/UX Prototyping",
        "url": "https://stitch.withgoogle.com/",
        "color": "#9333EA"
      },
      {
        "name": "Google Flow",
        "tag": "Veo Video & Image Studio",
        "url": "https://labs.google/fx/tools/flow",
        "color": "#F59E0B"
      },
      {
        "name": "Google Flow Music",
        "tag": "Lyria Music Generation",
        "url": "https://labs.google/fx/tools/music-fx",
        "color": "#EC4899"
      },
      {
        "name": "ImageFX",
        "tag": "Imagen Image Studio",
        "url": "https://labs.google/fx/tools/image-fx",
        "color": "#06B6D4"
      },
      {
        "name": "Google Pomelli",
        "tag": "Brand Kit & Ads",
        "url": "https://labs.google/pomelli",
        "color": "#F43F5E"
      },
      {
        "name": "Gemini Notebook (NotebookLM)",
        "tag": "Source-Grounded Research",
        "url": "https://notebooklm.google.com/",
        "color": "#14B8A6"
      },
      {
        "name": "Illuminate",
        "tag": "Paper-to-Audio",
        "url": "https://illuminate.google.com/",
        "color": "#A78BFA"
      },
      {
        "name": "Disco (GenTabs)",
        "tag": "Browser Tab Apps",
        "url": "https://labs.google/disco",
        "color": "#0EA5E9"
      },
      {
        "name": "Search Labs (AI Mode)",
        "tag": "Experimental AI Search",
        "url": "https://labs.google.com/search",
        "color": "#0284C7"
      },
      {
        "name": "Google Labs Hub",
        "tag": "All Live Labs Experiments",
        "url": "https://labs.google/",
        "color": "#475569"
      },
      {
        "name": "Google Colab",
        "tag": "Free Cloud GPU Notebooks",
        "url": "https://colab.research.google.com/",
        "color": "#F9AB00"
      },
      {
        "name": "Kaggle",
        "tag": "ML Datasets & Competitions",
        "url": "https://www.kaggle.com/",
        "color": "#20BEFF"
      }
    ]
  },
  {
    "id": "learning",
    "label": "Learning & YouTube",
    "cards": [
      {
        "name": "GeeksforGeeks Portal",
        "tag": "DSA, CS & Coding Tutorials",
        "url": "https://www.geeksforgeeks.org/",
        "color": "#2F8D46"
      },
      {
        "name": "GeeksforGeeks Practice",
        "tag": "DSA Coding Problems & POTD",
        "url": "https://www.geeksforgeeks.org/explore",
        "color": "#65A30D"
      },
      {
        "name": "GeeksforGeeks YouTube",
        "tag": "DSA, Java, Python & Interviews",
        "url": "https://www.youtube.com/@GeeksforGeeksVideos",
        "color": "#FF0000"
      },
      {
        "name": "GeeksforGeeks ML & AI",
        "tag": "ML & Data Science Guides",
        "url": "https://www.geeksforgeeks.org/machine-learning/machine-learning/",
        "color": "#0D9488"
      },
      {
        "name": "DeepLearning.AI (Andrew Ng)",
        "tag": "ML & AI Specialization Videos",
        "url": "https://www.youtube.com/@Deeplearningai",
        "color": "#F43F5E"
      },
      {
        "name": "Andrej Karpathy YouTube",
        "tag": "Neural Nets & LLMs From Scratch",
        "url": "https://www.youtube.com/@AndrejKarpathy",
        "color": "#9333EA"
      },
      {
        "name": "3Blue1Brown YouTube",
        "tag": "Visual Math & Neural Networks",
        "url": "https://www.youtube.com/@3blue1brown",
        "color": "#06B6D4"
      },
      {
        "name": "freeCodeCamp YouTube",
        "tag": "Full CS, AI & Dev Courses",
        "url": "https://www.youtube.com/@freecodecamp",
        "color": "#3B82F6"
      },
      {
        "name": "Harvard CS50",
        "tag": "CS, Python, AI & Cybersecurity",
        "url": "https://cs50.harvard.edu/",
        "color": "#A51C30"
      },
      {
        "name": "LeetCode",
        "tag": "Algorithms & Interview Prep",
        "url": "https://leetcode.com/",
        "color": "#F59E0B"
      },
      {
        "name": "NetworkChuck YouTube",
        "tag": "Networking, Linux & Cyber Labs",
        "url": "https://www.youtube.com/@NetworkChuck",
        "color": "#0EA5E9"
      },
      {
        "name": "John Hammond YouTube",
        "tag": "Malware Analysis & CTFs",
        "url": "https://www.youtube.com/@_JohnHammond",
        "color": "#475569"
      },
      {
        "name": "PortSwigger Web Security",
        "tag": "Free Web Pentesting Labs",
        "url": "https://portswigger.net/web-security",
        "color": "#EA580C"
      },
      {
        "name": "TryHackMe",
        "tag": "Guided Cybersecurity Rooms",
        "url": "https://tryhackme.com/",
        "color": "#DC2626"
      },
      {
        "name": "Hack The Box Academy",
        "tag": "Hands-On Pentesting Modules",
        "url": "https://academy.hackthebox.com/",
        "color": "#9FEF00"
      }
    ]
  },
  {
    "id": "agents",
    "label": "AI Agents & APIs",
    "cards": [
      {
        "name": "Gemini Skills (Official)",
        "tag": "Official Gemini Agent Skills",
        "url": "https://github.com/google-gemini/gemini-skills",
        "color": "#4285F4"
      },
      {
        "name": "Google ADK (Python)",
        "tag": "Code-First Agent Framework",
        "url": "https://github.com/google/adk-python",
        "color": "#2563EB"
      },
      {
        "name": "Claude Code",
        "tag": "Terminal Coding Agent",
        "url": "https://github.com/anthropics/claude-code",
        "color": "#D97757"
      },
      {
        "name": "Anthropic Skills",
        "tag": "Agent Skill Specifications",
        "url": "https://github.com/anthropics/skills",
        "color": "#F43F5E"
      },
      {
        "name": "MCP Servers (Official)",
        "tag": "Model Context Protocol Tools",
        "url": "https://github.com/modelcontextprotocol/servers",
        "color": "#10B981"
      },
      {
        "name": "OpenClaw",
        "tag": "Local Personal AI Assistant",
        "url": "https://github.com/openclaw/openclaw",
        "color": "#DC2626"
      },
      {
        "name": "LangGraph",
        "tag": "Stateful Multi-Agent Graphs",
        "url": "https://github.com/langchain-ai/langgraph",
        "color": "#0D9488"
      },
      {
        "name": "CrewAI",
        "tag": "Collaborative Agent Crews",
        "url": "https://github.com/crewAIInc/crewAI",
        "color": "#E11D48"
      },
      {
        "name": "Pydantic AI",
        "tag": "Type-Safe Python Agents",
        "url": "https://github.com/pydantic/pydantic-ai",
        "color": "#DB2777"
      },
      {
        "name": "Browser-Use",
        "tag": "Autonomous Web Agents",
        "url": "https://github.com/browser-use/browser-use",
        "color": "#0EA5E9"
      },
      {
        "name": "n8n",
        "tag": "Visual Workflow Automation",
        "url": "https://github.com/n8n-io/n8n",
        "color": "#EA580C"
      },
      {
        "name": "Dify",
        "tag": "Agent & RAG App Platform",
        "url": "https://github.com/langgenius/dify",
        "color": "#6366F1"
      },
      {
        "name": "OmniRoute",
        "tag": "Free-Tier Multi-Key Proxy",
        "url": "https://github.com/diegosouzapw/OmniRoute",
        "color": "#059669"
      },
      {
        "name": "LiteLLM",
        "tag": "100+ LLM Unified Gateway",
        "url": "https://github.com/BerriAI/litellm",
        "color": "#7C3AED"
      },
      {
        "name": "Ollama",
        "tag": "Local Offline LLM Runner",
        "url": "https://github.com/ollama/ollama",
        "color": "#475569"
      }
    ]
  },
  {
    "id": "ml",
    "label": "Machine Learning",
    "cards": [
      {
        "name": "PyTorch",
        "tag": "Deep Learning Framework",
        "url": "https://github.com/pytorch/pytorch",
        "color": "#EE4C2C"
      },
      {
        "name": "scikit-learn",
        "tag": "Classical ML & Tabular Data",
        "url": "https://github.com/scikit-learn/scikit-learn",
        "color": "#F7931E"
      },
      {
        "name": "Hugging Face Transformers",
        "tag": "Pretrained SOTA Models",
        "url": "https://github.com/huggingface/transformers",
        "color": "#FFD21E"
      },
      {
        "name": "nanochat (Karpathy)",
        "tag": "Train LLMs From Scratch",
        "url": "https://github.com/karpathy/nanochat",
        "color": "#9333EA"
      },
      {
        "name": "Ultralytics YOLO",
        "tag": "Real-Time Object Detection",
        "url": "https://github.com/ultralytics/ultralytics",
        "color": "#3B82F6"
      },
      {
        "name": "XGBoost",
        "tag": "Gradient Boosted Trees",
        "url": "https://github.com/dmlc/xgboost",
        "color": "#06B6D4"
      },
      {
        "name": "LightGBM",
        "tag": "Fast Gradient Boosting",
        "url": "https://github.com/microsoft/LightGBM",
        "color": "#10B981"
      },
      {
        "name": "Unsloth",
        "tag": "2x Faster Local Fine-Tuning",
        "url": "https://github.com/unslothai/unsloth",
        "color": "#14B8A6"
      },
      {
        "name": "llama.cpp",
        "tag": "C++ CPU/GPU LLM Inference",
        "url": "https://github.com/ggml-org/llama.cpp",
        "color": "#6366F1"
      },
      {
        "name": "vLLM",
        "tag": "High-Throughput LLM Serving",
        "url": "https://github.com/vllm-project/vllm",
        "color": "#F59E0B"
      }
    ]
  },
  {
    "id": "cyber",
    "label": "Cybersecurity",
    "cards": [
      {
        "name": "ProjectDiscovery Nuclei",
        "tag": "Automated Vuln Scanner",
        "url": "https://github.com/projectdiscovery/nuclei",
        "color": "#DC2626"
      },
      {
        "name": "Metasploit Framework",
        "tag": "Penetration Testing Suite",
        "url": "https://github.com/rapid7/metasploit-framework",
        "color": "#2563EB"
      },
      {
        "name": "Nmap",
        "tag": "Network & Port Discovery",
        "url": "https://github.com/nmap/nmap",
        "color": "#06B6D4"
      },
      {
        "name": "OWASP ZAP (zaproxy)",
        "tag": "Web App Security Scanner",
        "url": "https://github.com/zaproxy/zaproxy",
        "color": "#0EA5E9"
      },
      {
        "name": "sqlmap",
        "tag": "SQL Injection Exploitation",
        "url": "https://github.com/sqlmapproject/sqlmap",
        "color": "#EF4444"
      },
      {
        "name": "ffuf",
        "tag": "Fast Web Fuzzer & Recon",
        "url": "https://github.com/ffuf/ffuf",
        "color": "#F59E0B"
      },
      {
        "name": "Ghidra (NSA)",
        "tag": "Reverse Engineering Suite",
        "url": "https://github.com/NationalSecurityAgency/ghidra",
        "color": "#B91C1C"
      },
      {
        "name": "Wazuh",
        "tag": "Open-Source SIEM & XDR",
        "url": "https://github.com/wazuh/wazuh",
        "color": "#10B981"
      },
      {
        "name": "Suricata",
        "tag": "Network IDS / IPS Engine",
        "url": "https://github.com/OISF/suricata",
        "color": "#0D9488"
      },
      {
        "name": "Sigma Detection Rules",
        "tag": "Generic SIEM Threat Rules",
        "url": "https://github.com/SigmaHQ/sigma",
        "color": "#6366F1"
      },
      {
        "name": "MISP",
        "tag": "Threat Intelligence Platform",
        "url": "https://github.com/MISP/MISP",
        "color": "#7C3AED"
      },
      {
        "name": "Trivy (Aqua Security)",
        "tag": "Container & Code Vuln Scan",
        "url": "https://github.com/aquasecurity/trivy",
        "color": "#38BDF8"
      },
      {
        "name": "Anthropic OSS Scanner",
        "tag": "AI Code Security Auditor",
        "url": "https://github.com/anthropics/oss-scanner",
        "color": "#D97757"
      },
      {
        "name": "PayloadsAllTheThings",
        "tag": "Web Pentest Payloads",
        "url": "https://github.com/swisskyrepo/PayloadsAllTheThings",
        "color": "#EA580C"
      },
      {
        "name": "SecLists",
        "tag": "Fuzzing & Wordlist Collection",
        "url": "https://github.com/danielmiessler/SecLists",
        "color": "#475569"
      },
      {
        "name": "CyberChef (GCHQ)",
        "tag": "Cyber Swiss Army Knife",
        "url": "https://github.com/gchq/CyberChef",
        "color": "#84CC16"
      }
    ]
  }
];
