import Link from "next/link";

const themes = [
  {name:"The Heirloom",tag:"CLASSIC ELEGANCE",tone:"theme-one"},
  {name:"Golden Hour",tag:"WARM ROMANCE",tone:"theme-two"},
  {name:"Quiet Garden",tag:"BOTANICAL",tone:"theme-three"}
];

export default function Home() {
  return <main>
    <header className="container" style={{height:82,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
      <Link href="/" className="serif" style={{fontSize:30,letterSpacing:".04em"}}>Vowé<span style={{color:"#b89a68"}}>.</span></Link>
      <nav style={{display:"flex",gap:28,fontSize:13,color:"#655e54"}} className="desktop-nav">
        <a href="#themes">Koleksi Tema</a><a href="#how">Cara Kerja</a><a href="#pricing">Harga</a>
      </nav>
      <div style={{display:"flex",gap:10,alignItems:"center"}}>
        <Link href="/login" style={{fontSize:13}}>Masuk</Link>
        <Link href="/register" className="btn">Mulai Gratis</Link>
      </div>
    </header>

    <section style={{background:"#f6f1e8",position:"relative",overflow:"hidden"}}>
      <div className="container" style={{minHeight:570,display:"grid",gridTemplateColumns:"1.05fr .95fr",alignItems:"center",gap:50,paddingTop:55,paddingBottom:55}}>
        <div>
          <div className="eyebrow">A MORE PERSONAL WAY TO INVITE</div>
          <h1 className="serif" style={{fontSize:"clamp(48px,6vw,76px)",lineHeight:1.08,fontWeight:400,margin:"22px 0"}}>Awali kisahmu<br/><i style={{color:"#a78b61"}}>dengan indah.</i></h1>
          <p style={{maxWidth:440,lineHeight:1.9,color:"#746b60",fontSize:15}}>Undangan digital yang dirancang dengan penuh perhatian. Pilih desain, ceritakan kisahmu, dan bagikan momen istimewa kepada orang-orang tersayang.</p>
          <div style={{display:"flex",gap:12,marginTop:30,flexWrap:"wrap"}}>
            <Link href="/register" className="btn">Buat Undangan Gratis ↗</Link>
            <a href="#themes" className="btn btn-outline">Jelajahi Tema</a>
          </div>
          <p style={{fontSize:11,color:"#8a8176",marginTop:22}}>Tanpa kartu kredit · Mulai dalam beberapa menit</p>
        </div>
        <div style={{position:"relative",minHeight:440,display:"grid",placeItems:"center"}}>
          <div style={{width:"min(100%,390px)",height:450,background:"linear-gradient(145deg,#e5d9c7,#c9b79e)",padding:18,boxShadow:"0 25px 65px #79694b30",transform:"rotate(2deg)"}}>
            <div style={{height:"100%",border:"1px solid #ffffffa8",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",textAlign:"center",color:"#514638",background:"linear-gradient(160deg,#f7f2e9dd,#e7dccb99)"}}>
              <div className="eyebrow" style={{color:"#94784e"}}>THE WEDDING OF</div>
              <div className="serif" style={{fontSize:48,lineHeight:1.15,margin:"28px 0"}}>Alya<br/><i>&</i><br/>Rafael</div>
              <div style={{height:1,width:55,background:"#a88d65",margin:"8px 0 20px"}}/>
              <div style={{fontSize:10,letterSpacing:".2em"}}>SATURDAY · 20 JUNE 2027</div>
              <div style={{fontSize:10,letterSpacing:".16em",marginTop:9}}>JAKARTA, INDONESIA</div>
            </div>
          </div>
          <div style={{position:"absolute",bottom:8,right:0,background:"#fffdfa",padding:"13px 18px",fontSize:11,letterSpacing:".08em",boxShadow:"0 8px 25px #00000010"}}>MADE WITH LOVE · VOWÉ</div>
        </div>
      </div>
    </section>

    <section id="themes" className="section container">
      <div style={{textAlign:"center",marginBottom:42}}><div className="eyebrow">CURATED COLLECTION</div><h2 className="serif" style={{fontSize:42,fontWeight:400,margin:"13px 0"}}>Temukan gaya ceritamu</h2><p style={{color:"#81796e",fontSize:14}}>Koleksi desain yang dibuat untuk momen yang tak terlupakan.</p></div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:22}}>
        {themes.map((t,i)=><article className="card" key={t.name}>
          <div style={{height:290,background:["linear-gradient(145deg,#e9dfd0,#c6b49b)","linear-gradient(145deg,#f0e4d4,#c6a77f)","linear-gradient(145deg,#e3e7dc,#aeb9a5)"][i],display:"grid",placeItems:"center",padding:22}}>
            <div style={{width:180,height:235,background:"#fffaf1",boxShadow:"0 12px 30px #51463825",display:"flex",flexDirection:"column",justifyContent:"center",alignItems:"center",color:"#514638",textAlign:"center",border:"1px solid #ffffff"}}>
              <div className="eyebrow" style={{fontSize:8}}>TOGETHER WITH THEIR FAMILIES</div>
              <div className="serif" style={{fontSize:29,margin:"22px 0"}}>{["Alya & Rafael","Nadia & Arka","Dina & Ezra"][i]}</div>
              <div style={{fontSize:8,letterSpacing:".16em"}}>SAVE THE DATE</div>
              <div style={{fontSize:9,marginTop:10}}>20 · 06 · 2027</div>
            </div>
          </div>
          <div style={{padding:20}}><div className="eyebrow" style={{fontSize:9}}>{t.tag}</div><h3 className="serif" style={{fontSize:24,fontWeight:400,margin:"8px 0 15px"}}>{t.name}</h3><Link href="/register" style={{fontSize:12,borderBottom:"1px solid #b89a68",paddingBottom:4}}>Gunakan tema ↗</Link></div>
        </article>)}
      </div>
      <p style={{textAlign:"center",marginTop:35,fontSize:12,color:"#81796e"}}>Koleksi tema lainnya akan segera hadir.</p>
    </section>

    <section id="how" className="section" style={{background:"#f8f5ef"}}>
      <div className="container"><div style={{textAlign:"center"}}><div className="eyebrow">SIMPLE & MEANINGFUL</div><h2 className="serif" style={{fontSize:40,fontWeight:400,margin:"12px 0 45px"}}>Tiga langkah menuju hari istimewa</h2></div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:30,textAlign:"center"}}>
          {["Pilih desain","Ceritakan kisahmu","Bagikan kebahagiaan"].map((x,i)=><div key={x}><div className="serif" style={{fontSize:42,color:"#b89a68"}}>0{i+1}</div><h3 className="serif" style={{fontSize:23,fontWeight:400}}>{x}</h3><p style={{fontSize:13,color:"#81796e",lineHeight:1.8}}>{["Temukan desain yang paling menggambarkan momen kalian.","Lengkapi detail acara, foto, dan cerita cinta.","Bagikan tautan undangan kepada keluarga dan sahabat."][i]}</p></div>)}
        </div>
      </div>
    </section>

    <section id="pricing" className="section container">
      <div style={{textAlign:"center",marginBottom:40}}><div className="eyebrow">SIMPLE PRICING</div><h2 className="serif" style={{fontSize:42,fontWeight:400,margin:"12px 0"}}>Mulai dengan yang sederhana</h2></div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,380px))",justifyContent:"center",gap:20}}>
        <div className="card" style={{padding:30}}><div className="eyebrow">STARTER</div><h3 className="serif" style={{fontSize:30,fontWeight:400}}>Gratis</h3><p style={{color:"#81796e",fontSize:13}}>Untuk mulai membuat undangan pertamamu.</p><ul style={{fontSize:13,lineHeight:2.2,paddingLeft:18,color:"#655e54"}}><li>Template pilihan</li><li>Detail acara & lokasi</li><li>RSVP dan buku tamu</li></ul><Link href="/register" className="btn btn-outline" style={{width:"100%"}}>Mulai Gratis</Link></div>
        <div className="card" style={{padding:30,borderColor:"#b89a68"}}><div className="eyebrow">MOST FLEXIBLE</div><h3 className="serif" style={{fontSize:30,fontWeight:400}}>Premium</h3><p style={{color:"#81796e",fontSize:13}}>Untuk pengalaman yang lebih personal.</p><ul style={{fontSize:13,lineHeight:2.2,paddingLeft:18,color:"#655e54"}}><li>Semua koleksi tema</li><li>Galeri dan fitur tambahan</li><li>Opsi tanpa watermark</li></ul><Link href="/register" className="btn" style={{width:"100%"}}>Segera Hadir</Link></div>
      </div>
    </section>
    <footer style={{background:"#302b25",color:"#eee7dc",padding:"35px 0"}}><div className="container" style={{display:"flex",justifyContent:"space-between",gap:20,flexWrap:"wrap"}}><div><div className="serif" style={{fontSize:27}}>Vowé.</div><div style={{fontSize:11,color:"#b9ad9c",marginTop:6}}>Every love story deserves a beautiful invitation.</div></div><div style={{fontSize:11,color:"#b9ad9c",alignSelf:"center"}}>© 2026 Vowé. Crafted with care.</div></div></footer>
    <style>{`@media(max-width:760px){.container{width:calc(100% - 30px)}header nav{display:none!important}section .container{grid-template-columns:1fr!important}.section{padding:65px 0!important}#themes .container>div:last-of-type{grid-template-columns:1fr!important}#how .container>div:last-child{grid-template-columns:1fr!important}#pricing .container>div:last-child{grid-template-columns:1fr!important}.container>div[style*="grid-template-columns:repeat(2"]{grid-template-columns:1fr!important}}`}</style>
  </main>;
}
