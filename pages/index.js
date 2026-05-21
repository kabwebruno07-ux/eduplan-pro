import { useState, useRef } from "react";
import Head from "next/head";

const CURRICULA = {
  CBC: {
    label: "Zambian CBC",
    full: "Zambian Competence Based Curriculum",
    color: "#E8732A",
    levels: {
      "ECE (Grade 1–2)": ["Literacy","Numeracy","Expressive Arts","Environmental Studies","Social Studies","Religious Education","Physical Education"],
      "Lower Primary (Grade 3–5)": ["English Language","Mathematics","Integrated Science","Social Studies","Expressive Arts","Civic Education","Religious Education","Physical Education","Zambian Languages"],
      "Upper Primary (Grade 6–7)": ["English Language","Mathematics","Integrated Science","Social Studies","Expressive Arts","Civic Education","Religious Education","Physical Education","Zambian Languages","Home Economics","Agricultural Science"],
      "Junior Secondary (Grade 8–9)": ["English Language","Mathematics","Biology","Physics","Chemistry","History","Geography","Civic Education","Religious Education","Physical Education","Home Economics","Agricultural Science","Business Studies","Computer Studies"],
      "Senior Secondary (Grade 10–12)": ["English Language","Mathematics","Biology","Physics","Chemistry","History","Geography","Civic Education","Religious Education","Physical Education","Home Economics","Agricultural Science","Business Studies","Computer Studies","Accountancy","Economics","Literature in English"],
    },
    docs: ["Scheme of Work","Weekly Forecast","Lesson Plan"],
  },
  Cambridge: {
    label: "Cambridge",
    full: "Cambridge International Education",
    color: "#0066CC",
    levels: {
      "EYFS (Ages 3–5)": ["Communication & Language","Literacy","Mathematics","Understanding the World","Expressive Arts & Design","Personal Social Emotional Development","Physical Development"],
      "Cambridge Primary (Grade 1–6)": ["English","Mathematics","Science","Computing","Global Perspectives","Art & Design","Music","Physical Education"],
      "Cambridge Lower Secondary (Grade 7–9)": ["English","Mathematics","Science","Computing","Global Perspectives","History","Geography","Art & Design","Music","Physical Education"],
      "IGCSE (Grade 10–11)": ["English Language","English Literature","Mathematics","Additional Mathematics","Biology","Chemistry","Physics","Combined Science","History","Geography","Economics","Business Studies","Accounting","Computer Science","Art & Design","Physical Education","Sociology"],
      "A Level (Grade 12–13)": ["English Language","English Literature","Mathematics","Further Mathematics","Biology","Chemistry","Physics","History","Geography","Economics","Business","Accounting","Computer Science","Psychology","Sociology","Art & Design"],
    },
    docs: ["Lesson Plan","Scheme of Work"],
  },
  IB: {
    label: "IB",
    full: "International Baccalaureate",
    color: "#00539C",
    levels: {
      "PYP (Ages 3–12)": ["Language","Mathematics","Science","Social Studies","Arts","Physical & Health Education","Personal, Social & Physical Education"],
      "MYP (Ages 11–16)": ["Language & Literature","Language Acquisition","Mathematics","Sciences","Individuals & Societies","Arts","Physical & Health Education","Design"],
      "DP Year 1 (Grade 11)": ["Language A","Language B","Mathematics: Analysis & Approaches","Mathematics: Applications & Interpretation","Biology","Chemistry","Physics","Environmental Systems & Societies","History","Geography","Economics","Business Management","Computer Science","Psychology","Visual Arts","Music","Theatre"],
      "DP Year 2 (Grade 12)": ["Language A","Language B","Mathematics: Analysis & Approaches","Mathematics: Applications & Interpretation","Biology","Chemistry","Physics","Environmental Systems & Societies","History","Geography","Economics","Business Management","Computer Science","Psychology","Visual Arts","Music","Theatre"],
    },
    docs: ["Lesson Plan","Scheme of Work"],
  },
};

const TERMS = ["Term 1","Term 2","Term 3"];
const WEEKS = Array.from({length:14},(_,i)=>`Week ${i+1}`);
const DURATIONS = ["30 minutes","40 minutes","45 minutes","60 minutes","70 minutes","80 minutes","90 minutes","2 lessons (double period)"];

