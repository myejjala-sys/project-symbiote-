/**
 * Site content — "Breaking down AI, ML & Cyber" with curated, free
 * learning resources (all URLs are real, well-known, free-to-start paths).
 */

export interface Resource {
  name: string;
  url: string;
  note: string;
}

export interface Domain {
  id: string;
  index: string;
  name: string;
  short: string;
  sign: string;
  tagline: string;
  summary: string[];
  example: {
    title: string;
    description: string;
    stack: string[];
  };
  resources: Resource[];
}

export const DOMAINS: Domain[] = [
  {
    id: "ai",
    index: "01",
    name: "Artificial Intelligence",
    short: "AI",
    sign: "It perceives. It decides.",
    tagline: "The overarching field — systems that mimic human perception and decision-making.",
    summary: [
      "AI is the overarching field of creating systems that mimic human perception and decision-making. Giving a system “eyes” and logic to interpret what it sees is a direct use of AI — the code performs tasks that typically require human intelligence.",
      "A Raspberry Pi running OpenCV + MediaPipe to recognize sign-language gestures, or an LLM agent drafting your incident reports, both live inside this umbrella. AI is the why; ML and Cyber are engines that serve it.",
    ],
    example: {
      title: "Sign-Language Gesture Recognizer",
      description:
        "A Raspberry Pi 4 with a camera module runs a Python script: OpenCV isolates the hand, MediaPipe maps 21 landmarks per hand, and a small classifier translates gestures into speech. Pure AI — perception, interpretation, action.",
      stack: ["Python", "OpenCV", "MediaPipe", "Raspberry Pi 4", "Text-to-Speech"],
    },
    resources: [
      { name: "AI for Everyone — Andrew Ng", url: "https://www.coursera.org/learn/ai-for-everyone", note: "Non-technical big picture; the single best orientation course" },
      { name: "Elements of AI", url: "https://www.elementsofai.com", note: "Free interactive intro from Univ. of Helsinki, no code needed" },
      { name: "Machine Learning Crash Course — Google", url: "https://developers.google.com/machine-learning/crash-course", note: "Tensors-to-practice crash course with exercises" },
      { name: "Practical Deep Learning for Coders — fast.ai", url: "https://course.fast.ai", note: "Ship working models in lesson one, top-down teaching" },
      { name: "Kaggle Learn", url: "https://www.kaggle.com/learn", note: "Bite-size micro-courses you finish in an afternoon" },
      { name: "Neural Networks — 3Blue1Brown", url: "https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi", note: "Visual intuition for what networks actually learn" },
      { name: "Hugging Face Learn", url: "https://huggingface.co/learn", note: "Modern LLM / agents / diffusers courses, free" },
    ],
  },
  {
    id: "ml",
    index: "02",
    name: "Machine Learning",
    short: "ML",
    sign: "It learns. It adapts.",
    tagline: "The engine inside AI — systems that learn patterns from data instead of being hard-coded.",
    summary: [
      "ML is a specific engine within AI where systems learn patterns from data rather than being explicitly hard-coded. The model improves its accuracy by mathematically analyzing large volumes of data — no rule rewrite required.",
      "Pulling datasets into Google Colab GPU notebooks to train models from scratch with PyTorch, or using a Random Forest classifier to make predictions, is pure ML: the algorithm finds the structure, you supply the data and the evaluation.",
    ],
    example: {
      title: "Train-From-Scratch on Colab GPUs",
      description:
        "Load a Kaggle dataset into a free Colab GPU notebook, train a small CNN with PyTorch, beat a Random Forest baseline from scikit-learn, and plot the learning curves. That loop — data → model → metrics — is the whole craft.",
      stack: ["Google Colab", "PyTorch", "scikit-learn", "Pandas", "Kaggle datasets"],
    },
    resources: [
      { name: "Dive into Deep Learning (d2l.ai)", url: "https://d2l.ai", note: "Free interactive book — math, code and exercises in one" },
      { name: "StatQuest — Josh Starmer", url: "https://www.youtube.com/@statquest", note: "Best algorithm intuition on the internet, one concept at a time" },
      { name: "Kaggle Competitions", url: "https://www.kaggle.com/competitions", note: "Start with 'Playground' comps; read public notebooks" },
      { name: "scikit-learn User Guide", url: "https://scikit-learn.org/stable/user_guide.html", note: "Classic ML end-to-end; the docs ARE the textbook" },
      { name: "Papers with Code", url: "https://paperswithcode.com", note: "State-of-the-art results with linked implementations" },
      { name: "Made With ML", url: "https://madewithml.com", note: "Production ML: testing, deployment, MLOps" },
      { name: "Google Colab", url: "https://colab.research.google.com", note: "Free GPUs — no setup, just open a notebook" },
    ],
  },
  {
    id: "cyber",
    index: "03",
    name: "Cybersecurity",
    short: "CYBER",
    sign: "It hunts. It defends.",
    tagline: "The practice of defending digital systems, networks and users from malicious attacks.",
    summary: [
      "Cyber is the practice of defending digital systems, networks and users from malicious attacks or unauthorized access. It is the field where adversaries think in loops — recon, exploit, persist — and defenders think in layers.",
      "Running an SSH log-analyzer script inside a local Kali Linux environment to hunt for network anomalies, or using structured LLM prompts in a browser extension to inspect incoming webmail for phishing threats, are practical ways to lock down infrastructure against digital adversaries.",
    ],
    example: {
      title: "SSH Log Analyzer on Kali Linux",
      description:
        "Spin up Kali in a VM, point a Python parser at /var/log/auth.log, flag brute-force patterns (failed key exchanges, geo anomalies, timing bursts), and alert. Then extend it with an LLM prompt layer that scores phishing mails — offensive recon meets defensive automation.",
      stack: ["Kali Linux", "Python", "regex + log parsing", "SSH", "LLM prompt layer"],
    },
    resources: [
      { name: "TryHackMe", url: "https://tryhackme.com", note: "Guided rooms with a path — the friendliest start in cyber" },
      { name: "OverTheWire — Bandit", url: "https://overthewire.org/wargames/bandit", note: "Learn the Linux/SSH command line through wargames, free" },
      { name: "PortSwigger Web Security Academy", url: "https://portswigger.net/web-security", note: "Free web-vuln labs from the Burp Suite makers; best in class" },
      { name: "Hack The Box", url: "https://www.hackthebox.com", note: "Realistic labs and machines once you have basics" },
      { name: "picoCTF", url: "https://picoctf.org", note: "Beginner CTF, always available, built by CMU" },
      { name: "OWASP Top 10", url: "https://owasp.org/www-project-top-ten/", note: "The vulnerability hit-list every dev should memorize" },
      { name: "Professor Messer", url: "https://www.professormesser.com", note: "Free full Security+ course; certification prep" },
    ],
  },
];

