import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight, Compass, FolderKanban, Users, MessageCircle, ShieldCheck,
  Search, Plus, X, Menu, ChevronDown, ChevronLeft, Send, Heart,
  Sparkles, CircleHelp, Check, Filter, UserRound,
} from "lucide-react";
import "./p2p_hub.css";

type View = "landing" | "dashboard" | "discover" | "projects" | "connections" | "messages" | "profile";
type Peer = { id: string; alias: string; branch: string; skills: string[]; interests: string[]; bio: string; project?: string; progress?: string; lookingFor?: string; open: boolean };
type Project = { id: string; title: string; description: string; skills: string[]; author: string; status: string; progress?: number; lookingFor?: string };

const seedPeers: Peer[] = [
  { id: "A-104", alias: "Agent 104", branch: "CSE", skills: ["React", "UI/UX", "Figma"], interests: ["Product", "Startups"], bio: "Interested in turning rough ideas into usable products. Looking for people who like building and iterating.", project: "Campus utility app", progress: "Wireframes completed; frontend structure underway.", lookingFor: "Backend / API collaborator", open: true },
  { id: "A-218", alias: "Agent 218", branch: "ECE", skills: ["Python", "Machine Learning", "Research"], interests: ["AI", "Robotics"], bio: "Learning by experimenting. Currently exploring computer vision and small hardware projects.", project: "Vision-based attendance prototype", progress: "Dataset exploration and first model tests.", lookingFor: "Computer vision feedback", open: true },
  { id: "A-392", alias: "Agent 392", branch: "CSE", skills: ["Java", "Backend", "SQL"], interests: ["Systems", "Open Source"], bio: "Prefer clear problem statements, consistent progress and practical engineering.", project: "Open Source Starter", progress: "Repository setup and beginner issues drafted.", lookingFor: "Documentation contributors", open: false },
  { id: "A-507", alias: "Agent 507", branch: "Design", skills: ["Branding", "Illustration", "Motion"], interests: ["Creative Tech", "Visuals"], bio: "Designer looking to collaborate with builders who care about the details.", project: "Student creator toolkit", progress: "Visual direction and initial prototype completed.", lookingFor: "Frontend builder", open: true },
];

const seedProjects: Project[] = [
  { id: "P-01", title: "Campus Utility", description: "A single place for useful campus information, student-made resources and updates.", skills: ["React", "UI/UX", "Firebase"], author: "Agent 104", status: "Prototyping", progress: 35, lookingFor: "Backend / API integration" },
  { id: "P-02", title: "Computer Vision Lab", description: "A small computer-vision project focused on learning, prototyping and documenting experiments.", skills: ["Python", "OpenCV", "ML"], author: "Agent 218", status: "Experimenting", progress: 20, lookingFor: "Computer vision collaborators" },
  { id: "P-03", title: "Open Source Starter", description: "A beginner-friendly collection of small issues and documentation tasks for students.", skills: ["Java", "Git", "Docs"], author: "Agent 392", status: "Open to contributors", progress: 15, lookingFor: "Documentation and Java contributors" },
];


const initialProfile = {
  alias: "ANY007",
  branch: "Computer Science",
  bio: "A student who wants to build meaningful things, meet people with aligned interests, and learn through collaboration.",
  skills: ["Java", "React", "Design"],
  interests: ["AI", "Product building", "Open source"],
  project: "P2P HUB — early foundation",
  progress: "Exploring the product concept and building the first frontend prototype.",
  lookingFor: "Feedback, frontend contributors and product ideas",
  openTo: "open",
};

function readStore<T>(key: string, fallback: T): T {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; }
  catch { return fallback; }
}
function writeStore(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage may be unavailable or full */ }
}

