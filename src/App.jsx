import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useSpring, AnimatePresence, useInView } from 'framer-motion'
import { roles, projects, skills, studies } from './data.js'
import hero from './assets/hero.jpg'
import about from './assets/about.jpg'
import contact from './assets/contact.jpg'

const EMAIL = 'Contacts.blaise@gmail.com'
const reveal = (d = 0) => ({ initial:{opacity:0,y:40,filter:'blur(8px)'}, whileInView:{opacity:1,y:0,filter:'blur(0px)'}, viewport:{once:true,margin:'-80px'}, transition:{duration:.8,delay:d,ease:[.2,.7,.2,1]} })

function Loader({ done }) {
  const [n, setN] = useState(0)
  useEffect(() => { const i = setInterval(() => setN(v => { if (v >= 100) { clearInterval(i); setTimeout(done, 250); return 100 } return v + 4 }), 40); return () => clearInterval(i) }, [])
  return <motion.div className="loader" exit={{ clipPath:'inset(0 0 100% 0)' }} transition={{ duration:.9, ease:[.7,0,.2,1] }}>
    <div className="ld-name">BK</div><div className="ld-bar"><span style={{ width:n+'%' }} /></div><div className="ld-n">{n}%</div></motion.div>
}

function Neural() {
  const ref = useRef()
  useEffect(() => {
    const c = ref.current, x = c.getContext('2d'); let w, h, raf; const m = { x:-999, y:-999 }
    const size = () => { w = c.width = innerWidth; h = c.height = innerHeight }; size()
    const N = Math.min(90, Math.floor(innerWidth / 14)), P = Array.from({ length:N }, () => ({ x:Math.random()*w, y:Math.random()*h, vx:(Math.random()-.5)*.35, vy:(Math.random()-.5)*.35 }))
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const draw = () => {
      x.clearRect(0,0,w,h)
      P.forEach((p,i) => {
        if (!still) { p.x += p.vx; p.y += p.vy }
        if (p.x<0||p.x>w) p.vx*=-1; if (p.y<0||p.y>h) p.vy*=-1
        const dm = Math.hypot(p.x-m.x, p.y-m.y)
        if (dm < 140) { p.x += (p.x-m.x)*.012; p.y += (p.y-m.y)*.012 }
        x.fillStyle = dm<140 ? '#F2B90F' : 'rgba(160,185,220,.55)'; x.beginPath(); x.arc(p.x,p.y,dm<140?2.6:1.6,0,7); x.fill()
        for (let j=i+1;j<N;j++){ const q=P[j], d=Math.hypot(p.x-q.x,p.y-q.y); if(d<130){ x.strokeStyle=`rgba(120,160,220,${.18*(1-d/130)})`; x.beginPath(); x.moveTo(p.x,p.y); x.lineTo(q.x,q.y); x.stroke() } }
      })
      raf = requestAnimationFrame(draw)
    }
    draw()
    const mv = e => { m.x = e.clientX; m.y = e.clientY }
    addEventListener('mousemove', mv); addEventListener('resize', size)
    return () => { cancelAnimationFrame(raf); removeEventListener('mousemove', mv); removeEventListener('resize', size) }
  }, [])
  return <canvas ref={ref} className="neural" aria-hidden="true" />
}

function Typer() {
  const [i, setI] = useState(0), [t, setT] = useState(''), [del, setDel] = useState(false)
  useEffect(() => {
    const r = roles[i]; const id = setTimeout(() => {
      if (!del && t === r) return setDel(true)
      if (del && t === '') { setDel(false); return setI((i+1) % roles.length) }
      setT(del ? r.slice(0, t.length-1) : r.slice(0, t.length+1))
    }, !del && t === r ? 1600 : del ? 28 : 60); return () => clearTimeout(id)
  }, [t, del, i])
  return <span className="typer">{t}<i /></span>
}

function Magnetic({ children, ...p }) {
  const ref = useRef()
  const move = e => { const b = ref.current.getBoundingClientRect(); ref.current.style.transform = `translate(${(e.clientX-b.left-b.width/2)*.25}px,${(e.clientY-b.top-b.height/2)*.35}px)` }
  return <a ref={ref} {...p} onMouseMove={move} onMouseLeave={() => ref.current.style.transform = ''} className={'btn ' + (p.className||'')}>{children}</a>
}