export const TRINITY = {
  title: "The Trinity",
  subtitle: "One host, three symbiotes — choose how you bond.",
  rows: [
    { label: "What it is", ai: "Systems that mimic perception & decisions", ml: "Systems that learn patterns from data", cyber: "Defending systems, networks & users" },
    { label: "You'll love it if", ai: "You like building things that react to the world", ml: "You like finding hidden structure in numbers", cyber: "You like out-thinking an adversary" },
    { label: "First project", ai: "Gesture recognizer on a Raspberry Pi", ml: "Beat a Kaggle baseline on Colab GPUs", cyber: "Hunt auth.log anomalies on Kali" },
    { label: "Cheat-code resource", ai: "AI for Everyone (Andrew Ng)", ml: "StatQuest + d2l.ai", cyber: "TryHackMe + Bandit wargames" },
    { label: "Endgame", ai: "Robotics, agents, applied AI engineering", ml: "Deep-learning engineer / MLOps", cyber: "Red-teamer / blue-teamer → OSCP" },
  ],
};

export const ROADMAP = [
  {
    phase: "HOST",
    weeks: "Weeks 1 – 4",
    title: "Infection",
    desc: "Fundamentals stage. The symbiote needs a body: Python fluency, the Linux command line, and the math intuition that keeps every model honest.",
    steps: [
      "Python: functions → classes → NumPy (Kaggle Learn)",
      "Linux + SSH: finish OverTheWire Bandit levels 0–20",
      "Intuition: 3Blue1Brown neural nets + first StatQuest episodes",
      "Orientation: Andrew Ng — AI for Everyone (one weekend)",
    ],
  },
  {
    phase: "BOND",
    weeks: "Weeks 5 – 10",
    title: "The Merge",
    desc: "Build stage. You stop watching and start shipping — one AI project, one trained model, one hunted log. The bond becomes visible to employers.",
    steps: [
      "Build the MediaPipe gesture recognizer on Raspberry Pi",
      "Train from scratch on Colab GPU; beat a Random Forest baseline",
      "Run the SSH log analyzer on Kali; write your first mini write-up",
      "Finish 10 TryHackMe rooms (complete beginner path)",
    ],
  },
  {
    phase: "SYMBIOTE",
    weeks: "Weeks 11+",
    title: "Full Power",
    desc: "Specialize stage. Pick the limb the symbiote grows: deep learning engineering or offensive security. Portfolio, write-ups, community — the works.",
    steps: [
      "Deep-learning track: fast.ai → d2l.ai → a public Kaggle rank",
      "Security track: HTB labs → Security+ → OSCP line",
      "Publish 3 project write-ups (GitHub + blog)",
      "Join the community: local CTFs, Kaggle, OWASP chapters",
    ],
  },
];

export const NAV_LINKS = [
  { href: "#ai", label: "AI" },
  { href: "#ml", label: "ML" },
  { href: "#cyber", label: "CYBER" },
  { href: "#trinity", label: "TRINITY" },
  { href: "#roadmap", label: "ROADMAP" },
];