export default function P2PHub() {
  const [view, setView] = useState<View>("landing");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [peers, setPeers] = useState<Peer[]>(() => readStore("p2p-demo-peers", seedPeers));
  const [projects, setProjects] = useState<Project[]>(() => readStore("p2p-demo-projects", seedProjects));
  const [connections, setConnections] = useState<string[]>(() => readStore("p2p-demo-connections", []));
  const [pendingConnections, setPendingConnections] = useState<string[]>(() => readStore("p2p-demo-pending-connections", []));
  const [incomingRequests, setIncomingRequests] = useState<string[]>(() => readStore("p2p-demo-incoming-requests", ["A-392"]));
  const [toast, setToast] = useState("");
  const [selectedPeer, setSelectedPeer] = useState<Peer | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [profile, setProfile] = useState(() => readStore("p2p-demo-profile", initialProfile));
  const [search, setSearch] = useState("");
  const [skillFilter, setSkillFilter] = useState("All");
  const [interestFilter, setInterestFilter] = useState("All");
  const [availabilityFilter, setAvailabilityFilter] = useState("All");
  const [projectRequests, setProjectRequests] = useState<string[]>(() => readStore("p2p-demo-project-requests", []));
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<Record<string, string[]>>(() => readStore("p2p-demo-messages", {}));
  const [messageDraft, setMessageDraft] = useState("");
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [projectDraft, setProjectDraft] = useState({ title: "", description: "", skills: "", lookingFor: "", progress: "0" });
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileDraft, setProfileDraft] = useState(profile);

  useEffect(() => { writeStore("p2p-demo-peers", peers); }, [peers]);
  useEffect(() => { writeStore("p2p-demo-projects", projects); }, [projects]);
  useEffect(() => { writeStore("p2p-demo-connections", connections); }, [connections]);
  useEffect(() => { writeStore("p2p-demo-pending-connections", pendingConnections); }, [pendingConnections]);
  useEffect(() => { writeStore("p2p-demo-incoming-requests", incomingRequests); }, [incomingRequests]);
  useEffect(() => { writeStore("p2p-demo-profile", profile); }, [profile]);
  useEffect(() => { writeStore("p2p-demo-messages", chatMessages); }, [chatMessages]);
  useEffect(() => { writeStore("p2p-demo-project-requests", projectRequests); }, [projectRequests]);

  const navigate = (next: View) => { setView(next); setMobileMenu(false); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const filteredPeers = useMemo(() => peers.filter(p => {
    const text = `${p.alias} ${p.branch} ${p.skills.join(" ")} ${p.interests.join(" ")} ${p.bio} ${p.project || ""} ${p.progress || ""} ${p.lookingFor || ""}`.toLowerCase();
    return text.includes(search.toLowerCase()) && (skillFilter === "All" || p.skills.includes(skillFilter)) && (interestFilter === "All" || p.interests.includes(interestFilter)) && (availabilityFilter === "All" || (availabilityFilter === "Open" ? p.open : !p.open));
  }), [peers, search, skillFilter, interestFilter, availabilityFilter]);
  const skillOptions = useMemo(() => ["All", ...Array.from(new Set(peers.flatMap(p => p.skills))).sort()], [peers]);
  const interestOptions = useMemo(() => ["All", ...Array.from(new Set(peers.flatMap(p => p.interests))).sort()], [peers]);

  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(current => current === message ? "" : current), 2600); };
  const connect = (id: string) => { if (connections.includes(id) || pendingConnections.includes(id)) return; setPendingConnections(prev => [...prev, id]); notify("Connection request sent — demo state only."); };
  const acceptConnection = (id: string) => { setConnections(prev => prev.includes(id) ? prev : [...prev, id]); setIncomingRequests(prev => prev.filter(x => x !== id)); notify("Connection accepted — demo state only."); };
  const declineConnection = (id: string) => { setIncomingRequests(prev => prev.filter(x => x !== id)); notify("Request declined."); };
  const cancelConnection = (id: string) => { setPendingConnections(prev => prev.filter(x => x !== id)); notify("Request cancelled."); };
  const openChat = (id: string) => { if (!connections.includes(id)) return; setActiveChat(id); navigate("messages"); };
  const requestProject = (id: string) => setProjectRequests(prev => prev.includes(id) ? prev : [...prev, id]);
  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChat || !messageDraft.trim()) return;
    setChatMessages(prev => ({ ...prev, [activeChat]: [...(prev[activeChat] || []), messageDraft.trim()] }));
    setMessageDraft("");
  };
  const createProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectDraft.title.trim()) return;
    setProjects(prev => [{ id: `P-${Date.now()}`, title: projectDraft.title.trim(), description: projectDraft.description.trim(), skills: projectDraft.skills.split(",").map(s => s.trim()).filter(Boolean), author: profile.alias, status: "Idea", progress: Math.max(0, Math.min(100, Number(projectDraft.progress) || 0)), lookingFor: projectDraft.lookingFor.trim() || "Collaborators" }, ...prev]);
    setProjectDraft({ title: "", description: "", skills: "", lookingFor: "", progress: "0" });
    setShowProjectForm(false);
    notify("Project created and stored locally.");
  };
  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault(); setProfile(profileDraft); setEditingProfile(false); notify("Profile saved locally.");
  };

  const navItems: { label: string; view: View; icon: React.ReactNode }[] = [
    { label: "Dashboard", view: "dashboard", icon: <Compass size={17}/> },
    { label: "Discover", view: "discover", icon: <Users size={17}/> },
    { label: "Projects", view: "projects", icon: <FolderKanban size={17}/> },
    { label: "Connections", view: "connections", icon: <Users size={17}/> },
    { label: "Messages", view: "messages", icon: <MessageCircle size={17}/> },
    { label: "Profile", view: "profile", icon: <UserRound size={17}/> },
  ];

  return (
    <div className="p2p-app">
      {view === "landing" ? <Landing navigate={navigate} mobileMenu={mobileMenu} setMobileMenu={setMobileMenu}/> : (
        <header className="app-header">
          <button className="brand" onClick={() => navigate("landing")} aria-label="P2P HUB home">P2P <span>HUB.</span></button>
          <nav className="desktop-nav">{navItems.map(item => <button key={item.view} className={view === item.view ? "nav-active" : ""} onClick={() => navigate(item.view)}>{item.label}</button>)}</nav>
          <div className="header-right"><span className="demo-pill"><span className="dot"/> DEMO MODE</span><button className="mobile-menu-btn" onClick={() => setMobileMenu(v => !v)} aria-label="Toggle menu"><Menu/></button></div>
          {mobileMenu && <nav className="mobile-nav">{navItems.map(item => <button key={item.view} onClick={() => navigate(item.view)}>{item.icon}{item.label}</button>)}</nav>}
        </header>
      )}

      {view !== "landing" && <main className="app-main">
        {view === "dashboard" && <Dashboard profile={profile} projects={projects} peers={peers} connections={connections} projectRequests={projectRequests.length} navigate={navigate}/>}
        {view === "discover" && <section className="page-section"><PageHeading eyebrow="PEER NETWORK" title="Find your people." subtitle="Explore peers through skills, interests and what they are currently building."/><div className="toolbar"><label className="search-box"><Search size={18}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search skills, interests, aliases..."/></label><label className="select-box"><Filter size={16}/><select value={skillFilter} onChange={e => setSkillFilter(e.target.value)}>{skillOptions.map(s => <option key={s}>{s}</option>)}</select></label><label className="select-box"><select aria-label="Filter by interest" value={interestFilter} onChange={e => setInterestFilter(e.target.value)}>{interestOptions.map(s => <option key={s}>{s}</option>)}</select></label><label className="select-box"><select aria-label="Filter by availability" value={availabilityFilter} onChange={e => setAvailabilityFilter(e.target.value)}><option>All</option><option>Open</option><option>Not open</option></select></label></div><div className="peer-grid">{filteredPeers.map(peer => <PeerCard peer={peer} connected={connections.includes(peer.id)} pending={pendingConnections.includes(peer.id)} onConnect={() => connect(peer.id)} onMessage={() => openChat(peer.id)} onView={() => setSelectedPeer(peer)} key={peer.id}/>)}</div>{filteredPeers.length === 0 && <Empty title="No matches yet" body="Try a different search or remove the skill filter."/>}</section>}
        {view === "projects" && <section className="page-section"><PageHeading eyebrow="BUILD TOGETHER" title="Projects in motion." subtitle="A simple project board for ideas, progress and people looking to collaborate." action={<button className="button button-red" onClick={() => setShowProjectForm(true)}><Plus size={18}/> Post a project</button>}/><div className="project-grid">{projects.map(project => <ProjectCard project={project} requested={projectRequests.includes(project.id)} onRequest={() => {requestProject(project.id); notify("Collaboration request saved locally.");}} onView={() => setSelectedProject(project)} key={project.id}/>)}</div></section>}
        {view === "connections" && <section className="page-section"><PageHeading eyebrow="PEER RELATIONSHIPS" title="Connections." subtitle="Manage requests and open conversations only after a connection is established."/><div className="connection-layout"><article className="dashboard-panel"><h2>Incoming requests</h2>{incomingRequests.length ? incomingRequests.map(id=>{const peer=peers.find(p=>p.id===id);return peer?<div className="request-row" key={id}><div><strong>{peer.alias}</strong><span>{peer.branch} · {peer.skills.slice(0,3).join(" / ")}</span></div><button className="button button-dark" onClick={()=>acceptConnection(id)}>Accept</button><button className="button button-outline" onClick={()=>declineConnection(id)}>Decline</button></div>:null}) : <Empty title="No incoming requests" body="When requests arrive, they will appear here."/>}</article><article className="dashboard-panel"><h2>Sent requests</h2>{pendingConnections.length ? pendingConnections.map(id=>{const peer=peers.find(p=>p.id===id);return peer?<div className="request-row" key={id}><div><strong>{peer.alias}</strong><span>Waiting for response · demo state</span></div><button className="button button-outline" onClick={()=>cancelConnection(id)}>Cancel</button></div>:null}) : <Empty title="No pending requests" body="Send a request from Discover when you find someone aligned."/>}</article><article className="dashboard-panel"><h2>Connected</h2>{connections.length ? connections.map(id=>{const peer=peers.find(p=>p.id===id);return peer?<div className="request-row" key={id}><div><strong>{peer.alias}</strong><span>{peer.branch}</span></div><button className="button button-dark" onClick={()=>openChat(id)}>Message</button></div>:null}) : <Empty title="No connections yet" body="Explore peers and send a connection request."/>}</article></div></section>}
        {view === "messages" && <Messages peers={peers} connections={connections} activeChat={activeChat} setActiveChat={setActiveChat} chatMessages={chatMessages} messageDraft={messageDraft} setMessageDraft={setMessageDraft} sendMessage={sendMessage}/>}
        {view === "profile" && <section className="page-section profile-wrap"><PageHeading eyebrow="YOUR ANONYMOUS PROFILE" title={profile.alias} subtitle="Your identity is represented by your alias in this prototype." action={<button className="button button-outline" onClick={() => {setProfileDraft(profile); setEditingProfile(true);}}>Edit profile</button>}/><div className="profile-card"><div className="profile-top"><div className="avatar avatar-large">?</div><div><span className="profile-id">ID · P2P-001</span><h2>{profile.alias}</h2><p>{profile.branch}</p></div></div><div className="profile-columns"><div><h4>Bio</h4><p>{profile.bio}</p><h4>Current focus</h4><p>{profile.project || "No project listed yet."}</p><h4>Progress snapshot</h4><p>{profile.progress || "No progress update yet."}</p><h4>Looking for</h4><p>{profile.lookingFor || "Not specified"}</p></div><div><h4>Skills</h4><TagList tags={profile.skills}/><h4>Interests</h4><TagList tags={profile.interests}/><h4>Availability</h4><span className="status">{profile.openTo === "open" ? "Open to collaboration" : "Not looking currently"}</span></div></div></div></section>}
      </main>}

      {view === "landing" && null}
      {selectedPeer && <Modal title={`${selectedPeer.alias} · ${selectedPeer.id}`} onClose={() => setSelectedPeer(null)}><div className="detail-stack"><p>{selectedPeer.bio}</p><h4>Domain</h4><p>{selectedPeer.branch}</p><h4>Interests</h4><TagList tags={selectedPeer.interests}/><h4>Skills</h4><TagList tags={selectedPeer.skills}/><h4>Currently working on</h4><p>{selectedPeer.project || "Not shared"}</p><h4>Progress</h4><p>{selectedPeer.progress || "Not shared"}</p><h4>Looking for</h4><p>{selectedPeer.lookingFor || "Not specified"}</p><button className="button button-red button-full" disabled={connections.includes(selectedPeer.id) || pendingConnections.includes(selectedPeer.id)} onClick={()=>connect(selectedPeer.id)}>{connections.includes(selectedPeer.id)?"Connected":pendingConnections.includes(selectedPeer.id)?"Request sent":"Send connection request"}</button></div></Modal>}
      {selectedProject && <Modal title={selectedProject.title} onClose={() => setSelectedProject(null)}><div className="detail-stack"><span className="status">{selectedProject.status}</span><p>{selectedProject.description}</p><h4>Progress · {selectedProject.progress ?? 0}%</h4><div className="progress-track"><span style={{width:`${selectedProject.progress ?? 0}%`}}/></div><h4>Skills needed</h4><TagList tags={selectedProject.skills}/><h4>Team / owner</h4><p>{selectedProject.author}</p><h4>Open collaboration</h4><p>{selectedProject.lookingFor || "Collaborators"}</p><button className="button button-red button-full" disabled={projectRequests.includes(selectedProject.id)} onClick={()=>{requestProject(selectedProject.id);notify("Collaboration request saved locally.");}}>{projectRequests.includes(selectedProject.id)?"Request submitted":"Request to collaborate"}</button></div></Modal>}
      {toast && <div className="toast" role="status">{toast}</div>}
      {showProjectForm && <Modal title="Post a project" onClose={() => setShowProjectForm(false)}><form className="form-stack" onSubmit={createProject}><label>Project name<input required value={projectDraft.title} onChange={e => setProjectDraft(p => ({...p,title:e.target.value}))} placeholder="What are you building?"/></label><label>Short description<textarea required value={projectDraft.description} onChange={e => setProjectDraft(p => ({...p,description:e.target.value}))} placeholder="Give people a clear idea of the project."/></label><label>Skills needed<input value={projectDraft.skills} onChange={e => setProjectDraft(p => ({...p,skills:e.target.value}))} placeholder="React, UI/UX, Python"/></label><label>Looking for<input value={projectDraft.lookingFor} onChange={e => setProjectDraft(p => ({...p,lookingFor:e.target.value}))} placeholder="What kind of collaborators?"/></label><label>Progress (0–100)<input type="number" min="0" max="100" value={projectDraft.progress} onChange={e => setProjectDraft(p => ({...p,progress:e.target.value}))}/></label><button className="button button-red button-full" type="submit">Publish demo project</button></form></Modal>}
      {editingProfile && <Modal title="Edit profile" onClose={() => setEditingProfile(false)}><form className="form-stack" onSubmit={saveProfile}><label>Alias<input required value={profileDraft.alias} onChange={e => setProfileDraft(p => ({...p,alias:e.target.value}))}/></label><label>Branch / domain<input value={profileDraft.branch} onChange={e => setProfileDraft(p => ({...p,branch:e.target.value}))}/></label><label>Bio<textarea value={profileDraft.bio} onChange={e => setProfileDraft(p => ({...p,bio:e.target.value}))}/></label><label>Skills (comma separated)<input value={profileDraft.skills.join(", ")} onChange={e => setProfileDraft(p => ({...p,skills:e.target.value.split(",").map(s=>s.trim()).filter(Boolean)}))}/></label><label>Interests (comma separated)<input value={profileDraft.interests.join(", ")} onChange={e => setProfileDraft(p => ({...p,interests:e.target.value.split(",").map(s=>s.trim()).filter(Boolean)}))}/></label><label>Current focus<input value={profileDraft.project} onChange={e => setProfileDraft(p => ({...p,project:e.target.value}))}/></label><label>Progress snapshot<textarea value={profileDraft.progress || ""} onChange={e => setProfileDraft(p => ({...p,progress:e.target.value}))} placeholder="What have you completed? What is in progress?"/></label><label>Looking for<input value={profileDraft.lookingFor || ""} onChange={e => setProfileDraft(p => ({...p,lookingFor:e.target.value}))} placeholder="Skills, feedback or collaborators"/></label><label>Collaboration status<select value={profileDraft.openTo} onChange={e => setProfileDraft(p => ({...p,openTo:e.target.value}))}><option value="open">Open to collaboration</option><option value="closed">Not looking currently</option></select></label><button className="button button-red button-full" type="submit">Save demo profile</button></form></Modal>}
      {view !== "landing" && <footer className="app-footer"><span>P2P HUB. · EARLY FOUNDATION</span><span>Prototype only — data stays in this browser.</span></footer>}
    </div>
  );
}