function Tilt({ children, className = '' }) {
  const ref = useRef()
  const move = e => { const b = ref.current.getBoundingClientRect(), px = (e.clientX-b.left)/b.width, py = (e.clientY-b.top)/b.height
    ref.current.style.transform = `perspective(900px) rotateY(${(px-.5)*10}deg) rotateX(${(.5-py)*10}deg) translateZ(0)`
    ref.current.style.setProperty('--mx', px*100+'%'); ref.current.style.setProperty('--my', py*100+'%') }
  return <div ref={ref} className={'tilt ' + className} onMouseMove={move} onMouseLeave={() => ref.current.style.transform = ''}>{children}</div>
}

function Count({ to }) {
  const ref = useRef(), on = useInView(ref, { once:true }), [v, setV] = useState(0)
  useEffect(() => { if (!on) return; let s; const f = t => { s ??= t; const p = Math.min((t-s)/1400, 1); setV(Math.round(to*(1-Math.pow(1-p,3)))); if (p<1) requestAnimationFrame(f) }; requestAnimationFrame(f) }, [on])
  return <span ref={ref}>{v}</span>
}

export default function App() {
  const [ready, setReady] = useState(false), [filter, setFilter] = useState('Tous'), [copied, setCopied] = useState(false)
  const { scrollYProgress } = useScroll(), bar = useSpring(scrollYProgress, { stiffness:120, damping:25 })
  useEffect(() => { const g = document.documentElement, mv = e => { g.style.setProperty('--cx', e.clientX+'px'); g.style.setProperty('--cy', e.clientY+'px') }; addEventListener('mousemove', mv); return () => removeEventListener('mousemove', mv) }, [])
  const list = projects.filter(p => filter === 'Tous' || p.k === filter)
  const techs = Object.values(skills).flat()
  const copy = () => navigator.clipboard?.writeText(EMAIL).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000) })
  return <>
    <AnimatePresence>{!ready && <Loader done={() => setReady(true)} />}</AnimatePresence>
    <motion.div className="progress" style={{ scaleX:bar }} />
    <div className="glow" /><Neural />
    <nav className="nav"><a href="#top" className="logo">BK<b>.</b></a>
      <div>{[['À propos','about'],['Projets','projets'],['Compétences','skills'],['Contact','contact']].map(([l,h]) => <a key={h} href={'#'+h}>{l}</a>)}</div></nav>

    <header id="top" className="hero"><div className="wrap hero-grid">
      <div>
        <motion.p className="hi" initial={{opacity:0,x:-20}} animate={ready&&{opacity:1,x:0}} transition={{delay:.2}}>Bonjour, je suis</motion.p>
        <h1 aria-label="Blaise Pascal Kamga Fogue">{'Blaise Pascal'.split('').map((c,i) => <motion.span key={i} className="ch" initial={{y:'110%',rotate:8}} animate={ready&&{y:0,rotate:0}} transition={{delay:.3+i*.04,duration:.7,ease:[.2,.7,.2,1]}}>{c===' '?'\u00A0':c}</motion.span>)}
          <br/><span className="grad">{'Kamga Fogue'.split('').map((c,i) => <motion.span key={i} className="ch" initial={{y:'110%',rotate:8}} animate={ready&&{y:0,rotate:0}} transition={{delay:.8+i*.04,duration:.7,ease:[.2,.7,.2,1]}}>{c===' '?'\u00A0':c}</motion.span>)}</span></h1>
        <motion.p className="role" initial={{opacity:0}} animate={ready&&{opacity:1}} transition={{delay:1.5}}>Je suis <Typer /></motion.p>
        <motion.p className="lead" initial={{opacity:0,y:20}} animate={ready&&{opacity:1,y:0}} transition={{delay:1.7}}>Des applications web complètes, avec des modèles qui voient et prédisent. Master 1 Recherche en IA, Université de Dschang.</motion.p>
        <motion.div className="btns" initial={{opacity:0,y:20}} animate={ready&&{opacity:1,y:0}} transition={{delay:1.9}}>
          <Magnetic href="#projets" className="main">Voir mes projets</Magnetic><Magnetic href="#contact">Me contacter</Magnetic></motion.div>
      </div>
      <motion.div className="portrait" initial={{opacity:0,scale:.85}} animate={ready&&{opacity:1,scale:1}} transition={{delay:.6,duration:1}}>
        <div className="ring" /><div className="ring r2" /><img src={hero} alt="Portrait de Blaise Pascal Kamga Fogue" />
        {[['Python','c1'],['React','c2'],['OpenCV','c3']].map(([n,c]) => <span key={n} className={'chip '+c}>{n}</span>)}
      </motion.div></div>
      <div className="scroll">Défiler</div></header>

    <div className="marquee"><div>{[...techs,...techs].map((t,i) => <span key={i}>{t}<em>✦</em></span>)}</div></div>

    <section id="about" className="wrap about">
      <motion.div {...reveal()}><Tilt className="photo"><img src={about} alt="Blaise en chemise à motifs" /></Tilt></motion.div>
      <div><motion.h2 {...reveal()}>À propos</motion.h2>
        <motion.p {...reveal(.1)}>Informaticien diplômé en <b>Conception et Développement Réseau et Internet</b>, je me spécialise aujourd’hui en intelligence artificielle. Je relie le développement web full-stack à la vision par ordinateur et aux modèles prédictifs, avec un intérêt marqué pour la santé.</motion.p>
        <motion.p {...reveal(.2)}>Rigueur, esprit d’analyse, adaptation rapide et travail en équipe : je cherche des équipes ambitieuses pour construire des solutions performantes et évolutives.</motion.p>
        <div className="stats">{[[projects.length,'projets'],[studies.length,'diplômes'],[techs.length,'technologies']].map(([n,l]) => <motion.div key={l} {...reveal(.3)}><strong><Count to={n} /></strong><span>{l}</span></motion.div>)}</div>
        <div className="timeline">{studies.map(([a,b,y],i) => <motion.div key={a} {...reveal(i*.1)}><time>{y}</time><div><b>{a}</b><span>{b}</span></div></motion.div>)}</div>
      </div></section>

    <section id="projets" className="wrap"><motion.h2 {...reveal()}>Projets</motion.h2>
      <div className="tabs">{['Tous','IA','Web'].map(f => <button key={f} onClick={() => setFilter(f)} className={filter===f?'on':''}>{f}{filter===f && <motion.i layoutId="tab" />}</button>)}</div>
      <motion.div layout className="grid"><AnimatePresence mode="popLayout">{list.map(p => <motion.div layout key={p.t} className={p.big?'big':''} initial={{opacity:0,scale:.9}} animate={{opacity:1,scale:1}} exit={{opacity:0,scale:.9}} transition={{duration:.45}}>
        <Tilt className="card"><div className="spot" /><div className="meta"><span className={'kind '+p.k}>{p.k}</span><span>{p.y}</span></div><h3>{p.t}</h3><p>{p.d}</p><ul>{p.s.map(s => <li key={s}>{s}</li>)}</ul></Tilt></motion.div>)}</AnimatePresence></motion.div></section>

    <section id="skills" className="wrap"><motion.h2 {...reveal()}>Compétences</motion.h2>
      <div className="skgrid">{Object.entries(skills).map(([g,l],i) => <motion.div key={g} className="skbox" {...reveal(i*.08)}><h3>{g}</h3><div>{l.map(s => <span key={s}>{s}</span>)}</div></motion.div>)}</div></section>

    <section id="contact" className="wrap contact">
      <motion.div {...reveal()}><h2>Construisons quelque chose ensemble.</h2><p>Stage, emploi ou projet : écrivez-moi, je réponds vite.</p>
        <div className="btns"><Magnetic href={'mailto:'+EMAIL} className="main">Envoyer un e-mail</Magnetic><button className="btn" onClick={copy}>{copied?'Adresse copiée ✓':'Copier l’adresse'}</button></div>
        <ul><li><a href="tel:+237697818654">+237 697 81 86 54</a></li><li>Yaoundé, Cameroun</li><li>LinkedIn : blaise fogue</li></ul></motion.div>
      <motion.div {...reveal(.15)}><Tilt className="photo"><img src={contact} alt="Blaise souriant en chemise jaune" /></Tilt></motion.div></section>
    <footer>© 2026 Blaise Pascal Kamga Fogue</footer>
  </>
}
