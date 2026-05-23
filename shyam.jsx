import { useState, useEffect, useRef, useCallback } from "react";



// Minimal i18n helper — replace with your i18n library (e.g. react-i18next) as needed
const translations = {
  "Display Name": "Display Name",
  "Username": "Username",
  "Bio": "Bio",
  "Location": "Location",
  "Website": "Website",
  "Email": "Email",
  "Password": "Password",
};
const t = (key) => translations[key] ?? key;

// ============================================================
// LOCAL AI ENGINE - No paid APIs needed
// ============================================================
const AIEngine = {
  postTitles: [
    "Why decentralized communities are the future of online discourse",
    "I built a local AI system with zero cloud costs — here's how",
    "The problem with modern social platforms and how we fix it",
    "Deep dive: How recommendation algorithms shape your reality",
    "From idea to 10k users: The community-building playbook",
    "Why async communication beats meetings every time",
    "The hidden power of niche communities in the age of algorithms",
    "Building in public changed everything for my startup",
    "Hot take: Most productivity advice is productivity theater",
    "The compounding effect of writing daily for 30 days",
    "AI tools I actually use vs. ones that are just hype",
    "How I automated 80% of my workflow with local scripts",
  ],
  comments: [
    "This is exactly the perspective I needed. Well articulated.",
    "Controversial take, but I respect the reasoning. Here's my counter: most early adopters overestimate their edge.",
    "Genuinely impressed by the depth here. Bookmarking this thread.",
    "The second point resonates deeply. I've seen this pattern across multiple industries.",
    "Solid breakdown. Would add that timing matters as much as strategy here.",
    "This aged well. Been saying something similar for months.",
    "The community angle is underrated. Most builders focus on product, not people.",
    "Fascinating framing. The comparison to older models really clarifies the distinction.",
    "Hard disagree on point three, but the rest is spot on. Great discussion starter.",
    "If more platforms thought this way, we'd have fewer engagement traps.",
  ],
  summaries: [
    "This post explores the intersection of community dynamics and modern tech infrastructure, arguing that decentralized models outperform traditional platforms.",
    "A practical breakdown of workflow automation strategies with measurable outcomes and real-world implementation examples.",
    "The author shares findings from a year-long experiment in async-first communication, including productivity metrics and team satisfaction scores.",
  ],
  tags: ["ai", "community", "productivity", "tech", "startups", "async", "oss", "web3", "design", "devtools", "remote", "culture"],
  usernames: ["xeth_builds", "nova_signal", "kairo_dev", "synth_mae", "orbital_io", "prism_k", "zara_labs", "flux_mind", "echo_lark", "tide_rx"],

  generateReply: (context = "") => {
    const replies = [
      `Great point about ${context || "this topic"}. I'd extend that argument by noting that the network effects compound significantly in the early phase.`,
      "The data backs this up — communities that prioritize depth over scale tend to retain members 3x longer.",
      "I've been thinking about this exact problem. One underexplored angle: the moderation layer as a competitive moat.",
      "Counterpoint: the ecosystem dynamics shift completely once you hit 10k MAUs. The playbook changes.",
      "This mirrors what we saw at my previous company. The second order effects were completely unexpected.",
      "Saving this for the newsletter. The framing alone is worth sharing with my team.",
    ];
    return replies[Math.floor(Math.random() * replies.length)];
  },

  generateTitle: () => AIEngine.postTitles[Math.floor(Math.random() * AIEngine.postTitles.length)],
  generateComment: () => AIEngine.comments[Math.floor(Math.random() * AIEngine.comments.length)],
  generateTags: () => {
    const shuffled = [...AIEngine.tags].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 3 + Math.floor(Math.random() * 3));
  },
  generateUsername: () => AIEngine.usernames[Math.floor(Math.random() * AIEngine.usernames.length)],
  generateSummary: () => AIEngine.summaries[Math.floor(Math.random() * AIEngine.summaries.length)],
};

// ============================================================
// MOCK DATA
// ============================================================
const MOCK_COMMUNITIES = [
  { id: 1, name: "AIBuilders", slug: "aibuilders", description: "For developers building AI-powered products", members: 24800, posts: 1420, icon: "🤖", color: "#6366f1" },
  { id: 2, name: "StartupHQ", slug: "startuphq", description: "Founders, operators, and builders sharing the journey", members: 38200, posts: 3100, icon: "🚀", color: "#f59e0b" },
  { id: 3, name: "DevCraft", slug: "devcraft", description: "Engineering culture, systems design, and code craft", members: 61000, posts: 5200, icon: "⚙️", color: "#10b981" },
  { id: 4, name: "DesignSystems", slug: "designsystems", description: "UI patterns, design tokens, and component architecture", members: 18500, posts: 980, icon: "🎨", color: "#ec4899" },
  { id: 5, name: "RemoteFirst", slug: "remotefirst", description: "Async workflows, remote culture, and distributed teams", members: 29100, posts: 2300, icon: "🌐", color: "#3b82f6" },
  { id: 6, name: "OSS", slug: "oss", description: "Open source sustainability, contributions, and ecosystems", members: 44700, posts: 4100, icon: "📦", color: "#8b5cf6" },
];

const MOCK_POSTS = [
  { id: 1, title: "Why decentralized communities are the future of online discourse", author: "xeth_builds", authorAvatar: "XB", community: "AIBuilders", upvotes: 1284, comments: 94, time: "3h", saved: false, liked: false, tags: ["ai", "community", "web3"], content: "The architecture of modern social platforms creates inherent conflicts of interest between user value and advertiser value. A community-first approach flips this dynamic entirely..." },
  { id: 2, title: "I built a local AI system with zero cloud costs — here's how", author: "nova_signal", authorAvatar: "NS", community: "DevCraft", upvotes: 2891, comments: 213, time: "6h", saved: false, liked: false, tags: ["ai", "oss", "devtools"], content: "After spending $800/month on API calls, I decided to build my own local inference stack. Here's the complete technical breakdown..." },
  { id: 3, title: "The problem with modern social platforms and how we fix it", author: "kairo_dev", authorAvatar: "KD", community: "StartupHQ", upvotes: 891, comments: 67, time: "1d", saved: false, liked: false, tags: ["startups", "community", "tech"], content: "Engagement optimization created the attention economy. Here's a first-principles rethink of what a community platform should optimize for instead..." },
  { id: 4, title: "Building in public changed everything for my startup", author: "synth_mae", authorAvatar: "SM", community: "StartupHQ", upvotes: 3241, comments: 178, time: "2d", saved: true, liked: true, tags: ["startups", "culture", "remote"], content: "14 months of building in public. 0 to 8k users. Here's the honest breakdown of what worked, what failed, and what I'd do differently..." },
  { id: 5, title: "Deep dive: Component architecture in large design systems", author: "prism_k", authorAvatar: "PK", community: "DesignSystems", upvotes: 742, comments: 44, time: "5h", saved: false, liked: false, tags: ["design", "devtools", "tech"], content: "Design tokens are only the beginning. Real design system scale requires thinking about composition models, theming contracts, and cross-platform primitives..." },
  { id: 6, title: "Async-first isn't remote-first: the critical distinction", author: "orbital_io", authorAvatar: "OI", community: "RemoteFirst", upvotes: 1102, comments: 89, time: "8h", saved: false, liked: false, tags: ["async", "remote", "culture"], content: "Most companies confuse remote and async. They're related but not the same. Here's the framework I use with distributed teams..." },
];

const MOCK_NOTIFICATIONS = [
  { id: 1, type: "like", user: "nova_signal", action: "liked your post", target: "Why decentralized communities...", time: "5m", read: false },
  { id: 2, type: "comment", user: "kairo_dev", action: "replied to your comment", target: "Building in public...", time: "12m", read: false },
  { id: 3, type: "follow", user: "synth_mae", action: "followed you", target: "", time: "1h", read: false },
  { id: 4, type: "mention", user: "prism_k", action: "mentioned you in", target: "Component architecture thread", time: "2h", read: true },
  { id: 5, type: "community", user: "orbital_io", action: "invited you to join", target: "RemoteFirst", time: "3h", read: true },
  { id: 6, type: "like", user: "flux_mind", action: "liked your comment", target: "Async-first thread", time: "4h", read: true },
];

const MOCK_MESSAGES = [
  { id: 1, user: "nova_signal", avatar: "NS", lastMessage: "Would love to collab on that OSS project", time: "2m", unread: 2, online: true },
  { id: 2, user: "kairo_dev", avatar: "KD", lastMessage: "Thanks for the feedback on the proposal!", time: "1h", unread: 1, online: false },
  { id: 3, user: "synth_mae", avatar: "SM", lastMessage: "The community analytics you shared were 🔥", time: "3h", unread: 0, online: true },
  { id: 4, user: "prism_k", avatar: "PK", lastMessage: "Let me know when the PR is ready for review", time: "1d", unread: 0, online: false },
];

const MOCK_CHAT = [
  { id: 1, from: "nova_signal", text: "Hey! Saw your post about local AI systems. Incredible work.", time: "10:02", mine: false },
  { id: 2, from: "me", text: "Thanks! It took about 3 weeks to get the inference stack stable.", time: "10:05", mine: true },
  { id: 3, from: "nova_signal", text: "What's the latency like compared to the cloud APIs?", time: "10:06", mine: false },
  { id: 4, from: "me", text: "P50 is actually faster for our use case since we eliminated the network hop. P99 is slower but predictable.", time: "10:08", mine: true },
  { id: 5, from: "nova_signal", text: "That's wild. Would love to collab on that OSS project you mentioned.", time: "10:10", mine: false },
];