export default function EduPlanPro() {
  const [screen, setScreen] = useState("home");
  const [step,   setStep]   = useState(1);
  const [form,   setForm]   = useState({curriculum:"",level:"",subject:"",docType:"",term:"",week:"",topic:"",duration:"",classSize:"",notes:""});
  const [output,  setOutput]  = useState("");
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");
  const [copied,  setCopied]  = useState(false);
  const resultRef = useRef(null);

  const currData    = form.curriculum ? CURRICULA[form.curriculum] : null;
  const levelList   = currData ? Object.keys(currData.levels) : [];
  const subjectList = (currData && form.level) ? (currData.levels[form.level] || []) : [];
  const docList     = currData ? currData.docs : [];

  function setF(key, val) { setForm(f => ({ ...f, [key]: val })); }

  function canProceed() {
    if (step === 1) return !!form.curriculum;
    if (step === 2) return !!form.level && !!form.subject && !!form.docType;
    if (step === 3) return !!form.topic;
    return false;
  }

  async function handleGenerate() {
    setLoading(true); setOutput(""); setError(""); setScreen("result");
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Something went wrong.");
        setLoading(false);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let text = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        const lines = chunk.split("\n").filter(l => l.startsWith("data:"));
        for (const line of lines) {
          try {
            const json = JSON.parse(line.slice(5));
            if (json.type === "content_block_delta" && json.delta?.text) {
              text += json.delta.text;
              setOutput(text);
              if (resultRef.current) resultRef.current.scrollTop = resultRef.current.scrollHeight;
            }
          } catch {}
        }
      }
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  function handleCopy() {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  }

  function handlePrint() {
    const win = window.open("", "_blank");
    win.document.write(`<html><head><title>${form.docType} — ${form.subject}</title>
    <style>body{font-family:'Georgia',serif;max-width:860px;margin:40px auto;padding:24px;line-height:1.8;color:#1a1a1a;font-size:14px;}
    h1,h2,h3{color:#1B3A4B;margin-top:24px;}pre{white-space:pre-wrap;font-family:'Georgia',serif;}</style>
    </head><body><pre>${output.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}</pre></body></html>`);
    win.document.close(); win.print();
  }

  function handleNew() {
    setScreen("home"); setStep(1);
    setForm({curriculum:"",level:"",subject:"",docType:"",term:"",week:"",topic:"",duration:"",classSize:"",notes:""});
    setOutput(""); setError("");
  }

  const S = {
    app:{minHeight:"100vh",background:"linear-gradient(150deg,#0D1B2A 0%,#162435 40%,#0F2233 100%)",fontFamily:"'Georgia','Times New Roman',serif",color:"#E8E0D0"},
    nav:{padding:"16px 40px",display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:"1px solid rgba(255,255,255,0.07)",background:"rgba(0,0,0,0.3)",backdropFilter:"blur(14px)",position:"sticky",top:0,zIndex:100},
    logo:{fontSize:"1.35rem",fontWeight:"bold",letterSpacing:"0.04em",color:"#F4C97A",cursor:"pointer"},
    logoSub:{fontSize:"0.65rem",color:"#7A9DB5",letterSpacing:"0.14em",display:"block",marginTop:2},
    navBtn:{background:"rgba(244,201,122,0.1)",border:"1px solid rgba(244,201,122,0.28)",color:"#F4C97A",padding:"8px 20px",borderRadius:6,cursor:"pointer",fontSize:"0.83rem",letterSpacing:"0.06em",fontFamily:"inherit"},
    hero:{textAlign:"center",padding:"72px 20px 36px"},
    heroTag:{display:"inline-block",background:"rgba(244,201,122,0.1)",border:"1px solid rgba(244,201,122,0.22)",color:"#F4C97A",fontSize:"0.7rem",letterSpacing:"0.16em",padding:"5px 16px",borderRadius:20,marginBottom:22},
    heroTitle:{fontSize:"clamp(2rem,5vw,3.2rem)",fontWeight:"bold",lineHeight:1.2,marginBottom:14,color:"#F0EBE0"},
    heroSub:{fontSize:"1rem",color:"#8BACC0",maxWidth:540,margin:"0 auto 38px",lineHeight:1.75},
    bigBtn:{background:"linear-gradient(135deg,#E8732A,#F4A823)",color:"#fff",border:"none",padding:"15px 46px",borderRadius:8,fontSize:"0.98rem",letterSpacing:"0.08em",cursor:"pointer",fontFamily:"inherit",fontWeight:"bold",boxShadow:"0 8px 28px rgba(232,115,42,0.32)"},
    cards:{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(270px,1fr))",gap:20,maxWidth:940,margin:"52px auto",padding:"0 20px"},
    card:col=>({background:"rgba(255,255,255,0.038)",border:`1px solid ${col}2A`,borderRadius:12,padding:"26px 22px",cursor:"pointer",transition:"all 0.22s"}),
    cardAccent:col=>({width:36,height:3,borderRadius:2,background:col,marginBottom:14}),
    cardTitle:{fontSize:"1.05rem",fontWeight:"bold",marginBottom:6,color:"#F0EBE0"},
    cardSub:{fontSize:"0.8rem",color:"#7A9DB5",lineHeight:1.6},
    wizardWrap:{maxWidth:660,margin:"0 auto",padding:"36px 20px"},
    stepBar:{display:"flex",alignItems:"flex-start",marginBottom:36,gap:0},
    stepDot:(a,d)=>({width:34,height:34,borderRadius:"50%",background:d?"#E8732A":a?"rgba(244,201,122,0.15)":"rgba(255,255,255,0.04)",border:`2px solid ${d?"#E8732A":a?"#F4C97A":"rgba(255,255,255,0.1)"}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"0.78rem",color:d?"#fff":a?"#F4C97A":"#555",fontWeight:"bold",flexShrink:0}),
    stepLine:d=>({width:80,height:2,background:d?"#E8732A":"rgba(255,255,255,0.07)",marginTop:16}),
    stepLabel:a=>({fontSize:"0.65rem",letterSpacing:"0.1em",color:a?"#F4C97A":"#444",marginTop:5,textAlign:"center"}),
    panel:{background:"rgba(255,255,255,0.038)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:14,padding:"30px"},
    panelTitle:{fontSize:"1.25rem",fontWeight:"bold",marginBottom:5,color:"#F0EBE0"},
    panelSub:{fontSize:"0.8rem",color:"#6A8FA5",marginBottom:26},
    grid:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10},
    optBtn:(sel,col)=>({background:sel?`${col}20`:"rgba(255,255,255,0.03)",border:`1.5px solid ${sel?col:"rgba(255,255,255,0.09)"}`,color:sel?"#F0EBE0":"#7A8FA0",padding:"13px 15px",borderRadius:8,cursor:"pointer",fontSize:"0.86rem",textAlign:"left",fontFamily:"inherit",transition:"all 0.17s"}),
    label:{fontSize:"0.72rem",letterSpacing:"0.1em",color:"#5A7A90",marginBottom:7,display:"block",marginTop:4},
    input:{width:"100%",background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.1)",borderRadius:8,padding:"11px 13px",color:"#E8E0D0",fontFamily:"inherit",fontSize:"0.88rem",outline:"none",boxSizing:"border-box"},
    textarea:{width:"100%",background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.1)",borderRadius:8,padding:"11px 13px",color:"#E8E0D0",fontFamily:"inherit",fontSize:"0.88rem",outline:"none",resize:"vertical",boxSizing:"border-box",minHeight:96},
    select:{width:"100%",background:"#162435",border:"1px solid rgba(255,255,255,0.1)",borderRadius:8,padding:"11px 13px",color:"#E8E0D0",fontFamily:"inherit",fontSize:"0.88rem",outline:"none",cursor:"pointer"},
    navRow:{display:"flex",justifyContent:"space-between",marginTop:26,gap:10},
    backBtn:{background:"transparent",border:"1px solid rgba(255,255,255,0.12)",color:"#7A8FA0",padding:"11px 26px",borderRadius:8,cursor:"pointer",fontFamily:"inherit",fontSize:"0.86rem"},
    nextBtn:ok=>({background:ok?"linear-gradient(135deg,#E8732A,#F4A823)":"rgba(255,255,255,0.05)",border:"none",color:ok?"#fff":"#444",padding:"11px 34px",borderRadius:8,cursor:ok?"pointer":"not-allowed",fontFamily:"inherit",fontSize:"0.86rem",fontWeight:"bold",letterSpacing:"0.06em"}),
    genBtn:ok=>({background:ok?"linear-gradient(135deg,#1B7A4B,#27AE72)":"rgba(255,255,255,0.05)",border:"none",color:ok?"#fff":"#444",padding:"13px 38px",borderRadius:8,cursor:ok?"pointer":"not-allowed",fontFamily:"inherit",fontSize:"0.93rem",fontWeight:"bold",letterSpacing:"0.08em",boxShadow:ok?"0 6px 22px rgba(27,122,75,0.3)":"none"}),
    resultWrap:{maxWidth:880,margin:"0 auto",padding:"28px 20px"},
    resultHeader:{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:18,flexWrap:"wrap",gap:10},
    resultTitle:{fontSize:"1.1rem",color:"#F4C97A",fontWeight:"bold"},
    actionRow:{display:"flex",gap:9,flexWrap:"wrap"},
    actionBtn:col=>({background:`${col}14`,border:`1px solid ${col}40`,color:col,padding:"8px 18px",borderRadius:6,cursor:"pointer",fontSize:"0.8rem",fontFamily:"inherit",letterSpacing:"0.06em"}),
    resultBox:{background:"rgba(255,255,255,0.032)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:12,padding:"28px",whiteSpace:"pre-wrap",fontSize:"0.89rem",lineHeight:1.9,color:"#D0C8B8",maxHeight:"70vh",overflowY:"auto",fontFamily:"'Georgia',serif"},
    dot:{display:"inline-block",width:7,height:7,borderRadius:"50%",background:"#F4C97A",marginLeft:5,animation:"pulse 1.2s infinite"},
  };

  const STEPS = ["Curriculum","Details","Content"];

  return (
    <>
      <Head>
        <title>EduPlan Pro — Zambian CBC, Cambridge & IB Planning Tool</title>
        <meta name="description" content="AI-powered educational planning tool for Zambian CBC, Cambridge, and IB curricula. Generate Schemes of Work, Weekly Forecasts, and Lesson Plans instantly." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div style={S.app}>
        <nav style={S.nav}>
          <div onClick={handleNew} style={{cursor:"pointer"}}>
            <span style={S.logo}>EduPlan Pro</span>
            <span style={S.logoSub}>ZAMBIAN CBC · CAMBRIDGE · IB</span>
          </div>
          {screen !== "home" && <button style={S.navBtn} onClick={handleNew}>+ New Document</button>}
        </nav>

        {/* HOME */}
        {screen === "home" && (
          <div style={{animation:"fadeUp 0.45s ease"}}>
            <div style={S.hero}>
              <div style={S.heroTag}>AI-POWERED EDUCATIONAL PLANNING</div>
              <h1 style={S.heroTitle}>Professional Teaching<br/>Documents, Instantly</h1>
              <p style={S.heroSub}>Generate complete Schemes of Work, Weekly Forecasts, and Lesson Plans for the Zambian CBC, Cambridge International, and IB curricula. Early Years to Secondary.</p>
              <button style={S.bigBtn} onClick={() => setScreen("create")}>Create a Document</button>
            </div>

            <div style={S.cards}>
              {Object.entries(CURRICULA).map(([key, info]) => (
                <div key={key} className="card-hover" style={{...S.card(info.color), transition:"all 0.22s"}}
                  onClick={() => { setF("curriculum", key); setScreen("create"); setStep(2); }}>
                  <div style={S.cardAccent(info.color)} />
                  <div style={S.cardTitle}>{info.full}</div>
                  <div style={S.cardSub}>{Object.keys(info.levels).join(" · ")}</div>
                  <div style={{marginTop:14,fontSize:"0.76rem",color:info.color,letterSpacing:"0.08em"}}>{info.docs.join(" · ")} →</div>
                </div>
              ))}
              <div style={{...S.card("#334"),gridColumn:"1/-1",cursor:"default",background:"rgba(255,255,255,0.025)"}}>
                <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))",gap:18}}>
                  {[{icon:"📋",t:"Scheme of Work",d:"Full term plans with weekly competency breakdowns"},{icon:"📅",t:"Weekly Forecast",d:"Day-by-day Zambian CBC teaching plans"},{icon:"📝",t:"Lesson Plans",d:"Complete lesson plans for all three curricula"},{icon:"🔒",t:"Secure & Private",d:"Your API key stays on the server — never exposed"}].map(f=>(
                    <div key={f.t}>
                      <div style={{fontSize:"1.4rem",marginBottom:5}}>{f.icon}</div>
                      <div style={{fontSize:"0.86rem",fontWeight:"bold",color:"#F0EBE0",marginBottom:3}}>{f.t}</div>
                      <div style={{fontSize:"0.76rem",color:"#6A8A9A"}}>{f.d}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* WIZARD */}
        {screen === "create" && (
          <div style={S.wizardWrap}>
            <div style={S.stepBar}>
              {STEPS.map((label, i) => {
                const n = i+1, active = step===n, done = step>n;
                return (
                  <div key={label} style={{display:"flex",flexDirection:"column",alignItems:"center"}}>
                    <div style={{display:"flex",alignItems:"center"}}>
                      <div style={S.stepDot(active, done)}>{done ? "✓" : n}</div>
                      {i < STEPS.length-1 && <div style={S.stepLine(done)} />}
                    </div>
                    <div style={S.stepLabel(active)}>{label.toUpperCase()}</div>
                  </div>
                );
              })}
            </div>

            {step === 1 && (
              <div style={{...S.panel, animation:"fadeUp 0.3s ease"}}>
                <div style={S.panelTitle}>Choose a Curriculum</div>
                <div style={S.panelSub}>Select the curriculum framework for your document</div>
                <div style={{display:"flex",flexDirection:"column",gap:10}}>
                  {Object.entries(CURRICULA).map(([key, info]) => (
                    <button key={key} className="opt-hover" style={S.optBtn(form.curriculum===key, info.color)}
                      onClick={() => { setF("curriculum", key); setF("level",""); setF("subject",""); setF("docType",""); }}>
                      <div style={{fontWeight:"bold",marginBottom:2,color:form.curriculum===key?info.color:undefined}}>{info.full}</div>
                      <div style={{fontSize:"0.73rem",opacity:0.65}}>{info.docs.join(" · ")} &nbsp;|&nbsp; {Object.keys(info.levels).length} levels</div>
                    </button>
                  ))}
                </div>
                <div style={S.navRow}>
                  <button style={S.backBtn} onClick={() => setScreen("home")}>← Home</button>
                  <button style={S.nextBtn(canProceed())} disabled={!canProceed()} onClick={() => setStep(2)}>Continue →</button>
                </div>
              </div>
            )}

            {step === 2 && currData && (
              <div style={{...S.panel, animation:"fadeUp 0.3s ease"}}>
                <div style={S.panelTitle}>Document Details</div>
                <div style={S.panelSub}>Set the grade level, subject, and document type</div>

                <label style={S.label}>GRADE / LEVEL</label>
                <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:18}}>
                  {levelList.map(l => (
                    <button key={l} className="opt-hover" style={S.optBtn(form.level===l, currData.color)}
                      onClick={() => { setF("level", l); setF("subject",""); }}>{l}</button>
                  ))}
                </div>

                {form.level && <>
                  <label style={S.label}>SUBJECT</label>
                  <div style={{...S.grid,marginBottom:18}}>
                    {subjectList.map(s => (
                      <button key={s} className="opt-hover" style={S.optBtn(form.subject===s, currData.color)}
                        onClick={() => setF("subject", s)}>{s}</button>
                    ))}
                  </div>
                </>}

                {form.subject && <>
                  <label style={S.label}>DOCUMENT TYPE</label>
                  <div style={{display:"flex",gap:10,flexWrap:"wrap",marginBottom:4}}>
                    {docList.map(d => (
                      <button key={d} className="opt-hover" style={{...S.optBtn(form.docType===d, currData.color),flex:"1 0 auto"}}
                        onClick={() => setF("docType", d)}>{d}</button>
                    ))}
                  </div>
                </>}

                <div style={S.navRow}>
                  <button style={S.backBtn} onClick={() => setStep(1)}>← Back</button>
                  <button style={S.nextBtn(canProceed())} disabled={!canProceed()} onClick={() => setStep(3)}>Continue →</button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div style={{...S.panel, animation:"fadeUp 0.3s ease"}}>
                <div style={S.panelTitle}>Content Details</div>
                <div style={S.panelSub}>Provide the specifics for your {form.docType}</div>

                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginBottom:14}}>
                  <div>
                    <label style={S.label}>{form.curriculum==="IB" ? "UNIT / TERM" : "TERM"}</label>
                    <select style={S.select} value={form.term} onChange={e => setF("term", e.target.value)}>
                      <option value="">Select...</option>
                      {(form.curriculum==="IB" ? ["Unit 1","Unit 2","Unit 3","Unit 4","Term 1","Term 2","Term 3"] : TERMS).map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  {form.docType==="Weekly Forecast" && (
                    <div>
                      <label style={S.label}>WEEK</label>
                      <select style={S.select} value={form.week} onChange={e => setF("week", e.target.value)}>
                        <option value="">Select...</option>
                        {WEEKS.map(w => <option key={w}>{w}</option>)}
                      </select>
                    </div>
                  )}
                  {form.docType==="Lesson Plan" && (
                    <div>
                      <label style={S.label}>LESSON DURATION</label>
                      <select style={S.select} value={form.duration} onChange={e => setF("duration", e.target.value)}>
                        <option value="">Select...</option>
                        {DURATIONS.map(d => <option key={d}>{d}</option>)}
                      </select>
                    </div>
                  )}
                  <div>
                    <label style={S.label}>CLASS SIZE (OPTIONAL)</label>
                    <input style={S.input} placeholder="e.g. 35 learners" value={form.classSize} onChange={e => setF("classSize", e.target.value)} />
                  </div>
                </div>

                <div style={{marginBottom:14}}>
                  <label style={S.label}>
                    {form.docType==="Scheme of Work" ? "TOPICS / UNITS TO COVER *" : form.docType==="Weekly Forecast" ? "WEEK TOPIC / SUB-TOPICS *" : "LESSON TOPIC *"}
                  </label>
                  <textarea style={S.textarea}
                    placeholder={form.docType==="Scheme of Work" ? "List the main topics and sub-topics for the term..." : form.docType==="Weekly Forecast" ? "Enter this week's topic and sub-topics..." : "Enter the specific lesson topic..."}
                    value={form.topic} onChange={e => setF("topic", e.target.value)} rows={4} />
                </div>

                <div style={{marginBottom:6}}>
                  <label style={S.label}>ADDITIONAL NOTES / SPECIAL INSTRUCTIONS (OPTIONAL)</label>
                  <textarea style={S.textarea}
                    placeholder="E.g. focus on practical activities, include HIV/AIDS cross-cutting issues, limited textbook availability..."
                    value={form.notes} onChange={e => setF("notes", e.target.value)} rows={3} />
                </div>

                <div style={S.navRow}>
                  <button style={S.backBtn} onClick={() => setStep(2)}>← Back</button>
                  <button style={S.genBtn(canProceed())} disabled={!canProceed()} onClick={handleGenerate}>
                    ✦ Generate Document
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* RESULT */}
        {screen === "result" && (
          <div style={{...S.resultWrap, animation:"fadeUp 0.4s ease"}}>
            <div style={S.resultHeader}>
              <div>
                <div style={S.resultTitle}>{form.docType} — {form.subject} — {form.level}</div>
                <div style={{fontSize:"0.73rem",color:"#4A6A80",marginTop:2}}>{CURRICULA[form.curriculum]?.full} · {form.term || ""}</div>
              </div>
              <div style={S.actionRow}>
                {!loading && output && <>
                  <button style={S.actionBtn("#F4C97A")} onClick={handleCopy}>{copied ? "✓ Copied!" : "Copy Text"}</button>
                  <button style={S.actionBtn("#A8D5B5")} onClick={handlePrint}>Print</button>
                  <button style={S.actionBtn("#A8C5D8")} onClick={handleNew}>+ New</button>
                </>}
              </div>
            </div>

            {error && (
              <div style={{background:"#3A1010",border:"1px solid #8B3030",borderRadius:8,padding:"14px 18px",marginBottom:18,color:"#E08080",fontSize:"0.86rem"}}>
                Error: {error}
              </div>
            )}

            <div style={S.resultBox} ref={resultRef}>
              {output || (loading && (
                <span style={{color:"#4A6A80",fontStyle:"italic"}}>
                  Generating your {form.docType}
                  <span style={{...S.dot, animationDelay:"0s"}} />
                  <span style={{...S.dot, animationDelay:"0.3s"}} />
                  <span style={{...S.dot, animationDelay:"0.6s"}} />
                </span>
              ))}
            </div>
            {loading && (
              <div style={{textAlign:"center",marginTop:14,fontSize:"0.72rem",color:"#3A5A70",letterSpacing:"0.1em"}}>
                GENERATING — THIS MAY TAKE A MOMENT
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