function Landing({ navigate, mobileMenu, setMobileMenu }: { navigate: (v: View) => void; mobileMenu: boolean; setMobileMenu: (v: boolean) => void }) {
  return <div className="landing">
    <header className="landing-header"><button className="brand" onClick={() => window.scrollTo({top:0,behavior:"smooth"})}>P2P <span>HUB.</span></button><nav className="landing-nav"><a href="#vision">Vision</a><a href="#how">How it works</a><a href="#pact">The pact</a></nav><button className="button button-red" onClick={() => navigate("dashboard")}>Enter demo <ArrowRight size={17}/></button><button className="mobile-menu-btn" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Menu"><Menu/></button>{mobileMenu && <div className="landing-mobile-nav"><a href="#vision" onClick={()=>setMobileMenu(false)}>Vision</a><a href="#how" onClick={()=>setMobileMenu(false)}>How it works</a><a href="#pact" onClick={()=>setMobileMenu(false)}>The pact</a><button onClick={()=>navigate("dashboard")}>Enter demo</button></div>}</header>
    <section className="hero"><div className="hero-grid"/><div className="hero-content"><span className="eyebrow"><ShieldCheck size={15}/> CHITKARA UNIVERSITY · EARLY FOUNDATION</span><h1>Find your<br/><em>people.</em><br/>Build your thing.</h1><p>Meet peers who align with your interests, mindset and ambition — without the pressure of who you already know.</p><div className="hero-actions"><button className="button button-dark button-large" onClick={() => navigate("dashboard")}>Explore the demo <ArrowRight/></button><a className="text-link" href="#vision">Understand the idea <ChevronDown size={16}/></a></div><div className="hero-note"><span className="note-mark">01</span><span>SKILLS FIRST. PEOPLE SECOND.<br/>BUILD SOMETHING TOGETHER.</span></div></div><div className="hero-side">P2P / CAMPUS NETWORK / 001</div></section>
    <section id="vision" className="landing-section vision-section"><div className="section-label">01 / THE IDEA</div><div className="vision-copy"><h2>College is full of people.<br/><span>Finding your people</span><br/>should be easier.</h2><p>P2P HUB is a student-centered space to discover peers and projects. It starts with shared interests and visible progress—not social circles or status.</p><p className="statement">No pressure to know everyone.<br/>No need to pitch yourself perfectly.<br/><strong>Just a place to start.</strong></p></div></section>
    <section id="how" className="landing-section how-section"><div className="section-label">02 / HOW IT WORKS</div><div className="steps"><Step n="01" title="Show what you care about" body="List your skills, interests, current work and what you want to learn." icon={<UserRound/>}/><Step n="02" title="Discover aligned peers" body="Browse people and projects. Find collaborators through what they do and what they want to build." icon={<Compass/>}/><Step n="03" title="Start small" body="Send a connection request, then start a conversation after it is accepted." icon={<MessageCircle/>}/></div></section>
    <section id="pact" className="landing-section pact-section"><div className="section-label">03 / THE PACT</div><h2>Keep it open.<br/><span>Keep it respectful.</span></h2><div className="pact-grid"><Pact n="01" title="Respect anonymity" text="An alias is enough. Never pressure someone to reveal who they are."/><Pact n="02" title="Build, don't posture" text="Keep the focus on ideas, learning, progress and useful feedback."/><Pact n="03" title="Make room for others" text="Be welcoming to beginners, different disciplines and new perspectives."/><Pact n="04" title="No spam or abuse" text="The platform should feel safe, constructive and focused." /></div></section>
    <section className="closing"><span className="eyebrow">A FOUNDATION, NOT A FINISHED PRODUCT</span><h2>Start with a connection.<br/>Build from there.</h2><button className="button button-red button-large" onClick={() => navigate("dashboard")}>Open interactive demo <ArrowRight/></button></section>
    <footer className="landing-footer"><span>P2P HUB.</span><span>EARLY CONCEPT / BUILT TO GROW</span></footer>
  </div>;
}