// ============================================================
// DESIGN TOKENS & STYLES
// ============================================================
const CSS = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #000000;
    --bg2: #16181c;
    --bg3: #202327;
    --bg4: #2f3336;
    --border: rgba(47,51,54,0.4);
    --border2: rgba(47,51,54,0.8);
    --text: #e7e9ea;
    --text2: #71767b;
    --text3: #565a5f;
    --accent: #1d9bf0;
    --accent2: #1a8cd8;
    --accent3: rgba(29,155,240,0.1);
    --green: #00ba7c;
    --amber: #ff9500;
    --red: #f4212e;
    --pink: #f91880;
    --orange: #ff4500;
    --radius: 16px;
    --radius-sm: 12px;
    --radius-lg: 24px;
    --font: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    --font-display: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    --shadow: 0 8px 32px rgba(0,0,0,0.5);
    --shadow-sm: 0 2px 12px rgba(0,0,0,0.4);
  }

  :root[data-theme="light"] {
    --bg: #ffffff;
    --bg2: #f7f9f9;
    --bg3: #eff3f4;
    --bg4: #e7e9ea;
    --border: rgba(0,0,0,0.08);
    --border2: rgba(0,0,0,0.15);
    --text: #0f1419;
    --text2: #536471;
    --text3: #8b98a5;
    --accent: #1d9bf0;
    --accent2: #1a8cd8;
    --accent3: rgba(29,155,240,0.1);
    --green: #00ba7c;
    --amber: #ff9500;
    --red: #f4212e;
    --pink: #f91880;
    --orange: #ff4500;
    --shadow: 0 4px 16px rgba(0,0,0,0.08);
    --shadow-sm: 0 2px 8px rgba(0,0,0,0.05);
  }

  body { font-family: var(--font); background: var(--bg); color: var(--text); min-height: 100vh; -webkit-font-smoothing: antialiased; }


  /* Scrollbar */
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--bg4); border-radius: 4px; }

  /* Layout */
  .app { display: flex; min-height: 100vh; }
  .sidebar { width: 240px; background: var(--bg2); border-right: 1px solid var(--border); display: flex; flex-direction: column; position: fixed; top: 0; left: 0; height: 100vh; z-index: 100; overflow-y: auto; }
  .main { margin-left: 240px; flex: 1; min-height: 100vh; }
  .topbar { background: var(--bg2); border-bottom: 1px solid var(--border); padding: 0 24px; height: 60px; display: flex; align-items: center; gap: 16px; position: sticky; top: 0; z-index: 50; }
  .content { padding: 28px 28px 60px; max-width: 1100px; }
  .two-col { display: grid; grid-template-columns: 1fr 320px; gap: 24px; }
  
  /* Sidebar */
  .sidebar-logo { padding: 20px 20px 12px; border-bottom: 1px solid var(--border); }
  .logo-text { font-family: var(--font-display); font-size: 22px; font-weight: 800; color: var(--text); letter-spacing: -0.5px; }
  .logo-text span { color: var(--accent2); }
  .sidebar-section { padding: 16px 12px 8px; }
  .sidebar-label { font-size: 10px; font-weight: 600; color: var(--text3); letter-spacing: 1.2px; text-transform: uppercase; padding: 0 8px 8px; }
  .nav-item { display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-radius: 9999px; cursor: pointer; color: var(--text); font-size: 15px; font-weight: 500; transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1); border: none; background: none; width: 100%; text-align: left; }
  .nav-item:hover { background: var(--bg3); transform: scale(1.02); }
  .nav-item.active { font-weight: 700; }
  .nav-icon { font-size: 17px; width: 20px; text-align: center; }
  .nav-badge { margin-left: auto; background: var(--accent); color: white; font-size: 10px; font-weight: 700; padding: 2px 7px; border-radius: 10px; }
  .community-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
  
  /* Topbar */
  .search-bar { flex: 1; max-width: 480px; position: relative; }
  .search-input { width: 100%; background: var(--bg3); border: 1px solid var(--border); border-radius: 10px; padding: 9px 16px 9px 38px; color: var(--text); font-size: 14px; font-family: var(--font); outline: none; transition: border-color 0.15s; }
  .search-input:focus { border-color: var(--accent); }
  .search-input::placeholder { color: var(--text3); }
  .search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--text3); font-size: 15px; }
  .topbar-actions { display: flex; align-items: center; gap: 8px; margin-left: auto; }
  .icon-btn { background: transparent; border: 1px solid transparent; color: var(--text); padding: 8px; border-radius: 9999px; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 20px; transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1); position: relative; }
  .icon-btn:hover { background: var(--accent3); color: var(--accent); transform: scale(1.1); }
  .badge-dot { position: absolute; top: 4px; right: 4px; width: 8px; height: 8px; background: var(--accent); border-radius: 50%; border: 2px solid var(--bg2); }
  .avatar { width: 34px; height: 34px; border-radius: 50%; background: linear-gradient(135deg, var(--accent), var(--pink)); display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; color: white; cursor: pointer; flex-shrink: 0; transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1); }
  .avatar:hover { transform: scale(1.1); box-shadow: 0 4px 12px rgba(29,155,240,0.3); }

  /* Buttons */
  .btn { display: inline-flex; align-items: center; gap: 7px; padding: 10px 20px; border-radius: 9999px; font-size: 15px; font-weight: 700; cursor: pointer; transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1); border: none; font-family: var(--font); }
  .btn-primary { background: var(--accent); color: white; }
  .btn-primary:hover { background: var(--accent2); transform: scale(1.05); box-shadow: 0 8px 24px rgba(29,155,240,0.3); }
  .btn-secondary { background: var(--bg4); color: var(--text); border: 1px solid var(--border2); }
  .btn-secondary:hover { background: var(--bg3); border-color: var(--border2); }
  .btn-ghost { background: transparent; color: var(--text2); border: 1px solid var(--border); }
  .btn-ghost:hover { background: var(--bg3); color: var(--text); }
  .btn-sm { padding: 6px 12px; font-size: 13px; }
  .btn-danger { background: rgba(239,68,68,0.15); color: var(--red); border: 1px solid rgba(239,68,68,0.2); }
  .btn-danger:hover { background: rgba(239,68,68,0.25); }
  .btn-success { background: rgba(16,185,129,0.15); color: var(--green); border: 1px solid rgba(16,185,129,0.2); }

  /* Cards */
  .card { background: var(--bg2); border: 1px solid var(--border); border-radius: var(--radius); padding: 20px; transition: border-color 0.15s; }
  .card:hover { border-color: var(--border2); }
  .card-lg { padding: 24px; border-radius: var(--radius-lg); }
  
  /* Post Card */
  .post-card { background: var(--bg2); border: 1px solid var(--border); border-radius: var(--radius); padding: 20px; cursor: pointer; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
  .post-card:hover { border-color: var(--border2); transform: translateY(-2px); box-shadow: var(--shadow-sm); background: var(--bg3); }
  .post-meta { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
  .community-tag { font-size: 12px; font-weight: 700; color: var(--accent); background: var(--accent3); padding: 4px 12px; border-radius: 9999px; transition: all 0.2s; }
  .community-tag:hover { background: var(--accent); color: white; }
  .post-author { font-size: 13px; color: var(--text2); }
  .post-time { font-size: 12px; color: var(--text3); margin-left: auto; }
  .post-title { font-family: var(--font-display); font-size: 17px; font-weight: 600; color: var(--text); line-height: 1.4; margin-bottom: 12px; }
  .post-tags { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 14px; }
  .tag { font-size: 12px; color: var(--accent); background: var(--accent3); padding: 4px 12px; border-radius: 9999px; font-weight: 600; transition: all 0.2s; cursor: pointer; }
  .tag:hover { background: var(--accent); color: white; transform: scale(1.05); }
  .post-actions { display: flex; align-items: center; gap: 16px; margin-top: 14px; }
  .action-btn { display: flex; align-items: center; gap: 5px; font-size: 13px; color: var(--text3); cursor: pointer; padding: 8px 12px; border-radius: 9999px; transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1); background: none; border: none; font-family: var(--font); }
  .action-btn:hover { background: var(--accent3); color: var(--accent); transform: scale(1.05); }
  .action-btn.liked { color: var(--red); }
  .action-btn.liked:hover { background: rgba(244,33,46,0.1); }
  .action-btn.saved { color: var(--amber); }
  .action-btn.saved:hover { background: rgba(255,149,0,0.1); }
  
  /* Input */
  .input { width: 100%; background: var(--bg3); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 10px 14px; color: var(--text); font-size: 14px; font-family: var(--font); outline: none; transition: border-color 0.15s; }
  .input:focus { border-color: var(--accent); }
  .input::placeholder { color: var(--text3); }
  .textarea { resize: vertical; min-height: 120px; line-height: 1.6; }
  .label { font-size: 13px; font-weight: 600; color: var(--text2); margin-bottom: 6px; display: block; }
  .form-group { margin-bottom: 18px; }
  .select { appearance: none; cursor: pointer; }

  /* Stat cards */
  .stat-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 14px; margin-bottom: 24px; }
  .stat-card { background: var(--bg3); border: 1px solid var(--border); border-radius: var(--radius); padding: 18px; }
  .stat-label { font-size: 12px; color: var(--text3); font-weight: 500; margin-bottom: 8px; }
  .stat-value { font-family: var(--font-display); font-size: 28px; font-weight: 700; color: var(--text); }
  .stat-change { font-size: 12px; margin-top: 4px; }
  .pos { color: var(--green); }
  .neg { color: var(--red); }

  /* Community cards */
  .community-card { background: var(--bg2); border: 1px solid var(--border); border-radius: var(--radius); padding: 18px; cursor: pointer; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
  .community-card:hover { border-color: var(--accent); transform: translateY(-4px) scale(1.02); box-shadow: var(--shadow); }
  .comm-header { display: flex; align-items: center; gap: 12px; margin-bottom: 10px; }
  .comm-icon { width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0; }
  .comm-name { font-family: var(--font-display); font-size: 15px; font-weight: 700; }
  .comm-desc { font-size: 13px; color: var(--text2); line-height: 1.5; margin-bottom: 12px; }
  .comm-stats { display: flex; gap: 16px; }
  .comm-stat { font-size: 12px; color: var(--text3); }
  .comm-stat strong { color: var(--text2); font-weight: 600; }

  /* User row */
  .user-row { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--border); }
  .user-row:last-child { border-bottom: none; }
  .user-info { flex: 1; }
  .user-name { font-size: 14px; font-weight: 600; }
  .user-handle { font-size: 12px; color: var(--text3); }
  .online-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--green); flex-shrink: 0; }
  
  /* Notification */
  .notif-item { display: flex; align-items: flex-start; gap: 12px; padding: 14px; border-radius: var(--radius-sm); transition: background 0.15s; cursor: pointer; }
  .notif-item:hover { background: var(--bg3); }
  .notif-item.unread { background: var(--accent3); }
  .notif-icon { width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 16px; flex-shrink: 0; }
  .notif-text { flex: 1; font-size: 13.5px; line-height: 1.5; color: var(--text2); }
  .notif-text strong { color: var(--text); }
  .notif-time { font-size: 11px; color: var(--text3); margin-top: 3px; }
  
  /* Message */
  .msg-thread { display: flex; align-items: center; gap: 12px; padding: 12px; border-radius: var(--radius-sm); cursor: pointer; transition: background 0.15s; }
  .msg-thread:hover { background: var(--bg3); }
  .msg-thread.active { background: var(--accent3); }
  .msg-preview { font-size: 13px; color: var(--text3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 140px; }
  .msg-unread-badge { background: var(--accent); color: white; font-size: 10px; font-weight: 700; padding: 1px 7px; border-radius: 10px; margin-left: auto; }
  .bubble { padding: 10px 14px; border-radius: 16px; font-size: 14px; max-width: 72%; line-height: 1.5; }
  .bubble.mine { background: var(--accent); color: white; align-self: flex-end; border-bottom-right-radius: 4px; }
  .bubble.theirs { background: var(--bg3); color: var(--text); border-bottom-left-radius: 4px; }

  /* Trending item */
  .trend-item { display: flex; gap: 14px; padding: 14px 0; border-bottom: 1px solid var(--border); align-items: flex-start; }
  .trend-rank { font-family: var(--font-display); font-size: 28px; font-weight: 800; color: var(--bg4); min-width: 40px; line-height: 1; }
  .trend-info { flex: 1; }
  .trend-topic { font-weight: 600; font-size: 15px; margin-bottom: 3px; }
  .trend-sub { font-size: 12px; color: var(--text3); }

  /* Toast */
  .toast-wrap { position: fixed; bottom: 24px; right: 24px; z-index: 9999; display: flex; flex-direction: column; gap: 10px; }
  .toast { background: var(--bg3); border: 1px solid var(--border2); border-radius: var(--radius-sm); padding: 12px 18px; font-size: 14px; color: var(--text); box-shadow: var(--shadow); animation: slideIn 0.2s ease; display: flex; align-items: center; gap: 10px; }
  @keyframes slideIn { from { opacity: 0; transform: translateY(20px) scale(0.95); } to { opacity: 1; transform: translateY(0) scale(1); } }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  @keyframes scaleIn { from { transform: scale(0.9); opacity: 0; } to { transform: scale(1); opacity: 1; } }
  .toast.success { border-left: 3px solid var(--green); }
  .toast.error { border-left: 3px solid var(--red); }
  .toast.info { border-left: 3px solid var(--accent); }

  /* Modal */
  .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); z-index: 200; display: flex; align-items: center; justify-content: center; padding: 20px; backdrop-filter: blur(4px); }
  .modal { background: var(--bg2); border: 1px solid var(--border2); border-radius: var(--radius-lg); padding: 28px; max-width: 560px; width: 100%; box-shadow: var(--shadow); }
  .modal-title { font-family: var(--font-display); font-size: 20px; font-weight: 700; margin-bottom: 20px; }

  /* Hero */
  .hero { padding: 80px 0 60px; text-align: center; position: relative; overflow: hidden; }
  .hero::before { content: ''; position: absolute; top: -100px; left: 50%; transform: translateX(-50%); width: 600px; height: 600px; background: radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%); pointer-events: none; }
  .hero-badge { display: inline-flex; align-items: center; gap: 6px; background: var(--accent3); border: 1px solid rgba(99,102,241,0.3); padding: 6px 14px; border-radius: 20px; font-size: 13px; color: var(--accent2); font-weight: 600; margin-bottom: 24px; }
  .hero-title { font-family: var(--font-display); font-size: clamp(38px, 5vw, 64px); font-weight: 800; line-height: 1.1; color: var(--text); max-width: 780px; margin: 0 auto 20px; letter-spacing: -1px; }
  .hero-title span { background: linear-gradient(135deg, var(--accent2), var(--pink)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
  .hero-sub { font-size: 18px; color: var(--text2); max-width: 520px; margin: 0 auto 36px; line-height: 1.6; }
  .hero-ctas { display: flex; gap: 12px; justify-content: center; }

  /* Misc */
  .chip { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; padding: 4px 10px; border-radius: 20px; font-weight: 600; }
  .chip-accent { background: var(--accent3); color: var(--accent2); }
  .chip-green { background: rgba(16,185,129,0.15); color: var(--green); }
  .chip-amber { background: rgba(245,158,11,0.15); color: var(--amber); }
  .chip-red { background: rgba(239,68,68,0.15); color: var(--red); }
  .chip-pink { background: rgba(236,72,153,0.15); color: var(--pink); }
  .divider { height: 1px; background: var(--border); margin: 20px 0; }
  .page-title { font-family: var(--font-display); font-size: 26px; font-weight: 800; margin-bottom: 6px; }
  .page-sub { font-size: 14px; color: var(--text2); margin-bottom: 24px; }
  .section-title { font-family: var(--font-display); font-size: 15px; font-weight: 700; color: var(--text); margin-bottom: 14px; }
  .empty-state { text-align: center; padding: 60px 20px; color: var(--text3); }
  .empty-state .icon { font-size: 40px; margin-bottom: 12px; }
  .empty-state p { font-size: 14px; }
  .skeleton { background: linear-gradient(90deg, var(--bg3) 25%, var(--bg4) 50%, var(--bg3) 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: var(--radius-sm); }
  @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
  .progress-bar { background: var(--bg4); border-radius: 4px; height: 6px; overflow: hidden; }
  .progress-fill { height: 100%; border-radius: 4px; background: linear-gradient(90deg, var(--accent), var(--accent2)); transition: width 0.3s; }
  .tabs { display: flex; gap: 4px; border-bottom: 1px solid var(--border); margin-bottom: 20px; }
  .tab { padding: 10px 16px; font-size: 14px; font-weight: 500; color: var(--text3); cursor: pointer; border-bottom: 2px solid transparent; margin-bottom: -1px; transition: all 0.15s; background: none; border-top: none; border-left: none; border-right: none; font-family: var(--font); }
  .tab:hover { color: var(--text2); }
  .tab.active { color: var(--accent2); border-bottom-color: var(--accent); }
  
  @media (max-width: 768px) {
    .sidebar { width: 60px; }
    .sidebar-logo .logo-text, .sidebar-label, .nav-item span, .nav-badge { display: none; }
    .nav-icon { margin: 0 auto; }
    .main { margin-left: 60px; }
    .two-col { grid-template-columns: 1fr; }
    .sidebar-right { display: none; }
    .hero-ctas { flex-direction: column; align-items: center; }
  }
`;

// ============================================================
// TOAST SYSTEM
// ============================================================
function useToast() {
  const [toasts, setToasts] = useState([]);
  const show = useCallback((msg, type = "info") => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
  }, []);
  return { toasts, show };
}

function ToastContainer({ toasts }) {
  const icons = { success: "✅", error: "❌", info: "💡" };
  return (
    <div className="toast-wrap">
      {toasts.map(t => (
        <div key={t.id} className={`toast ${t.type}`}>
          <span>{icons[t.type]}</span> {t.msg}
        </div>
      ))}
    </div>
  );
}

// ============================================================
// SIDEBAR
// ============================================================
function Sidebar({ page, setPage, unreadNotifs, msgUnread }) {
  const navItems = [
    { id: "landing", icon: "🏠", label: "Home" },
    { id: "explore", icon: "🔭", label: "Explore" },
    { id: "trending", icon: "📈", label: "Trending" },
    { id: "communities", icon: "🌐", label: "Communities" },
    { id: "messages", icon: "💬", label: "Messages", badge: msgUnread > 0 ? String(msgUnread) : null },
    { id: "notifications", icon: "🔔", label: "Notifications", badge: unreadNotifs > 0 ? String(unreadNotifs) : null },
    { id: "saved", icon: "🔖", label: "Saved" },
    { id: "ai", icon: "🤖", label: "AI Assistant" },
  ];
  const toolItems = [
    { id: "create", icon: "✏️", label: "Create Post" },
    { id: "profile", icon: "👤", label: "My Profile" },
    { id: "analytics", icon: "📊", label: "Analytics" },
    { id: "admin", icon: "🛡️", label: "Admin Panel" },
    { id: "settings", icon: "⚙️", label: "Settings" },
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-text">Nex<span>us</span></div>
      </div>

      <div className="sidebar-section">
        <div className="sidebar-label">Navigation</div>
        {navItems.map(item => (
          <button key={item.id} className={`nav-item ${page === item.id ? "active" : ""}`} onClick={() => setPage(item.id)}>
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
            {item.badge && <span className="nav-badge">{item.badge}</span>}
          </button>
        ))}
      </div>

      <div className="sidebar-section">
        <div className="sidebar-label">Tools</div>
        {toolItems.map(item => (
          <button key={item.id} className={`nav-item ${page === item.id ? "active" : ""}`} onClick={() => setPage(item.id)}>
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      <div className="sidebar-section" style={{ marginTop: "auto" }}>
        <div className="sidebar-label">Communities</div>
        {MOCK_COMMUNITIES.slice(0, 4).map(c => (
          <button key={c.id} className="nav-item" onClick={() => setPage("community")}>
            <span className="community-dot" style={{ background: c.color }}></span>
            <span>{c.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// TOPBAR
// ============================================================
function Topbar({ page, setPage, user, onSearch, onSignOut, unreadNotifs }) {
  const [q, setQ] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const handleKey = e => { if (e.key === "Enter" && q.trim()) { onSearch(q); setPage("search"); } };

  // close menu on outside click
  useEffect(() => {
    const handler = e => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const menuItems = [
    { icon: "👤", label: "View Profile", action: () => { setPage("profile"); setMenuOpen(false); } },
    { icon: "✏️", label: "Edit Profile", action: () => { setPage("editprofile"); setMenuOpen(false); } },
    { icon: "⚙️", label: "Settings", action: () => { setPage("settings"); setMenuOpen(false); } },
    { icon: "📊", label: "Analytics", action: () => { setPage("analytics"); setMenuOpen(false); } },
    { divider: true },
    { icon: "🚪", label: "Sign Out", action: () => { onSignOut(); setMenuOpen(false); }, danger: true },
  ];

  return (
    <div className="topbar">
      <div className="search-bar">
        <span className="search-icon">🔍</span>
        <input className="search-input" placeholder="Search posts, communities, people..." value={q} onChange={e => setQ(e.target.value)} onKeyDown={handleKey} />
      </div>
      <div className="topbar-actions">
        <button className="btn btn-primary btn-sm" onClick={() => setPage("create")}>✏️ Post</button>
        <button className="icon-btn" onClick={() => setPage("notifications")} style={{ position: "relative" }}>
          🔔
          {unreadNotifs > 0 && <span className="badge-dot" />}
        </button>
        <button className="icon-btn" onClick={() => setPage("messages")}>💬</button>

        {/* Avatar with dropdown */}
        <div ref={menuRef} style={{ position: "relative" }}>
          {user.avatarUrl ? (
            <img src={user.avatarUrl} alt={user.name} onClick={() => setMenuOpen(o => !o)} title={user.name}
              style={{ width: 34, height: 34, borderRadius: "50%", cursor: "pointer", objectFit: "cover", border: menuOpen ? "2px solid var(--accent)" : "2px solid var(--border)", transition: "all 0.2s" }} />
          ) : (
            <div className="avatar" onClick={() => setMenuOpen(o => !o)} title={user.name}
              style={{ border: menuOpen ? "2px solid var(--accent)" : "2px solid transparent" }}>
              {user.initials}
            </div>
          )}

          {menuOpen && (
            <div style={{ position: "absolute", top: "calc(100% + 10px)", right: 0, width: 220, background: "var(--bg2)", border: "1px solid var(--border2)", borderRadius: "var(--radius)", boxShadow: "var(--shadow)", zIndex: 999, overflow: "hidden", animation: "scaleIn 0.15s ease" }}>
              {/* User info header */}
              <div style={{ padding: "14px 16px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 10 }}>
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.name} style={{ width: 36, height: 36, borderRadius: "50%", objectFit: "cover" }} />
                ) : (
                  <div className="avatar" style={{ width: 36, height: 36, fontSize: 13, flexShrink: 0 }}>{user.initials}</div>
                )}
                <div style={{ overflow: "hidden" }}>
                  <div style={{ fontWeight: 700, fontSize: 14, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user.name}</div>
                  <div style={{ fontSize: 12, color: "var(--text3)" }}>@{user.handle}</div>
                </div>
              </div>
              {/* Menu items */}
              <div style={{ padding: "6px 0" }}>
                {menuItems.map((item, i) =>
                  item.divider ? (
                    <div key={i} style={{ height: 1, background: "var(--border)", margin: "6px 0" }} />
                  ) : (
                    <button key={i} onClick={item.action}
                      style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "10px 16px", background: "none", border: "none", cursor: "pointer", fontSize: 14, color: item.danger ? "var(--red)" : "var(--text)", fontFamily: "var(--font)", textAlign: "left", transition: "background 0.15s" }}
                      onMouseOver={e => e.currentTarget.style.background = item.danger ? "rgba(244,33,46,0.08)" : "var(--bg3)"}
                      onMouseOut={e => e.currentTarget.style.background = "none"}>
                      <span style={{ fontSize: 16 }}>{item.icon}</span>
                      {item.label}
                    </button>
                  )
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// PAGE: LANDING
// ============================================================
function LandingPage({ setPage, posts, onLike, onSave, toast, openPost }) {
  const stats = [
    { v: "124K+", l: "Active Members" },
    { v: "48K+", l: "Posts Created" },
    { v: "6", l: "Communities" },
    { v: "99%", l: "Uptime" },
  ];
  return (
    <div className="content">
      <div className="hero">
        <div className="hero-badge">✨ AI-Powered Communities</div>
        <h1 className="hero-title">
          The social platform built for<br /><span>builders who think</span>
        </h1>
        <p className="hero-sub">Join communities of makers, founders, and engineers. Share ideas, get AI-assisted feedback, and build in public.</p>
        <div className="hero-ctas">
          <button className="btn btn-primary" onClick={() => setPage("explore")}>🔭 Explore Feed</button>
          <button className="btn btn-secondary" onClick={() => setPage("register")}>Create Account →</button>
        </div>
      </div>

      <div className="stat-grid">
        {stats.map(s => (
          <div key={s.l} className="stat-card">
            <div className="stat-label">{s.l}</div>
            <div className="stat-value">{s.v}</div>
          </div>
        ))}
      </div>

      <div className="two-col">
        <div>
          <div className="section-title">🔥 Trending Posts</div>
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {posts.slice(0, 4).map(p => <PostCard key={p.id} post={p} onLike={onLike} onSave={onSave} toast={toast} setPage={setPage} openPost={openPost} />)}
          </div>
        </div>
        <div className="sidebar-right">
          <div className="section-title">🌐 Top Communities</div>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {MOCK_COMMUNITIES.slice(0, 4).map(c => (
              <div key={c.id} className="community-card" onClick={() => setPage("community")}>
                <div className="comm-header">
                  <div className="comm-icon" style={{ background: c.color + "22" }}>{c.icon}</div>
                  <div>
                    <div className="comm-name">{c.name}</div>
                    <div style={{ fontSize: 12, color: "var(--text3)" }}>{c.members.toLocaleString()} members</div>
                  </div>
                  <button className="btn btn-ghost btn-sm" style={{ marginLeft: "auto" }} onClick={e => { e.stopPropagation(); toast("Joined " + c.name + "!", "success"); }}>Join</button>
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 24 }}>
            <div className="section-title">🤖 AI Suggestion</div>
            <div className="card" style={{ background: "linear-gradient(135deg, rgba(99,102,241,0.1), rgba(236,72,153,0.05))", border: "1px solid rgba(99,102,241,0.2)" }}>
              <div style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.6 }}>
                <strong style={{ color: "var(--accent2)" }}>Based on your interests:</strong><br />
                You might enjoy the DevCraft community. 89% of members with similar profiles are active there.
              </div>
              <button className="btn btn-ghost btn-sm" style={{ marginTop: 12 }} onClick={() => setPage("community")}>View Community →</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// POST CARD
// ============================================================
function PostCard({ post, onLike, onSave, toast, setPage, openPost }) {
  const handleOpen = () => openPost ? openPost(post.id) : setPage && setPage("post");
  return (
    <div className="post-card" onClick={handleOpen}>
      <div className="post-meta">
        <div className="avatar" style={{ width: 28, height: 28, fontSize: 10 }}>{post.authorAvatar}</div>
        <span className="post-author">@{post.author}</span>
        <span className="community-tag">{post.community}</span>
        <span className="post-time">{post.time}</span>
      </div>
      <div className="post-title">{post.title}</div>
      <div className="post-tags">
        {post.tags.map(t => <span key={t} className="tag">#{t}</span>)}
      </div>
      <div className="post-actions" onClick={e => e.stopPropagation()}>
        <button className={`action-btn ${post.liked ? "liked" : ""}`} onClick={() => { onLike(post.id); toast(post.liked ? "Unliked" : "Liked post!", "success"); }}>
          {post.liked ? "❤️" : "🤍"} {post.upvotes + (post.liked ? 1 : 0)}
        </button>
        <button className="action-btn" onClick={handleOpen}>💬 {post.comments}</button>
        <button className={`action-btn ${post.saved ? "saved" : ""}`} onClick={() => { onSave(post.id); toast(post.saved ? "Removed from saved" : "Saved!", "info"); }}>
          {post.saved ? "🔖" : "📌"} {post.saved ? "Saved" : "Save"}
        </button>
        <button className="action-btn" onClick={() => toast("Link copied!", "success")}>🔗 Share</button>
      </div>
    </div>
  );
}

// ============================================================
// PAGE: EXPLORE
// ============================================================
function ExplorePage({ posts, onLike, onSave, toast, setPage, openPost }) {
  const [filter, setFilter] = useState("hot");
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(false);
  const cats = ["all", "ai", "startups", "tech", "design", "remote", "oss"];
  const filters = ["hot", "new", "top", "rising"];

  const filtered = posts.filter(p => category === "all" || p.tags.includes(category));

  const loadMore = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 1200);
  };

  return (
    <div className="content">
      <div className="page-title">🔭 Explore</div>
      <div className="page-sub">Discover the best content from every community</div>

      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        {cats.map(c => (
          <button key={c} className={`btn btn-sm ${category === c ? "btn-primary" : "btn-ghost"}`} onClick={() => setCategory(c)}>
            #{c}
          </button>
        ))}
      </div>

      <div className="tabs">
        {filters.map(f => (
          <button key={f} className={`tab ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {filtered.map(p => <PostCard key={p.id} post={p} onLike={onLike} onSave={onSave} toast={toast} setPage={setPage} openPost={openPost} />)}
      </div>

      {loading ? (
        <div style={{ marginTop: 20 }}>
          {[1, 2].map(i => <div key={i} className="skeleton" style={{ height: 160, marginBottom: 14 }} />)}
        </div>
      ) : (
        <button className="btn btn-ghost" style={{ marginTop: 20, width: "100%" }} onClick={loadMore}>Load More ↓</button>
      )}
    </div>
  );
}

// ============================================================
// PAGE: POST DETAILS
// ============================================================
function PostPage({ post, onLike, onSave, toast, onUpdateCommentCount }) {
  const [comments, setComments] = useState([
    { id: 1, author: "nova_signal", avatar: "NS", text: AIEngine.generateComment(), time: "2h", likes: 24, liked: false, replies: [{ id: 11, author: "kairo_dev", avatar: "KD", text: AIEngine.generateComment(), time: "1h", likes: 8, liked: false }] },
    { id: 2, author: "synth_mae", avatar: "SM", text: AIEngine.generateComment(), time: "3h", likes: 17, liked: false, replies: [] },
  ]);
  const [newComment, setNewComment] = useState("");
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [loadingAI, setLoadingAI] = useState(false);

  const getAISuggestions = () => {
    setLoadingAI(true);
    setTimeout(() => {
      setAiSuggestions([AIEngine.generateReply(post.title), AIEngine.generateReply("community"), AIEngine.generateReply("tech")]);
      setLoadingAI(false);
    }, 800);
  };

  const submitComment = () => {
    if (!newComment.trim()) return;
    const updated = [...comments, { id: Date.now(), author: "you", avatar: "YO", text: newComment, time: "just now", likes: 0, liked: false, replies: [] }];
    setComments(updated);
    setNewComment("");
    onUpdateCommentCount(post.id, updated.length);
    toast("Comment posted!", "success");
  };

  if (!post) return <div className="content"><div className="page-title">Post not found</div></div>;

  return (
    <div className="content">
      <div style={{ maxWidth: 720 }}>
        <div style={{ marginBottom: 20 }}>
          <div className="post-meta" style={{ marginBottom: 14 }}>
            <div className="avatar" style={{ width: 32, height: 32, fontSize: 11 }}>{post.authorAvatar}</div>
            <span style={{ fontWeight: 600 }}>@{post.author}</span>
            <span className="community-tag">{post.community}</span>
            <span className="post-time">{post.time} ago</span>
          </div>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 800, lineHeight: 1.3, marginBottom: 16 }}>{post.title}</h1>
          <div className="post-tags" style={{ marginBottom: 16 }}>
            {post.tags.map(t => <span key={t} className="tag">#{t}</span>)}
          </div>
          <div style={{ fontSize: 15, color: "var(--text2)", lineHeight: 1.8 }}>{post.content}</div>
          <div className="divider" />
          <div className="post-actions">
            <button className={`action-btn ${post.liked ? "liked" : ""}`} onClick={() => { onLike(post.id); toast(post.liked ? "Unliked" : "Liked!", "success"); }}>
              {post.liked ? "❤️" : "🤍"} {post.upvotes + (post.liked ? 1 : 0)}
            </button>
            <button className={`action-btn ${post.saved ? "saved" : ""}`} onClick={() => { onSave(post.id); toast("Saved!", "info"); }}>
              {post.saved ? "🔖" : "📌"} {post.saved ? "Saved" : "Save"}
            </button>
            <button className="action-btn" onClick={() => toast("Link copied!", "success")}>🔗 Share</button>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 20, background: "rgba(29,155,240,0.05)", border: "1px solid rgba(29,155,240,0.2)" }}>
          <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 12 }}>
            <span>🤖</span>
            <span style={{ fontWeight: 700, fontSize: 14, color: "var(--accent)" }}>AI Reply Assistant</span>
          </div>
          {loadingAI && <div className="skeleton" style={{ height: 60 }} />}
          {aiSuggestions.length > 0 && !loadingAI && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {aiSuggestions.map((s, i) => (
                <div key={i} style={{ background: "var(--bg3)", border: "1px solid var(--border)", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "var(--text2)", cursor: "pointer" }}
                  onClick={() => { setNewComment(s); toast("Suggestion applied!", "info"); }}>
                  {s}
                </div>
              ))}
            </div>
          )}
          {!loadingAI && (
            <button className="btn btn-ghost btn-sm" style={{ marginTop: 10 }} onClick={getAISuggestions}>
              ✨ {aiSuggestions.length ? "Regenerate" : "Get AI Suggestions"}
            </button>
          )}
        </div>

        <div style={{ marginBottom: 20 }}>
          <textarea className="input textarea" placeholder="Share your thoughts..." value={newComment} onChange={e => setNewComment(e.target.value)} />
          <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
            <button className="btn btn-primary" onClick={submitComment}>Post Comment</button>
            <button className="btn btn-ghost" onClick={() => setNewComment("")}>Clear</button>
          </div>
        </div>

        <div className="section-title">💬 {comments.length} Comments</div>
        {comments.map(c => (
          <div key={c.id} style={{ marginBottom: 16 }}>
            <div className="card">
              <div className="user-row" style={{ border: "none", paddingBottom: 10 }}>
                <div className="avatar" style={{ width: 32, height: 32, fontSize: 11 }}>{c.avatar}</div>
                <div className="user-info">
                  <div className="user-name">@{c.author}</div>
                  <div className="user-handle">{c.time} ago</div>
                </div>
              </div>
              <p style={{ fontSize: 14, color: "var(--text2)", lineHeight: 1.7, marginBottom: 12 }}>{c.text}</p>
              <div style={{ display: "flex", gap: 12 }}>
                <button
                  className={`action-btn ${c.liked ? "liked" : ""}`}
                  onClick={() => setComments(cs => cs.map(x => x.id === c.id ? { ...x, liked: !x.liked, likes: x.liked ? x.likes - 1 : x.likes + 1 } : x))}>
                  {c.liked ? "❤️" : "🤍"} {c.likes}
                </button>
                <button className="action-btn">↩️ Reply</button>
              </div>
            </div>
            {c.replies.map(r => (
              <div key={r.id} className="card" style={{ marginLeft: 32, marginTop: 8 }}>
                <div className="user-row" style={{ border: "none", paddingBottom: 8 }}>
                  <div className="avatar" style={{ width: 28, height: 28, fontSize: 10 }}>{r.avatar}</div>
                  <div className="user-info">
                    <div className="user-name" style={{ fontSize: 13 }}>@{r.author}</div>
                    <div className="user-handle">{r.time} ago</div>
                  </div>
                </div>
                <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.7 }}>{r.text}</p>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// PAGE: COMMUNITIES
// ============================================================
function CommunitiesPage({ setPage, toast }) {
  const [joined, setJoined] = useState([1, 3]);
  const toggle = (id) => {
    setJoined(j => j.includes(id) ? j.filter(x => x !== id) : [...j, id]);
    toast(joined.includes(id) ? "Left community" : "Joined community!", "success");
  };

  return (
    <div className="content">
      <div className="page-title">🌐 Communities</div>
      <div className="page-sub">Find your people. Build your circles.</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
        {MOCK_COMMUNITIES.map(c => (
          <div key={c.id} className="community-card" onClick={() => setPage("community")}>
            <div className="comm-header">
              <div className="comm-icon" style={{ background: c.color + "22" }}>{c.icon}</div>
              <div style={{ flex: 1 }}>
                <div className="comm-name">{c.name}</div>
                {joined.includes(c.id) && <span className="chip chip-green" style={{ fontSize: 10, marginTop: 2 }}>✓ Joined</span>}
              </div>
              <button className={`btn btn-sm ${joined.includes(c.id) ? "btn-ghost" : "btn-primary"}`}
                onClick={e => { e.stopPropagation(); toggle(c.id); }}>
                {joined.includes(c.id) ? "Leave" : "Join"}
              </button>
            </div>
            <div className="comm-desc">{c.description}</div>
            <div className="comm-stats">
              <span className="comm-stat"><strong>{c.members.toLocaleString()}</strong> members</span>
              <span className="comm-stat"><strong>{c.posts.toLocaleString()}</strong> posts</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// PAGE: COMMUNITY
// ============================================================
function CommunityPage({ posts, onLike, onSave, toast, setPage, openPost }) {
  const c = MOCK_COMMUNITIES[1];
  const [joined, setJoined] = useState(true);
  const [tab, setTab] = useState("posts");

  return (
    <div className="content">
      <div style={{ borderRadius: "var(--radius-lg)", overflow: "hidden", marginBottom: 24 }}>
        <div style={{ height: 120, background: `linear-gradient(135deg, ${c.color}44, ${c.color}22)`, display: "flex", alignItems: "flex-end", padding: 20 }}>
          <div style={{ fontSize: 48 }}>{c.icon}</div>
        </div>
        <div className="card" style={{ borderTop: "none", borderRadius: "0 0 var(--radius-lg) var(--radius-lg)", padding: "16px 24px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 800 }}>{c.name}</div>
              <div style={{ fontSize: 14, color: "var(--text2)" }}>{c.description}</div>
            </div>
            <div style={{ marginLeft: "auto", display: "flex", gap: 10 }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontWeight: 700, fontSize: 18 }}>{c.members.toLocaleString()}</div>
                <div style={{ fontSize: 11, color: "var(--text3)" }}>Members</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontWeight: 700, fontSize: 18 }}>{c.posts.toLocaleString()}</div>
                <div style={{ fontSize: 11, color: "var(--text3)" }}>Posts</div>
              </div>
              <button className={`btn ${joined ? "btn-ghost" : "btn-primary"}`} onClick={() => { setJoined(!joined); toast(joined ? "Left community" : "Joined!", "success"); }}>
                {joined ? "✓ Joined" : "Join"}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="tabs">
        {["posts", "members", "rules"].map(t => (
          <button key={t} className={`tab ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === "posts" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {posts.slice(0, 3).map(p => <PostCard key={p.id} post={p} onLike={onLike} onSave={onSave} toast={toast} setPage={setPage} openPost={openPost} />)}
        </div>
      )}
      {tab === "members" && (
        <div className="card">
          {MOCK_MESSAGES.map(m => (
            <div key={m.id} className="user-row">
              <div className="avatar" style={{ width: 36, height: 36, fontSize: 12 }}>{m.avatar}</div>
              <div className="user-info">
                <div className="user-name">@{m.user}</div>
                <div className="user-handle">Active member</div>
              </div>
              {m.online && <div className="online-dot" />}
              <button className="btn btn-ghost btn-sm" onClick={() => toast("Following " + m.user, "success")}>Follow</button>
            </div>
          ))}
        </div>
      )}
      {tab === "rules" && (
        <div className="card">
          {["Be respectful and constructive", "No spam or self-promotion without value", "Posts must be relevant to the community topic", "Source your claims when making factual statements", "Use the search before posting to avoid duplicates"].map((r, i) => (
            <div key={i} style={{ padding: "12px 0", borderBottom: "1px solid var(--border)", display: "flex", gap: 12, fontSize: 14 }}>
              <span style={{ color: "var(--accent2)", fontWeight: 700, minWidth: 20 }}>{i + 1}.</span>
              <span style={{ color: "var(--text2)" }}>{r}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================
// PAGE: NOTIFICATIONS
// ============================================================
function NotificationsPage({ notifications, setNotifications, toast }) {
  const icons = { like: "❤️", comment: "💬", follow: "👤", mention: "@", community: "🌐" };

  // Clear unread badge immediately when the user opens this page
  useEffect(() => {
    setNotifications(ns => ns.map(x => ({ ...x, read: true })));
  }, [setNotifications]);

  const markAll = () => {
    setNotifications(ns => ns.map(x => ({ ...x, read: true })));
    toast("All marked as read", "info");
  };

  return (
    <div className="content" style={{ maxWidth: 680 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
        <div>
          <div className="page-title">🔔 Notifications</div>
          <div className="page-sub">Stay in the loop</div>
        </div>
        <button className="btn btn-ghost btn-sm" style={{ marginLeft: "auto" }} onClick={markAll}>Mark all read</button>
      </div>
      {notifications.map(n => (
        <div key={n.id} className={`notif-item ${n.read ? "" : "unread"}`} onClick={() => setNotifications(ns => ns.map(x => x.id === n.id ? { ...x, read: true } : x))}>
          <div className="notif-icon" style={{ background: n.read ? "var(--bg3)" : "var(--accent3)" }}>{icons[n.type]}</div>
          <div className="notif-text">
            <strong>@{n.user}</strong> {n.action} {n.target && <em style={{ color: "var(--accent2)" }}>"{n.target}"</em>}
            <div className="notif-time">{n.time} ago</div>
          </div>
          {!n.read && <span className="chip chip-accent" style={{ fontSize: 10 }}>New</span>}
        </div>
      ))}
    </div>
  );
}


// ============================================================
// PAGE: MESSAGES
// ============================================================
const COOLDOWN_MS = 5 * 60 * 1000; // 5 minutes

function MessagesPage({ toast, onClearUnread }) {
  const [active, setActive] = useState(0);
  const [chatsByThread, setChatsByThread] = useState({ 0: MOCK_CHAT });
  const [draft, setDraft] = useState("");
  const [threads, setThreads] = useState(() =>
    MOCK_MESSAGES.map(t => ({ ...t }))
  );
  const lastReplyAt = useRef({});
  const messagesEndRef = useRef(null);

  // clear sidebar badge the moment the page mounts
  useEffect(() => {
    setThreads(ts => {
      const total = ts.reduce((sum, t) => sum + (t.unread || 0), 0);
      if (total > 0) onClearUnread?.();
      return ts;
    });
    onClearUnread?.();
  }, []);

  const thread = threads[active];
  const messages = chatsByThread[active] ?? [];

  const openThread = (i) => {
    setActive(i);
    // clear unread badge immediately when thread is opened
    setThreads(ts => ts.map((t, idx) => idx === i ? { ...t, unread: 0 } : t));
    // seed chat for threads that haven't been opened yet
    if (!chatsByThread[i]) {
      setChatsByThread(prev => ({ ...prev, [i]: [] }));
    }
  };

  // scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatsByThread, active]);

  const send = () => {
    if (!draft.trim()) return;
    const now = Date.now();
    const myMsg = { id: now, from: "me", text: draft, time: "now", mine: true };
    setChatsByThread(prev => ({ ...prev, [active]: [...(prev[active] ?? []), myMsg] }));
    setDraft("");

    // only auto-reply if cooldown has passed
    const lastReply = lastReplyAt.current[active] ?? 0;
    if (now - lastReply >= COOLDOWN_MS) {
      lastReplyAt.current[active] = now;
      setTimeout(() => {
        const reply = { id: Date.now() + 1, from: thread.user, text: AIEngine.generateReply(), time: "now", mine: false };
        setChatsByThread(prev => ({ ...prev, [active]: [...(prev[active] ?? []), reply] }));
        // do NOT bump unread — user is already in this thread
      }, 1000);
    }
  };

  return (
    <div className="content">
      <div className="page-title">💬 Messages</div>
      <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: 20, height: "calc(100vh - 180px)" }}>
        <div className="card" style={{ overflow: "auto", padding: 12 }}>
          {threads.map((m, i) => (
            <div key={m.id} className={`msg-thread ${active === i ? "active" : ""}`} onClick={() => openThread(i)}>
              <div style={{ position: "relative" }}>
                <div className="avatar" style={{ width: 38, height: 38, fontSize: 12 }}>{m.avatar}</div>
                {m.online && <div className="online-dot" style={{ position: "absolute", bottom: 0, right: 0, border: "2px solid var(--bg2)" }} />}
              </div>
              <div style={{ flex: 1, overflow: "hidden" }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>@{m.user}</div>
                <div className="msg-preview">{m.lastMessage}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: "var(--text3)" }}>{m.time}</div>
                {m.unread > 0 && <div className="msg-unread-badge" style={{ marginTop: 4 }}>{m.unread}</div>}
              </div>
            </div>
          ))}
        </div>
        <div className="card" style={{ display: "flex", flexDirection: "column", padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 12 }}>
            <div className="avatar" style={{ width: 34, height: 34, fontSize: 12 }}>{thread.avatar}</div>
            <div>
              <div style={{ fontWeight: 700 }}>@{thread.user}</div>
              <div style={{ fontSize: 12, color: thread.online ? "var(--green)" : "var(--text3)" }}>{thread.online ? "● Online" : "Offline"}</div>
            </div>
          </div>
          <div style={{ flex: 1, overflow: "auto", padding: 20, display: "flex", flexDirection: "column", gap: 12 }}>
            {messages.map(m => (
              <div key={m.id} style={{ display: "flex", justifyContent: m.mine ? "flex-end" : "flex-start" }}>
                <div className={`bubble ${m.mine ? "mine" : "theirs"}`}>{m.text}</div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          <div style={{ padding: "14px 20px", borderTop: "1px solid var(--border)", display: "flex", gap: 10 }}>
            <input className="input" style={{ flex: 1 }} placeholder="Type a message..." value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => e.key === "Enter" && send()} />
            <button className="btn btn-primary" onClick={send}>Send →</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// PAGE: PROFILE
// ============================================================
function ProfilePage({ user, posts, userPosts, onLike, onSave, toast, setPage, openPost }) {
  const [tab, setTab] = useState("posts");
  const [following, setFollowing] = useState(false);
  const myPosts = userPosts ?? [];

  return (
    <div className="content">
      <div className="card card-lg" style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 20 }}>
          {user.avatarUrl ? (
            <img src={user.avatarUrl} alt={user.name} style={{ width: 72, height: 72, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }} />
          ) : (
            <div className="avatar" style={{ width: 72, height: 72, fontSize: 24, flexShrink: 0, background: user.avatarColor || undefined }}>{user.initials}</div>
          )}
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 800 }}>{user.name}</div>
            <div style={{ color: "var(--text3)", marginBottom: 8 }}>@{user.handle}</div>
            <div style={{ fontSize: 14, color: "var(--text2)", marginBottom: 14, lineHeight: 1.6 }}>
              {user.bio || "No bio yet."}
            </div>
            <div style={{ display: "flex", gap: 20, marginBottom: 14 }}>
              {[{ v: user.followers ?? 0, l: "Followers" }, { v: user.following ?? 0, l: "Following" }, { v: myPosts.length, l: "Posts" }, { v: user.karma ?? 0, l: "Karma" }].map(s => (
                <div key={s.l} style={{ textAlign: "center" }}>
                  <div style={{ fontWeight: 700, fontSize: 17 }}>{s.v}</div>
                  <div style={{ fontSize: 11, color: "var(--text3)" }}>{s.l}</div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button className={`btn ${following ? "btn-ghost" : "btn-primary"}`} onClick={() => { setFollowing(!following); toast(following ? "Unfollowed" : "Following!", "success"); }}>
                {following ? "✓ Following" : "Follow"}
              </button>
              <button className="btn btn-ghost" onClick={() => setPage("messages")}>💬 Message</button>
              <button className="btn btn-ghost" onClick={() => setPage("editprofile")}>✏️ Edit</button>
            </div>
          </div>
        </div>
      </div>

      <div className="tabs">
        {["posts", "comments", "saved", "about"].map(t => (
          <button key={t} className={`tab ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === "posts" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {myPosts.length === 0
            ? <div className="empty-state"><div className="icon">📝</div><p>No posts yet. Create your first post!</p></div>
            : myPosts.map(p => <PostCard key={p.id} post={p} onLike={onLike} onSave={onSave} toast={toast} setPage={setPage} openPost={openPost} />)
          }
        </div>
      )}
      {tab === "saved" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {posts.filter(p => p.saved).length === 0 ? (
            <div className="empty-state"><div className="icon">🔖</div><p>No saved posts yet.</p></div>
          ) : posts.filter(p => p.saved).map(p => <PostCard key={p.id} post={p} onLike={onLike} onSave={onSave} toast={toast} setPage={setPage} openPost={openPost} />)}
        </div>
      )}
      {tab === "about" && (
        <div className="card">
          {[["Joined", user.joinedDate || "Recently"], ["Location", user.location || "—"], ["Website", user.website || "—"], ["Interests", (user.interests || []).join(", ") || "—"]].map(([k, v]) => (
            <div key={k} style={{ display: "flex", padding: "12px 0", borderBottom: "1px solid var(--border)" }}>
              <span style={{ color: "var(--text3)", fontSize: 13, minWidth: 120 }}>{k}</span>
              <span style={{ color: "var(--text2)", fontSize: 14 }}>{v}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================
// PAGE: EDIT PROFILE
// ============================================================
function EditProfilePage({ user, toast, setPage, onUpdateUser }) {
  const [form, setForm] = useState({ name: user.name, handle: user.handle, bio: user.bio || "Builder, writer, open-source contributor.", location: user.location || "San Francisco, CA", website: user.website || "nexus.io/@" + user.handle });
  const [avatarFile, setAvatarFile] = useState(null);
  const fileInputRef = useRef(null);
  const update = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (file && file.size <= 5 * 1024 * 1024) {
      setAvatarFile(file);
      toast("Avatar selected! Save to apply.", "info");
    } else {
      toast("File too large. Max 5MB.", "error");
    }
  };

  const save = () => {
    if (!form.name.trim() || !form.handle.trim()) { toast("Name and username are required", "error"); return; }
    const updated = { ...form };
    if (avatarFile) {
      updated.avatarUrl = URL.createObjectURL(avatarFile);
    }
    onUpdateUser(updated);
    toast("Profile updated!", "success");
    setPage("profile");
  };

  return (
    <div className="content" style={{ maxWidth: 640 }}>
      <div className="page-title">✏️ Edit Profile</div>
      <div className="page-sub">Update your public profile information</div>
      <div className="card">
        <div style={{ display: "flex", gap: 20, marginBottom: 24, alignItems: "center" }}>
          {user.avatarUrl ? (
            <img src={user.avatarUrl} alt={user.name} style={{ width: 72, height: 72, borderRadius: "50%", objectFit: "cover" }} />
          ) : (
            <div className="avatar" style={{ width: 72, height: 72, fontSize: 24 }}>{user.initials}</div>
          )}
          <div>
            <input type="file" ref={fileInputRef} onChange={handleAvatarChange} accept="image/*" style={{ display: "none" }} />
            <button className="btn btn-ghost btn-sm" onClick={() => fileInputRef.current?.click()}>Change Avatar</button>
            <div style={{ fontSize: 12, color: "var(--text3)", marginTop: 6 }}>JPG, PNG or GIF. Max 5MB.</div>
          </div>
        </div>
        {[["Display Name", "name", "text"], ["Username", "handle", "text"], ["Bio", "bio", "textarea"], ["Location", "location", "text"], ["Website", "website", "text"]].map(([label, key, type]) => (
          <div key={key} className="form-group">
            <label className="label">{t(label)}</label>
            {type === "textarea" ? (
              <textarea className="input textarea" style={{ minHeight: 80 }} value={form[key]} onChange={update(key)} />
            ) : (
              <input type="text" className="input" value={form[key]} onChange={update(key)} />
            )}
          </div>
        ))}
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn btn-primary" onClick={save}>Save Changes</button>
          <button className="btn btn-ghost" onClick={() => setPage("profile")}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// PAGE: CREATE POST
// ============================================================
function CreatePostPage({ toast, setPage, onAddPost, user }) {
  const [form, setForm] = useState({ title: "", body: "", community: "", tags: "" });
  const [aiLoading, setAiLoading] = useState(false);
  const update = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const suggestTitle = () => {
    setAiLoading(true);
    setTimeout(() => { setForm(f => ({ ...f, title: AIEngine.generateTitle() })); setAiLoading(false); }, 600);
  };

  const submit = () => {
    if (!form.title || !form.body) { toast("Title and body required", "error"); return; }
    const community = MOCK_COMMUNITIES.find(c => c.slug === form.community);
    const initials = user.initials || "ME";
    const newPost = {
      id: Date.now(),
      title: form.title,
      content: form.body,
      author: user.handle || "me",
      authorAvatar: initials,
      community: community ? community.name : "General",
      upvotes: 0,
      comments: 0,
      time: "just now",
      saved: false,
      liked: false,
      tags: form.tags ? form.tags.split(",").map(t => t.trim()).filter(Boolean) : [],
    };
    onAddPost(newPost);
    toast("Post published! 🎉", "success");
    setPage("explore");
  };

  return (
    <div className="content" style={{ maxWidth: 720 }}>
      <div className="page-title">✏️ Create Post</div>
      <div className="page-sub">Share your idea with the community</div>
      <div className="card">
        <div className="form-group">
          <label className="label">Community</label>
          <select className="input select" value={form.community} onChange={update("community")}>
            <option value="">Select a community...</option>
            {MOCK_COMMUNITIES.map(c => <option key={c.id} value={c.slug}>{c.icon} {c.name}</option>)}
          </select>
        </div>
        <div className="form-group">
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <label className="label" style={{ margin: 0 }}>Title</label>
            <button className="btn btn-ghost btn-sm" onClick={suggestTitle} style={{ marginLeft: "auto" }}>
              {aiLoading ? "✨ Thinking..." : "✨ AI Suggest"}
            </button>
          </div>
          <input type="text" className="input" placeholder="Write a clear, compelling title..." value={form.title} onChange={update("title")} />
        </div>
        <div className="form-group">
          <label className="label">Body</label>
          <textarea className="input textarea" style={{ minHeight: 200 }} placeholder="Share your thoughts, ideas, or questions..." value={form.body} onChange={update("body")} />
        </div>
        <div className="form-group">
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <label className="label" style={{ margin: 0 }}>Tags</label>
            <button className="btn btn-ghost btn-sm" onClick={() => setForm(f => ({ ...f, tags: AIEngine.generateTags().join(", ") }))} style={{ marginLeft: "auto" }}>✨ AI Tags</button>
          </div>
          <input type="text" className="input" placeholder="e.g. ai, startups, productivity" value={form.tags} onChange={update("tags")} />
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn btn-primary" onClick={submit}>Publish Post 🚀</button>
          <button className="btn btn-ghost" onClick={() => setPage("explore")}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// PAGE: AI ASSISTANT
// ============================================================
function AIAssistantPage({ toast }) {
  const [input, setInput] = useState("");
  const [history, setHistory] = useState([
    { role: "assistant", text: "Hi! I'm your AI writing assistant. I can help you:\n\n• Suggest post titles\n• Generate relevant tags\n• Summarize content\n• Brainstorm post ideas\n• Write opening paragraphs\n\nWhat would you like to work on?" }
  ]);
  const [loading, setLoading] = useState(false);
  const messagesRef = useRef(null);

  const tools = [
    { label: "📝 Suggest Post Title", action: () => setInput("Suggest a compelling post title for the AI community") },
    { label: "🏷️ Generate Tags", action: () => setInput("Generate relevant tags for a post about async workflows") },
    { label: "📋 Summarize Content", action: () => setInput("Summarize key points about community building strategies") },
    { label: "💡 Brainstorm Ideas", action: () => setInput("Give me 5 post ideas for the DevCraft community") },
    { label: "✍️ Write Opening", action: () => setInput("Write a compelling opening paragraph for a post about remote work") },
  ];

  const getResponse = (msg) => {
    const lower = msg.toLowerCase();
    const t1 = AIEngine.generateTitle();
    const t2 = AIEngine.generateTitle();
    if (lower.includes("title") || lower.includes("headline"))
      return `Here are two title suggestions:\n\n• "${t1}"\n• "${t2}"\n\n💡 These are pre-generated examples. Connect an OpenAI key for personalised suggestions.`;
    if (lower.includes("tag"))
      return `Suggested tags: ${AIEngine.generateTags().map(t => "#" + t).join(", ")}\n\n💡 These are pre-generated examples based on trending topics.`;
    if (lower.includes("summar"))
      return `Summary:\n\n${AIEngine.generateSummary()}\n\n💡 This is a pre-generated example summary.`;
    if (lower.includes("idea") || lower.includes("brainstorm"))
      return `Here are 5 post ideas:\n\n1. ${AIEngine.generateTitle()}\n2. ${AIEngine.generateTitle()}\n3. ${AIEngine.generateTitle()}\n4. ${AIEngine.generateTitle()}\n5. ${AIEngine.generateTitle()}\n\n💡 These are pre-generated examples.`;
    if (lower.includes("write") || lower.includes("opening") || lower.includes("paragraph"))
      return `Here's an opening paragraph:\n\n"${AIEngine.generateReply()}"\n\n💡 This is a pre-generated example. Add an OpenAI key for custom writing.`;
    // fallback for unrecognised input
    return `I'm not sure I understood that. I can help you with:\n\n• 📝 Post title suggestions — try "suggest a title"
• 🏷️ Tag generation — try "generate tags"
• 📋 Content summaries — try "summarize this"
• 💡 Brainstorming — try "give me post ideas"
• ✍️ Writing help — try "write an opening"

Or use the Quick Actions on the right to get started!`;
  };

  const send = () => {
    if (!input.trim() || loading) return;
    const msg = input;
    setInput("");
    setHistory(h => [...h, { role: "user", text: msg }]);
    setLoading(true);
    setTimeout(() => {
      setHistory(h => [...h, { role: "assistant", text: getResponse(msg) }]);
      setLoading(false);
      setTimeout(() => messagesRef.current?.scrollTo({ top: 99999, behavior: "smooth" }), 50);
    }, 600 + Math.random() * 400);
  };

  // Demo AI Mode: strictly mock responses only (no external providers)
  return (
    <div className="content">
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 24 }}>
        <div style={{ width: 48, height: 48, borderRadius: 12, background: "linear-gradient(135deg, var(--accent), var(--pink))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>🤖</div>
        <div style={{ flex: 1 }}>
          <div className="page-title" style={{ marginBottom: 2 }}>AI Assistant</div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ fontSize: 13, color: "var(--green)", fontWeight: 600 }}>● Demo AI Mode · Mock responses only</div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, padding: "3px 10px", borderRadius: 9999, background: "rgba(29,155,240,0.12)", border: "1px solid rgba(29,155,240,0.25)", color: "var(--accent2)", fontWeight: 700 }}>
              <span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--accent2)", display: "inline-block" }} />
              Demo AI Mode
            </div>
          </div>
        </div>
      </div>

      {/* Generated responses disclaimer */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 16px", borderRadius: 10, background: "rgba(255,149,0,0.08)", border: "1px solid rgba(255,149,0,0.2)", marginBottom: 20, fontSize: 13, color: "var(--amber)" }}>
        <span>⚠️</span>
        <span>All responses are <strong>pre-generated demo outputs</strong> — frontend-only demo. No provider API keys are used.</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 280px", gap: 20 }}>
        <div className="card" style={{ display: "flex", flexDirection: "column", height: 520, padding: 0, overflow: "hidden" }}>
          <div ref={messagesRef} style={{ flex: 1, overflow: "auto", padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
            {history.map((m, i) => (
              <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", flexDirection: m.role === "user" ? "row-reverse" : "row" }}>
                {m.role === "assistant" && <div style={{ width: 32, height: 32, borderRadius: 8, background: "var(--accent3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>🤖</div>}
                <div style={{ background: m.role === "user" ? "var(--accent)" : "var(--bg3)", color: m.role === "user" ? "white" : "var(--text)", padding: "10px 14px", borderRadius: 12, fontSize: 14, lineHeight: 1.7, maxWidth: "80%", whiteSpace: "pre-wrap" }}>
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: "var(--accent3)", display: "flex", alignItems: "center", justifyContent: "center" }}>🤖</div>
                <div style={{ background: "var(--bg3)", padding: "12px 16px", borderRadius: 12, display: "flex", gap: 4 }}>
                  {[0, 1, 2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--text3)", animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite` }} />)}
                </div>
              </div>
            )}
          </div>
          <div style={{ padding: 16, borderTop: "1px solid var(--border)", display: "flex", gap: 10 }}>
            <input className="input" style={{ flex: 1 }} placeholder="e.g. suggest a title, generate tags, brainstorm ideas..." value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && send()} />
            <button className="btn btn-primary" onClick={send}>Send →</button>
          </div>
        </div>

        <div>
          <div className="section-title">Quick Actions</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {tools.map((t, i) => (
              <button key={i} className="btn btn-ghost" style={{ justifyContent: "flex-start", textAlign: "left" }} onClick={t.action}>{t.label}</button>
            ))}
          </div>
          <div style={{ marginTop: 20 }}>
            <div className="section-title">What I can do</div>
            <div className="card" style={{ background: "var(--bg3)", padding: 14 }}>
              {["Post title generation", "Smart tag suggestions", "Content summarization", "Brainstorming ideas", "Reply suggestions", "Opening paragraphs"].map(c => (
                <div key={c} style={{ fontSize: 13, color: "var(--text2)", padding: "6px 0", borderBottom: "1px solid var(--border)", display: "flex", gap: 8 }}>
                  <span style={{ color: "var(--green)" }}>✓</span> {c}
                </div>
              ))}
            </div>
          </div>
          <div style={{ marginTop: 16, padding: "12px 14px", borderRadius: 10, background: "var(--bg3)", border: "1px solid var(--border)", fontSize: 12, color: "var(--text3)", lineHeight: 1.6 }}>
            ℹ️ Frontend-only demo: AI is mocked locally. Real provider integrations require a backend.
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// PAGE: ANALYTICS
// ============================================================
function AnalyticsPage() {
  const [range, setRange] = useState("7d");
  const metrics = [
    { label: "Post Views", value: "24,891", change: "+18%", pos: true },
    { label: "Engagement Rate", value: "8.4%", change: "+2.1%", pos: true },
    { label: "New Followers", value: "142", change: "+34%", pos: true },
    { label: "Replies Received", value: "381", change: "-3%", pos: false },
  ];
  const topPosts = MOCK_POSTS.sort((a, b) => b.upvotes - a.upvotes).slice(0, 4);

  return (
    <div className="content">
      <div style={{ display: "flex", alignItems: "center", marginBottom: 24 }}>
        <div>
          <div className="page-title">📊 Analytics</div>
          <div className="page-sub">Performance insights for your content</div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
          {["7d", "30d", "90d"].map(r => (
            <button key={r} className={`btn btn-sm ${range === r ? "btn-primary" : "btn-ghost"}`} onClick={() => setRange(r)}>{r}</button>
          ))}
        </div>
      </div>

      <div className="stat-grid">
        {metrics.map(m => (
          <div key={m.label} className="stat-card">
            <div className="stat-label">{m.label}</div>
            <div className="stat-value">{m.value}</div>
            <div className={`stat-change ${m.pos ? "pos" : "neg"}`}>{m.change} vs last period</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
        <div className="card">
          <div className="section-title">📈 Views Over Time</div>
          <div style={{ height: 120, display: "flex", alignItems: "flex-end", gap: 4 }}>
            {[40, 65, 55, 80, 70, 95, 88].map((v, i) => (
              <div key={i} style={{ flex: 1, background: "var(--accent)", borderRadius: "4px 4px 0 0", height: v + "%", opacity: 0.6 + (i / 14) }} />
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 11, color: "var(--text3)" }}>
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(d => <span key={d}>{d}</span>)}
          </div>
        </div>
        <div className="card">
          <div className="section-title">🌐 Traffic Sources</div>
          {[{ label: "Explore Feed", pct: 48 }, { label: "Community Pages", pct: 31 }, { label: "Direct Links", pct: 14 }, { label: "Search", pct: 7 }].map(s => (
            <div key={s.label} style={{ marginBottom: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                <span style={{ color: "var(--text2)" }}>{s.label}</span>
                <span style={{ color: "var(--text)", fontWeight: 600 }}>{s.pct}%</span>
              </div>
              <div className="progress-bar"><div className="progress-fill" style={{ width: s.pct + "%" }} /></div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="section-title">🏆 Top Performing Posts</div>
        {topPosts.map((p, i) => (
          <div key={p.id} className="trend-item">
            <div className="trend-rank">0{i + 1}</div>
            <div className="trend-info">
              <div className="trend-topic">{p.title}</div>
              <div className="trend-sub">{p.community} · {p.upvotes.toLocaleString()} upvotes · {p.comments} comments</div>
            </div>
            <span className="chip chip-green">+{Math.floor(Math.random() * 20 + 5)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// PAGE: ADMIN
// ============================================================
function AdminPage({ posts, toast }) {
  const [tab, setTab] = useState("overview");
  const reports = [
    { id: 1, type: "Spam", reporter: "nova_signal", target: "Post: Why decentralized...", status: "pending" },
    { id: 2, type: "Harassment", reporter: "kairo_dev", target: "Comment: Hard disagree...", status: "reviewing" },
    { id: 3, type: "Misinformation", reporter: "synth_mae", target: "Post: AI tool comparison", status: "resolved" },
  ];

  return (
    <div className="content">
      <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 20 }}>
        <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(239,68,68,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🛡️</div>
        <div>
          <div className="page-title" style={{ marginBottom: 0 }}>Admin Panel</div>
          <div style={{ fontSize: 12, color: "var(--red)" }}>● Restricted Access</div>
        </div>
      </div>

      <div className="stat-grid">
        {[{ label: "Total Users", value: "124,819" }, { label: "Active Posts", value: "48,291" }, { label: "Pending Reports", value: "12" }, { label: "Banned Users", value: "342" }].map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="tabs">
        {["overview", "reports", "users", "moderation"].map(t => (
          <button key={t} className={`tab ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>{t.charAt(0).toUpperCase() + t.slice(1)}</button>
        ))}
      </div>

      {tab === "reports" && (
        <div className="card">
          <div className="section-title">⚠️ Content Reports</div>
          {reports.map(r => (
            <div key={r.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 0", borderBottom: "1px solid var(--border)" }}>
              <span className={`chip ${r.status === "pending" ? "chip-amber" : r.status === "reviewing" ? "chip-accent" : "chip-green"}`}>{r.status}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{r.type}</div>
                <div style={{ fontSize: 12, color: "var(--text3)" }}>Reported by @{r.reporter} · {r.target}</div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button className="btn btn-success btn-sm" onClick={() => toast("Report resolved", "success")}>Resolve</button>
                <button className="btn btn-danger btn-sm" onClick={() => toast("Content removed", "info")}>Remove</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "users" && (
        <div className="card">
          <div className="section-title">👤 User Management</div>
          {MOCK_MESSAGES.map(u => (
            <div key={u.id} className="user-row">
              <div className="avatar" style={{ width: 36, height: 36, fontSize: 12 }}>{u.avatar}</div>
              <div className="user-info">
                <div className="user-name">@{u.user}</div>
                <div className="user-handle">{u.online ? "Online" : "Offline"} · Member since Jan 2024</div>
              </div>
              <span className="chip chip-green">Active</span>
              <button className="btn btn-danger btn-sm" onClick={() => toast("User warned", "info")}>Warn</button>
              <button className="btn btn-ghost btn-sm" onClick={() => toast("User suspended", "info")}>Suspend</button>
            </div>
          ))}
        </div>
      )}

      {tab === "overview" && (
        <div className="card">
          <div className="section-title">🤖 AI Moderation Queue</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {["Detected potential spam in r/StartupHQ", "Unusual activity pattern from user @flux_mind", "High-velocity posting detected - review recommended", "Content flagged by community vote threshold"].map((item, i) => (
              <div key={i} style={{ display: "flex", gap: 12, padding: "12px 14px", background: "var(--bg3)", borderRadius: 8 }}>
                <span style={{ color: "var(--amber)" }}>⚠️</span>
                <span style={{ fontSize: 14, color: "var(--text2)", flex: 1 }}>{item}</span>
                <button className="btn btn-ghost btn-sm" onClick={() => toast("Reviewed", "success")}>Review</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// PAGE: SETTINGS
// ============================================================
function SettingsPage({ toast, darkMode, onToggleDarkMode }) {
  const [settings, setSettings] = useState({ notifications: true, aiSuggestions: true, emailDigest: false, twoFactor: false, publicProfile: true });

  const toggle = (k) => {
    if (k === "darkMode") {
      onToggleDarkMode();
    } else {
      setSettings(s => ({ ...s, [k]: !s[k] }));
    }
    toast("Setting updated", "success");
  };

  const allSettings = { ...settings, darkMode };

  return (
    <div className="content" style={{ maxWidth: 660 }}>
      <div className="page-title">⚙️ Settings</div>
      <div className="page-sub">Manage your account preferences</div>

      {[
        { title: "Preferences", items: [{ k: "notifications", label: "Push Notifications", desc: "Receive in-app notifications" }, { k: "emailDigest", label: "Email Digest", desc: "Weekly summary of activity" }, { k: "darkMode", label: "Dark Mode", desc: "Use dark color scheme" }] },
        // allSettings used below for rendering
        { title: "AI Features", items: [{ k: "aiSuggestions", label: "AI Reply Suggestions", desc: "Get AI-powered comment suggestions" }] },
        { title: "Privacy & Security", items: [{ k: "publicProfile", label: "Public Profile", desc: "Allow others to view your profile" }, { k: "twoFactor", label: "Two-Factor Auth", desc: "Extra layer of account security" }] },
      ].map(section => (
        <div key={section.title} className="card" style={{ marginBottom: 16 }}>
          <div className="section-title">{section.title}</div>
          {section.items.map(item => (
            <div key={item.k} style={{ display: "flex", alignItems: "center", padding: "14px 0", borderBottom: "1px solid var(--border)" }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{item.label}</div>
                <div style={{ fontSize: 12, color: "var(--text3)" }}>{item.desc}</div>
              </div>
              <div style={{ width: 44, height: 24, borderRadius: 12, background: allSettings[item.k] ? "var(--accent)" : "var(--bg4)", cursor: "pointer", position: "relative", transition: "background 0.2s" }} onClick={() => toggle(item.k)}>
                <div style={{ width: 18, height: 18, borderRadius: "50%", background: "white", position: "absolute", top: 3, left: allSettings[item.k] ? 23 : 3, transition: "left 0.2s" }} />
              </div>
            </div>
          ))}
        </div>
      ))}

      <div className="card" style={{ border: "1px solid rgba(239,68,68,0.2)" }}>
        <div className="section-title" style={{ color: "var(--red)" }}>Danger Zone</div>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn btn-danger" onClick={() => toast("Account deactivated (demo only)", "error")}>Deactivate Account</button>
          <button className="btn btn-danger" onClick={() => toast("Data export requested", "info")}>Export Data</button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// PAGE: SEARCH
// ============================================================
function SearchPage({ query, posts, onLike, onSave, toast, setPage, openPost }) {
  const results = posts.filter(p => p.title.toLowerCase().includes(query.toLowerCase()) || p.tags.some(t => t.includes(query.toLowerCase())));

  return (
    <div className="content">
      <div className="page-title">🔍 Search Results</div>
      <div className="page-sub">{results.length} results for "{query}"</div>
      {results.length === 0 ? (
        <div className="empty-state"><div className="icon">🔎</div><p>No results found. Try different keywords.</p></div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {results.map(p => <PostCard key={p.id} post={p} onLike={onLike} onSave={onSave} toast={toast} setPage={setPage} openPost={openPost} />)}
        </div>
      )}
    </div>
  );
}

// ============================================================
// PAGE: TRENDING
// ============================================================
function TrendingPage({ posts, onLike, onSave, toast, setPage, openPost }) {
  const trends = [
    { topic: "#AIBuilders", posts: "2.4K posts", change: "↑ 38%" },
    { topic: "#AsyncFirst", posts: "1.8K posts", change: "↑ 24%" },
    { topic: "#BuildInPublic", posts: "3.1K posts", change: "↑ 19%" },
    { topic: "#LocalAI", posts: "891 posts", change: "↑ 67%" },
    { topic: "#OpenSource", posts: "4.2K posts", change: "↑ 12%" },
  ];

  return (
    <div className="content">
      <div className="page-title">📈 Trending</div>
      <div className="page-sub">What's buzzing across all communities right now</div>
      <div className="two-col">
        <div>
          <div className="section-title">🔥 Hot Posts</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[...posts].sort((a, b) => b.upvotes - a.upvotes).map(p => <PostCard key={p.id} post={p} onLike={onLike} onSave={onSave} toast={toast} setPage={setPage} openPost={openPost} />)}
          </div>
        </div>
        <div className="sidebar-right">
          <div className="section-title">🏷️ Trending Topics</div>
          <div className="card">
            {trends.map((t, i) => (
              <div key={i} className="trend-item" style={{ cursor: "pointer" }}>
                <div className="trend-rank">0{i + 1}</div>
                <div className="trend-info">
                  <div className="trend-topic">{t.topic}</div>
                  <div className="trend-sub">{t.posts}</div>
                </div>
                <span className="chip chip-green" style={{ fontSize: 11 }}>{t.change}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// PAGE: SAVED
// ============================================================
function SavedPage({ posts, onLike, onSave, toast, setPage, openPost }) {
  const saved = posts.filter(p => p.saved);
  return (
    <div className="content">
      <div className="page-title">🔖 Saved Posts</div>
      <div className="page-sub">{saved.length} saved items</div>
      {saved.length === 0 ? (
        <div className="empty-state"><div className="icon">🔖</div><p>Nothing saved yet. Bookmark posts to find them here.</p></div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {saved.map(p => <PostCard key={p.id} post={p} onLike={onLike} onSave={onSave} toast={toast} setPage={setPage} openPost={openPost} />)}
        </div>
      )}
    </div>
  );
}

// ============================================================
// DEMO AUTH (in-memory only)
// ============================================================
// Frontend-only demo mode: we do NOT persist credentials to localStorage.
// Authentication is simulated and resets on refresh.
const DEMO_AUTH = { enabled: true };


const INTEREST_OPTIONS = [
  { id: "ai", label: "AI & ML", icon: "🤖" },
  { id: "startups", label: "Startups", icon: "🚀" },
  { id: "devtools", label: "Dev Tools", icon: "🛠️" },
  { id: "design", label: "Design", icon: "🎨" },
  { id: "oss", label: "Open Source", icon: "📦" },
  { id: "remote", label: "Remote Work", icon: "🌐" },
  { id: "web3", label: "Web3", icon: "⛓️" },
  { id: "productivity", label: "Productivity", icon: "⚡" },
  { id: "community", label: "Community", icon: "🤝" },
  { id: "culture", label: "Tech Culture", icon: "💬" },
];

const AVATAR_COLORS = [
  "linear-gradient(135deg,#1d9bf0,#f91880)",
  "linear-gradient(135deg,#00ba7c,#1d9bf0)",
  "linear-gradient(135deg,#f91880,#ff9500)",
  "linear-gradient(135deg,#8b5cf6,#1d9bf0)",
  "linear-gradient(135deg,#ff4500,#f91880)",
  "linear-gradient(135deg,#00ba7c,#8b5cf6)",
];

// ============================================================
// PAGE: AUTH (Login + Multi-step Register)
// ============================================================
function AuthPage({ mode, setPage, toast, onLogin }) {
  const isLogin = mode === "login";

  // --- LOGIN ---
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const handleLogin = () => {
    // Demo Mode — No real authentication.
    // We accept any email/password and only simulate a session in memory.
    if (!loginForm.email || !loginForm.password) { toast("Please fill all fields (demo)", "error"); return; }

    const nameFromEmail = loginForm.email.split("@")[0] || "Demo User";
    const initials = nameFromEmail.split(/[._-]/).filter(Boolean).map(w => w[0]).join("").toUpperCase().slice(0, 2) || "DU";

    const acc = {
      name: nameFromEmail.replace(/\./g, " ").replace(/_/g, " ").replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase()),
      handle: nameFromEmail.toLowerCase().replace(/[^a-z0-9_]/g, "_"),
      initials,
      bio: "Frontend-only demo profile.",
      location: "—",
      website: "—",
      avatarUrl: null,
      avatarColor: null,
      followers: 0,
      following: 0,
      karma: 0,
      joinedDate: new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" }),
      interests: [],
      email: loginForm.email,
    };

    toast("Demo login successful. No real authentication.", "success");
    onLogin(acc);
  };

  // --- REGISTER STEPS ---
  const [step, setStep] = useState(1);
  const [reg, setReg] = useState({ name: "", email: "", password: "", handle: "", bio: "", gender: "", avatarColor: AVATAR_COLORS[0], interests: [], allowNotifs: true, allowAnalytics: false, agreedRules: false, agreedPrivacy: false });
  const upd = k => e => setReg(r => ({ ...r, [k]: e.target.value }));
  const tog = k => setReg(r => ({ ...r, [k]: !r[k] }));

  const nextStep1 = () => {
    // Demo Mode — password is never persisted.
    if (!reg.name.trim() || !reg.email.trim()) { toast("Name and email are required (demo)", "error"); return; }
    // We keep the password input only for UX consistency, but do not store/compare it.
    setStep(2);
  };
  const nextStep2 = () => {
    if (!reg.handle.trim()) { toast("Username is required", "error"); return; }
    if (!/^[a-z0-9_]+$/.test(reg.handle)) { toast("Username: only lowercase letters, numbers, underscores", "error"); return; }
    setStep(3);
  };
  const nextStep3 = () => {
    if (reg.interests.length < 2) { toast("Pick at least 2 interests", "error"); return; }
    setStep(4);
  };
  const finishRegister = () => {
    if (!reg.agreedRules || !reg.agreedPrivacy) { toast("You must agree to the rules and privacy policy (demo)", "error"); return; }

    // Demo Mode — create an in-memory profile only.
    // IMPORTANT: we do NOT store password or credentials.
    const initials = reg.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);

    const acc = {
      name: reg.name,
      handle: reg.handle || reg.email.split("@")[0].toLowerCase(),
      initials,
      bio: reg.bio || "Frontend-only demo profile.",
      location: "—",
      website: "—",
      avatarUrl: null,
      avatarColor: reg.avatarColor,
      followers: 0,
      following: 0,
      karma: 0,
      joinedDate: new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" }),
      interests: reg.interests || [],
      email: reg.email,
      // no password field
    };

    toast("Demo account created. No real authentication.", "success");
    onLogin(acc);
  };

  const toggleInterest = (id) => setReg(r => ({ ...r, interests: r.interests.includes(id) ? r.interests.filter(x => x !== id) : [...r.interests, id] }));

  const stepLabels = ["Account", "Profile", "Interests", "Permissions"];

  if (isLogin) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, background: "var(--bg)" }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
          <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div className="logo-text" style={{ fontSize: 32, marginBottom: 8 }}>Nex<span style={{ color: "var(--accent)" }}>us</span></div>
          <div style={{ color: "var(--text3)", fontSize: 15 }}>Demo Authentication Mode</div>
          <div style={{ marginTop: 10, display: "inline-flex", padding: "6px 14px", borderRadius: 9999, background: "rgba(244,33,46,0.1)", border: "1px solid rgba(244,33,46,0.25)", color: "var(--red)", fontWeight: 800, fontSize: 13 }}>
            Demo Mode — No real authentication
          </div>
        </div>
        <div className="card card-lg">
          <div className="form-group">
            <div style={{ fontSize: 12, color: "var(--text3)", marginBottom: 10, lineHeight: 1.6 }}>
              Frontend-only demo: credentials are not persisted, and authentication is simulated.
            </div>
            <label className="label">Email</label>
            <input className="input" type="email" placeholder="you@example.com" value={loginForm.email} onChange={e => setLoginForm(f => ({ ...f, email: e.target.value }))} onKeyDown={e => e.key === "Enter" && handleLogin()} />
          </div>
          <div className="form-group">
            <label className="label">Password</label>
            <input className="input" type="password" placeholder="Your password" value={loginForm.password} onChange={e => setLoginForm(f => ({ ...f, password: e.target.value }))} onKeyDown={e => e.key === "Enter" && handleLogin()} />
          </div>
          <button className="btn btn-primary" style={{ width: "100%", justifyContent: "center", marginBottom: 12 }} onClick={handleLogin}>Sign In →</button>
          <div style={{ textAlign: "center", fontSize: 13, color: "var(--text3)" }}>
            Don't have an account?{" "}
            <span style={{ color: "var(--accent)", cursor: "pointer", fontWeight: 700 }} onClick={() => setPage("register")}>Sign up</span>
          </div>
        </div>
      </div>
    </div>
  );

  // REGISTER — multi-step
  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, background: "var(--bg)" }}>
      <div style={{ width: "100%", maxWidth: 480 }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div className="logo-text" style={{ fontSize: 32, marginBottom: 8 }}>Nex<span style={{ color: "var(--accent)" }}>us</span></div>
              <div style={{ color: "var(--text3)", fontSize: 15 }}>Demo Authentication Mode</div>
              <div style={{ marginTop: 10, display: "inline-flex", padding: "6px 14px", borderRadius: 9999, background: "rgba(244,33,46,0.1)", border: "1px solid rgba(244,33,46,0.25)", color: "var(--red)", fontWeight: 800, fontSize: 13 }}>
                Demo Mode — No real authentication
              </div>
        </div>

        {/* Step indicator */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0, marginBottom: 28 }}>
          {stepLabels.map((label, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center" }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                <div style={{ width: 32, height: 32, borderRadius: "50%", background: step > i + 1 ? "var(--green)" : step === i + 1 ? "var(--accent)" : "var(--bg4)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: step >= i + 1 ? "white" : "var(--text3)", transition: "all 0.3s" }}>
                  {step > i + 1 ? "✓" : i + 1}
                </div>
                <div style={{ fontSize: 11, color: step === i + 1 ? "var(--accent)" : "var(--text3)", fontWeight: step === i + 1 ? 700 : 400 }}>{label}</div>
              </div>
              {i < stepLabels.length - 1 && <div style={{ width: 44, height: 2, background: step > i + 1 ? "var(--green)" : "var(--bg4)", margin: "0 6px", marginBottom: 20, transition: "background 0.3s" }} />}
            </div>
          ))}
        </div>

        <div className="card card-lg" style={{ animation: "scaleIn 0.2s ease" }}>
          {/* STEP 1: Credentials */}
          {step === 1 && (
            <div>
              <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>Create your account</div>
              <div style={{ fontSize: 13, color: "var(--text3)", marginBottom: 20 }}>Start with your basic info (demo)</div>
              <div className="form-group">
                <label className="label">Display Name</label>
                <input className="input" type="text" placeholder="Your full name" value={reg.name} onChange={upd("name")} />
              </div>
              <div className="form-group">
                <label className="label">Email</label>
                <input className="input" type="email" placeholder="you@example.com" value={reg.email} onChange={upd("email")} />
              </div>
              <div className="form-group">
                <label className="label">Password</label>
                <input className="input" type="password" placeholder="Min. 6 characters" value={reg.password} onChange={upd("password")} />
              </div>
              <button className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }} onClick={nextStep1}>Continue →</button>
            </div>
          )}

          {/* STEP 2: Username + Avatar */}
          {step === 2 && (
            <div>
              <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>Set up your profile</div>
              <div style={{ fontSize: 13, color: "var(--text3)", marginBottom: 20 }}>Choose how you appear to others</div>

              {/* Avatar preview + color picker */}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 20 }}>
                <div style={{ width: 80, height: 80, borderRadius: "50%", background: reg.avatarColor, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 800, color: "white", marginBottom: 12, boxShadow: "0 4px 20px rgba(0,0,0,0.3)" }}>
                  {reg.name ? reg.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2) : "?"}
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  {AVATAR_COLORS.map((c, i) => (
                    <div key={i} onClick={() => setReg(r => ({ ...r, avatarColor: c }))}
                      style={{ width: 24, height: 24, borderRadius: "50%", background: c, cursor: "pointer", border: reg.avatarColor === c ? "3px solid var(--text)" : "3px solid transparent", transition: "border 0.15s" }} />
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="label">Username</label>
                <div style={{ position: "relative" }}>
                  <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text3)", fontSize: 14 }}>@</span>
                  <input className="input" style={{ paddingLeft: 28 }} type="text" placeholder="your_username" value={reg.handle} onChange={e => setReg(r => ({ ...r, handle: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "") }))} />
                </div>
                <div style={{ fontSize: 11, color: "var(--text3)", marginTop: 4 }}>Lowercase letters, numbers, underscores only</div>
              </div>
              <div className="form-group">
                <label className="label">Gender <span style={{ color: "var(--text3)", fontWeight: 400 }}>(optional)</span></label>
                <div style={{ display: "flex", gap: 10 }}>
                  {["Male", "Female", "Non-binary", "Prefer not to say"].map(g => (
                    <div key={g} onClick={() => setReg(r => ({ ...r, gender: g }))}
                      style={{ flex: 1, padding: "8px 4px", borderRadius: "var(--radius-sm)", border: reg.gender === g ? "2px solid var(--accent)" : "2px solid var(--border)", background: reg.gender === g ? "var(--accent3)" : "var(--bg3)", cursor: "pointer", textAlign: "center", fontSize: 12, fontWeight: reg.gender === g ? 700 : 400, color: reg.gender === g ? "var(--accent)" : "var(--text2)", transition: "all 0.15s" }}>
                      {g}
                    </div>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label className="label">Bio <span style={{ color: "var(--text3)", fontWeight: 400 }}>(optional)</span></label>
                <textarea className="input textarea" style={{ minHeight: 70 }} placeholder="Tell the community about yourself..." value={reg.bio} onChange={upd("bio")} />
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button className="btn btn-ghost" style={{ flex: 1, justifyContent: "center" }} onClick={() => setStep(1)}>← Back</button>
                <button className="btn btn-primary" style={{ flex: 2, justifyContent: "center" }} onClick={nextStep2}>Continue →</button>
              </div>
            </div>
          )}

          {/* STEP 3: Interests */}
          {step === 3 && (
            <div>
              <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>What are you into?</div>
              <div style={{ fontSize: 13, color: "var(--text3)", marginBottom: 20 }}>Pick at least 2 interests to personalise your feed</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 }}>
                {INTEREST_OPTIONS.map(opt => {
                  const selected = reg.interests.includes(opt.id);
                  return (
                    <div key={opt.id} onClick={() => toggleInterest(opt.id)}
                      style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 14px", borderRadius: "var(--radius-sm)", border: selected ? "2px solid var(--accent)" : "2px solid var(--border)", background: selected ? "var(--accent3)" : "var(--bg3)", cursor: "pointer", transition: "all 0.2s", userSelect: "none" }}>
                      <span style={{ fontSize: 20 }}>{opt.icon}</span>
                      <span style={{ fontSize: 14, fontWeight: selected ? 700 : 500, color: selected ? "var(--accent)" : "var(--text)" }}>{opt.label}</span>
                      {selected && <span style={{ marginLeft: "auto", color: "var(--accent)", fontSize: 16 }}>✓</span>}
                    </div>
                  );
                })}
              </div>
              <div style={{ fontSize: 12, color: "var(--text3)", marginBottom: 16, textAlign: "center" }}>{reg.interests.length} selected</div>
              <div style={{ display: "flex", gap: 10 }}>
                <button className="btn btn-ghost" style={{ flex: 1, justifyContent: "center" }} onClick={() => setStep(2)}>← Back</button>
                <button className="btn btn-primary" style={{ flex: 2, justifyContent: "center" }} onClick={nextStep3}>Continue →</button>
              </div>
            </div>
          )}

          {/* STEP 4: Permissions + Rules */}
          {step === 4 && (
            <div>
              <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>Almost there!</div>
              <div style={{ fontSize: 13, color: "var(--text3)", marginBottom: 20 }}>Review permissions and community rules</div>

              {/* Permissions */}
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text2)", marginBottom: 10 }}>Permissions</div>
                {[
                  { k: "allowNotifs", label: "Push Notifications", desc: "Get notified about likes, comments and follows", icon: "🔔" },
                  { k: "allowAnalytics", label: "Usage Analytics", desc: "Help improve Nexus by sharing anonymous usage data", icon: "📊" },
                ].map(item => (
                  <div key={item.k} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: "1px solid var(--border)" }}>
                    <span style={{ fontSize: 20 }}>{item.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>{item.label}</div>
                      <div style={{ fontSize: 12, color: "var(--text3)" }}>{item.desc}</div>
                    </div>
                    <div onClick={() => tog(item.k)} style={{ width: 44, height: 24, borderRadius: 12, background: reg[item.k] ? "var(--accent)" : "var(--bg4)", cursor: "pointer", position: "relative", transition: "background 0.2s", flexShrink: 0 }}>
                      <div style={{ width: 18, height: 18, borderRadius: "50%", background: "white", position: "absolute", top: 3, left: reg[item.k] ? 23 : 3, transition: "left 0.2s" }} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Community Rules */}
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text2)", marginBottom: 10 }}>Community Rules</div>
                <div style={{ background: "var(--bg3)", borderRadius: "var(--radius-sm)", padding: "12px 14px", fontSize: 13, color: "var(--text2)", lineHeight: 1.7, marginBottom: 12 }}>
                  {["Be respectful and kind to all members", "No spam, harassment or hate speech", "Keep posts relevant to the community", "Respect others' privacy and data"].map((r, i) => (
                    <div key={i} style={{ display: "flex", gap: 8, marginBottom: 4 }}>
                      <span style={{ color: "var(--accent)", fontWeight: 700 }}>{i + 1}.</span> {r}
                    </div>
                  ))}
                </div>
              </div>

              {/* Agreements */}
              {[
                { k: "agreedRules", label: "I agree to the Community Rules", required: true },
                { k: "agreedPrivacy", label: "I agree to the Privacy Policy and Terms of Service", required: true },
              ].map(item => (
                <div key={item.k} onClick={() => tog(item.k)}
                  style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", cursor: "pointer", userSelect: "none" }}>
                  <div style={{ width: 20, height: 20, borderRadius: 6, border: reg[item.k] ? "none" : "2px solid var(--border2)", background: reg[item.k] ? "var(--accent)" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "all 0.15s" }}>
                    {reg[item.k] && <span style={{ color: "white", fontSize: 13, fontWeight: 700 }}>✓</span>}
                  </div>
                  <span style={{ fontSize: 13, color: "var(--text2)" }}>{item.label} <span style={{ color: "var(--red)" }}>*</span></span>
                </div>
              ))}

              <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
                <button className="btn btn-ghost" style={{ flex: 1, justifyContent: "center" }} onClick={() => setStep(3)}>← Back</button>
                <button className="btn btn-primary" style={{ flex: 2, justifyContent: "center" }} onClick={finishRegister}>🚀 Join Nexus</button>
              </div>
            </div>
          )}

          <div style={{ textAlign: "center", fontSize: 13, color: "var(--text3)", marginTop: 16 }}>
            Already have an account?{" "}
            <span style={{ color: "var(--accent)", cursor: "pointer", fontWeight: 700 }} onClick={() => setPage("login")}>Sign in</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// PAGE: 404
// ============================================================
function NotFoundPage({ setPage }) {
  return (
    <div className="content" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "60vh", textAlign: "center" }}>
      <div style={{ fontFamily: "var(--font-display)", fontSize: 100, fontWeight: 800, color: "var(--bg4)", lineHeight: 1 }}>404</div>
      <div style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 700, marginBottom: 12 }}>Page not found</div>
      <div style={{ color: "var(--text3)", marginBottom: 24 }}>The page you're looking for doesn't exist or has moved.</div>
      <button className="btn btn-primary" onClick={() => setPage("landing")}>← Go Home</button>
    </div>
  );
}

// ============================================================
// COMMUNITY MANAGEMENT PAGE
// ============================================================
function CommunityManagementPage({ toast }) {
  const c = MOCK_COMMUNITIES[0];
  const [tab, setTab] = useState("overview");

  return (
    <div className="content">
      <div className="page-title">🌐 Manage: {c.name}</div>
      <div className="page-sub">Community owner dashboard</div>
      <div className="tabs">
        {["overview", "members", "posts", "settings"].map(t => (
          <button key={t} className={`tab ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>{t.charAt(0).toUpperCase() + t.slice(1)}</button>
        ))}
      </div>
      {tab === "overview" && (
        <div>
          <div className="stat-grid">
            {[{ label: "Members", value: c.members.toLocaleString() }, { label: "Posts This Week", value: "184" }, { label: "Avg. Engagement", value: "7.2%" }, { label: "Growth Rate", value: "+12%/mo" }].map(s => (
              <div key={s.label} className="stat-card"><div className="stat-label">{s.label}</div><div className="stat-value">{s.value}</div></div>
            ))}
          </div>
          <div className="card">
            <div className="section-title">⚡ Quick Actions</div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button className="btn btn-secondary" onClick={() => toast("Pinned post updated", "success")}>📌 Pin Post</button>
              <button className="btn btn-secondary" onClick={() => toast("Announcement sent", "success")}>📢 Announcement</button>
              <button className="btn btn-secondary" onClick={() => toast("Rules updated", "info")}>📋 Edit Rules</button>
              <button className="btn btn-danger" onClick={() => toast("This is irreversible (demo)", "error")}>🗑️ Delete Community</button>
            </div>
          </div>
        </div>
      )}
      {tab === "members" && (
        <div className="card">
          {MOCK_MESSAGES.map(m => (
            <div key={m.id} className="user-row">
              <div className="avatar" style={{ width: 34, height: 34, fontSize: 11 }}>{m.avatar}</div>
              <div className="user-info"><div className="user-name">@{m.user}</div><div className="user-handle">Member</div></div>
              <button className="btn btn-ghost btn-sm" onClick={() => toast("Promoted to moderator", "success")}>Make Mod</button>
              <button className="btn btn-danger btn-sm" onClick={() => toast("Banned from community", "info")}>Ban</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================
// ROOT APP
// ============================================================
export default function App() {
  const [page, setPageState] = useState("landing");
  const [posts, setPosts] = useState(MOCK_POSTS);
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const [searchQuery, setSearchQuery] = useState("");
  const [darkMode, setDarkMode] = useState(true);
  const [selectedPostId, setSelectedPostId] = useState(null);
  const { toasts, show: toast } = useToast();

  // Sync page with browser history so back/forward buttons work
  const setPage = useCallback((p) => {
    setPageState(p);
    window.history.pushState({ page: p }, "", "#" + p);
  }, []);

  useEffect(() => {
    // Set initial history entry
    window.history.replaceState({ page: "landing" }, "", "#landing");
    const onPop = (e) => {
      const p = e.state?.page ?? "landing";
      setPageState(p);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? "dark" : "light";
  }, [darkMode]);

  const onToggleDarkMode = () => setDarkMode(d => !d);

  const [user, setUser] = useState({ name: "Alex Chen", handle: "alexc", initials: "AC", bio: "Builder, writer, open-source contributor.", location: "San Francisco, CA", website: "nexus.io/@alexc", avatarUrl: null });
  const onUpdateUser = (updated) => {
    const newInitials = updated.name ? updated.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2) : user.initials;
    setUser(u => ({ ...u, ...updated, initials: newInitials }));
  };

  const onLike = id => setPosts(ps => ps.map(p => p.id === id ? { ...p, liked: !p.liked } : p));
  const onSave = id => setPosts(ps => ps.map(p => p.id === id ? { ...p, saved: !p.saved } : p));
  const onAddPost = post => setPosts(ps => [post, ...ps]);
  const onUpdateCommentCount = (id, count) => setPosts(ps => ps.map(p => p.id === id ? { ...p, comments: count } : p));

  const openPost = useCallback((id) => {
    setSelectedPostId(id);
    setPageState("post");
    window.history.pushState({ page: "post" }, "", "#post");
  }, []);

  const onLogin = (acc) => {
    setUser({
      name: acc.name,
      handle: acc.handle,
      initials: acc.initials,
      bio: acc.bio || "",
      location: acc.location || "",
      website: acc.website || "",
      avatarUrl: acc.avatarUrl || null,
      avatarColor: acc.avatarColor || null,
      followers: acc.followers ?? 0,
      following: acc.following ?? 0,
      karma: acc.karma ?? 0,
      joinedDate: acc.joinedDate || new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" }),
      interests: acc.interests || [],
      email: acc.email,
    });
    setPage("landing");
  };

  const onSignOut = () => { toast("Signed out. See you soon! 👋", "info"); setPage("login"); };

  const unreadNotifs = notifications.filter(n => !n.read).length;
  const activePost = posts.find(p => p.id === selectedPostId) ?? posts[0];

  const [msgUnread, setMsgUnread] = useState(3);

  // Add a new notification every 5 minutes
  useEffect(() => {
    const NOTIF_POOL = [
      { type: "like", user: "zara_labs", action: "liked your post", target: "Why decentralized communities..." },
      { type: "follow", user: "echo_lark", action: "followed you", target: "" },
      { type: "comment", user: "tide_rx", action: "commented on your post", target: "Building in public..." },
      { type: "mention", user: "flux_mind", action: "mentioned you in", target: "AI tools thread" },
    ];
    const timer = setInterval(() => {
      const n = NOTIF_POOL[Math.floor(Math.random() * NOTIF_POOL.length)];
      setNotifications(prev => [{ ...n, id: Date.now(), time: "just now", read: false }, ...prev]);
    }, 5 * 60 * 1000);
    return () => clearInterval(timer);
  }, []);

  const noSidebar = ["login", "register"].includes(page);

  const renderPage = () => {
    switch (page) {
      case "landing": return <LandingPage setPage={setPage} posts={posts} onLike={onLike} onSave={onSave} toast={toast} openPost={openPost} />;
      case "explore": return <ExplorePage posts={posts} onLike={onLike} onSave={onSave} toast={toast} setPage={setPage} openPost={openPost} />;
      case "post": return <PostPage post={activePost} onLike={onLike} onSave={onSave} toast={toast} onUpdateCommentCount={onUpdateCommentCount} />;
      case "communities": return <CommunitiesPage setPage={setPage} toast={toast} />;
      case "community": return <CommunityPage posts={posts} onLike={onLike} onSave={onSave} toast={toast} setPage={setPage} openPost={openPost} />;
      case "notifications": return <NotificationsPage notifications={notifications} setNotifications={setNotifications} toast={toast} />;
      case "messages": return <MessagesPage toast={toast} onClearUnread={() => setMsgUnread(0)} />;
      case "profile": return <ProfilePage user={user} posts={posts} userPosts={posts.filter(p => p.author === user.handle)} onLike={onLike} onSave={onSave} toast={toast} setPage={setPage} openPost={openPost} />;
      case "editprofile": return <EditProfilePage user={user} toast={toast} setPage={setPage} onUpdateUser={onUpdateUser} />;
      case "create": return <CreatePostPage toast={toast} setPage={setPage} onAddPost={onAddPost} user={user} />;
      case "ai": return <AIAssistantPage toast={toast} />;
      case "analytics": return <AnalyticsPage />;
      case "admin": return <AdminPage posts={posts} toast={toast} />;
      case "settings": return <SettingsPage toast={toast} darkMode={darkMode} onToggleDarkMode={onToggleDarkMode} />;
      case "saved": return <SavedPage posts={posts} onLike={onLike} onSave={onSave} toast={toast} setPage={setPage} openPost={openPost} />;
      case "search": return <SearchPage query={searchQuery} posts={posts} onLike={onLike} onSave={onSave} toast={toast} setPage={setPage} openPost={openPost} />;
      case "trending": return <TrendingPage posts={posts} onLike={onLike} onSave={onSave} toast={toast} setPage={setPage} openPost={openPost} />;
      case "communitymanage": return <CommunityManagementPage toast={toast} />;
      case "login": return <AuthPage mode="login" setPage={setPage} toast={toast} onLogin={onLogin} />;
      case "register": return <AuthPage mode="register" setPage={setPage} toast={toast} onLogin={onLogin} />;
      default: return <NotFoundPage setPage={setPage} />;
    }
  };

  if (noSidebar) return (
    <>
      <style>{CSS}</style>
      {renderPage()}
      <ToastContainer toasts={toasts} />
    </>
  );

  return (
    <>
      <style>{CSS}</style>
      <style>{`@keyframes pulse { 0%,100%{opacity:.3}50%{opacity:1} }`}</style>
      <div className="app">
        <Sidebar page={page} setPage={setPage} unreadNotifs={unreadNotifs} msgUnread={msgUnread} />
        <div className="main">
          <Topbar page={page} setPage={setPage} user={user} onSearch={q => { setSearchQuery(q); }} onSignOut={onSignOut} unreadNotifs={unreadNotifs} />
          {renderPage()}
        </div>
      </div>
      <ToastContainer toasts={toasts} />
    </>
  );
}