function Step({n,title,body,icon}:{n:string,title:string,body:string,icon:React.ReactNode}) { return <article className="step-card"><div className="step-top"><span>{n}</span>{icon}</div><h3>{title}</h3><p>{body}</p></article> }
function Pact({n,title,text}:{n:string,title:string,text:string}) { return <article className="pact-card"><span>{n}</span><h3>{title}</h3><p>{text}</p></article> }
function PageHeading({eyebrow,title,subtitle,action}:{eyebrow:string,title:string,subtitle:string,action?:React.ReactNode}) { return <div className="page-heading"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{subtitle}</p></div>{action}</div> }
function TagList({tags}:{tags:string[]}) { return <div className="tag-list">{tags.length ? tags.map(tag=><span key={tag} className="tag">{tag}</span>) : <span className="muted">Nothing added yet</span>}</div> }
function PeerCard({peer,connected,pending,onConnect,onMessage,onView}:{peer:Peer,connected:boolean,pending:boolean,onConnect:()=>void,onMessage:()=>void,onView:()=>void}) { return <article className="peer-card"><div className="peer-top"><div className="avatar">?</div><span className="profile-id">{peer.id} · {peer.branch}</span></div><h3>{peer.alias}</h3><button className="detail-link" onClick={onView}>View peer profile <ArrowRight size={14}/></button><p className="peer-bio">{peer.bio}</p><div className="peer-interest">{peer.interests.map(i=><span key={i}>{i}</span>)}</div><TagList tags={peer.skills}/>{peer.project && <div className="current-project"><span>NOW BUILDING</span><strong>{peer.project}</strong>{peer.progress && <p className="progress-copy">{peer.progress}</p>}<span>LOOKING FOR</span><strong>{peer.lookingFor || "Collaborators"}</strong></div>}<div className="card-actions"><button className={connected ? "button button-dark" : "button button-outline"} onClick={onConnect} disabled={connected || pending}>{connected ? <><Check size={16}/> Connected</> : pending ? "Request sent" : <><Heart size={16}/> Request connection</>}</button><button className="button button-quiet" disabled={!connected} onClick={onMessage}>{connected ? <>Message <ArrowRight size={16}/></> : "Connect first"}</button></div></article> }
function ProjectCard({project,requested,onRequest,onView}:{project:Project,requested:boolean,onRequest:()=>void,onView:()=>void}) { return <article className="project-card"><div className="project-top"><span className="project-id">{project.id}</span><span className="status">{project.status}</span></div><h3>{project.title}</h3><button className="detail-link" onClick={onView}>View project details <ArrowRight size={14}/></button><p>{project.description}</p><div className="project-progress"><div className="progress-label"><span>PROGRESS</span><strong>{project.progress ?? 0}%</strong></div><div className="progress-track"><span style={{width:`${project.progress ?? 0}%`}}/></div></div><TagList tags={project.skills}/><div className="project-needs"><span>LOOKING FOR</span><strong>{project.lookingFor || "Collaborators"}</strong></div><div className="project-bottom"><span>Posted by <strong>{project.author}</strong></span><button className={requested ? "button button-dark" : "button button-outline"} onClick={onRequest} disabled={requested}>{requested ? <><Check size={16}/> Requested</> : <>Request to join <ArrowRight size={16}/></>}</button></div></article> }
function Dashboard({profile,projects,peers,connections,projectRequests,navigate}:{profile:any,projects:Project[],peers:Peer[],connections:string[],projectRequests:number,navigate:(v:View)=>void}) { return <section className="page-section dashboard"><PageHeading eyebrow="YOUR SPACE · DEMO" title={`Welcome, ${profile.alias}.`} subtitle="Your next step is simple: find a peer or project that aligns with what you want to build."/><div className="dashboard-grid"><article className="dashboard-panel"><div className="panel-heading"><div><span className="eyebrow">DISCOVERY</span><h2>Start exploring</h2></div><button className="button button-quiet" onClick={()=>navigate("discover")}>View peers <ArrowRight size={16}/></button></div><div className="mini-peer-list">{peers.slice(0,3).map(peer=><div className="mini-peer" key={peer.id}><div className="avatar avatar-small">?</div><div><strong>{peer.alias}</strong><span>{peer.skills.slice(0,3).join(" · ")}</span><span className="mini-progress">{peer.progress || "Progress not shared"}</span></div><button onClick={()=>navigate("discover")} aria-label={`Explore peers`}><ArrowRight size={16}/></button></div>)}</div></article><article className="dashboard-panel"><div className="panel-heading"><div><span className="eyebrow">PROJECT BOARD</span><h2>Work in motion</h2></div><button className="button button-quiet" onClick={()=>navigate("projects")}>Browse <ArrowRight size={16}/></button></div><div className="mini-project-list">{projects.slice(0,3).map(p=><div key={p.id} className="mini-project"><span className="project-id">{p.id}</span><strong>{p.title}</strong><span>{p.status} · {p.progress ?? 0}%</span></div>)}</div></article></div><div className="stats-grid"><Stat n={connections.length} label="Connections"/><Stat n={projectRequests} label="Project requests"/><Stat n={projects.length} label="Projects listed"/></div><div className="dashboard-cta"><div><Sparkles size={20}/><div><strong>Start with what you're interested in.</strong><span>Explore peers or share a project idea.</span></div></div><button className="button button-red" onClick={()=>navigate("discover")}>Discover peers <ArrowRight/></button></div></section> }
function Stat({n,label}:{n:number,label:string}) { return <article className="stat-card"><strong>{n.toString().padStart(2,"0")}</strong><span>{label}</span></article> }
function Messages({peers,connections,activeChat,setActiveChat,chatMessages,messageDraft,setMessageDraft,sendMessage}:{peers:Peer[],connections:string[],activeChat:string|null,setActiveChat:(id:string|null)=>void,chatMessages:Record<string,string[]>,messageDraft:string,setMessageDraft:(v:string)=>void,sendMessage:(e:React.FormEvent)=>void}) { const connectedPeers=peers.filter(p=>connections.includes(p.id)); const selected=peers.find(p=>p.id===activeChat); return <section className="page-section"><PageHeading eyebrow="MESSAGES · LOCAL DEMO" title="Conversations." subtitle="Messages here are simulated and saved only in this browser."/><div className="chat-layout"><aside className={`chat-list ${activeChat ? "chat-list-hidden-mobile" : ""}`}><h3>Connections</h3>{connectedPeers.length===0 ? <Empty title="No connections" body="Connect with a peer from Discover to start a demo conversation."/> : connectedPeers.map(p=><button className={`chat-person ${activeChat===p.id?"selected":""}`} key={p.id} onClick={()=>setActiveChat(p.id)}><div className="avatar avatar-small">?</div><div><strong>{p.alias}</strong><span>{(chatMessages[p.id]||[]).slice(-1)[0]||"Start a conversation"}</span></div></button>)}</aside><div className={`chat-window ${!activeChat?"chat-window-empty":""}`}>{selected ? <><div className="chat-head"><button className="back-chat" onClick={()=>setActiveChat(null)}><ChevronLeft/></button><div className="avatar avatar-small">?</div><div><strong>{selected.alias}</strong><span>{selected.id} · anonymous</span></div></div><div className="chat-body"><div className="chat-note"><ShieldCheck size={16}/> Keep the conversation respectful. This is a local prototype.</div>{(chatMessages[selected.id]||[]).map((m,i)=><div className="message-bubble" key={i}>{m}<small>DEMO · YOU</small></div>)}</div><form className="chat-form" onSubmit={sendMessage}><input value={messageDraft} onChange={e=>setMessageDraft(e.target.value)} placeholder="Write a message..." /><button type="submit" disabled={!messageDraft.trim()}><Send size={17}/></button></form></> : <div className="chat-placeholder"><MessageCircle size={36}/><h3>Select a conversation</h3><p>Choose a connected peer to begin.</p></div>}</div></div></section> }
function Empty({title,body}:{title:string,body:string}) { return <div className="empty-state"><CircleHelp size={24}/><strong>{title}</strong><p>{body}</p></div> }
function Modal({title,onClose,children}:{title:string,onClose:()=>void,children:React.ReactNode}) { return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><section className="modal"><div className="modal-heading"><h2>{title}</h2><button onClick={onClose} aria-label="Close"><X/></button></div>{children}</section></div> }
