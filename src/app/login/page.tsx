 "use client";
import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email,setEmail]=useState(""); const [password,setPassword]=useState("");
  const [error,setError]=useState(""); const [loading,setLoading]=useState(false);
  const router=useRouter();
  async function submit(e:React.FormEvent){e.preventDefault();setLoading(true);setError("");
    const supabase=createClient(); const {error}=await supabase.auth.signInWithPassword({email,password});
    if(error){setError(error.message);setLoading(false);return;} router.push("/dashboard");router.refresh();
  }
  return <main style={{minHeight:"100vh",display:"grid",gridTemplateColumns:"1fr 1fr"}}>
    <div style={{background:"#f3eee5",display:"grid",placeItems:"center",padding:30}}><div style={{textAlign:"center"}}><Link href="/" className="serif" style={{fontSize:42}}>Vowé.</Link><p className="serif" style={{fontSize:28,color:"#75634a"}}>Your story, beautifully told.</p></div></div>
    <div style={{display:"grid",placeItems:"center",padding:25}}><form onSubmit={submit} style={{width:"min(100%,390px)"}}><Link href="/" className="eyebrow">← KEMBALI KE BERANDA</Link><h1 className="serif" style={{fontSize:38,fontWeight:400,marginBottom:8}}>Selamat datang</h1><p style={{color:"#81796e",fontSize:13,marginBottom:30}}>Masuk untuk melanjutkan perjalananmu.</p>
      <label style={{fontSize:12}}>Email</label><input className="input" type="email" required value={email} onChange={e=>setEmail(e.target.value)} style={{margin:"8px 0 18px"}}/>
      <label style={{fontSize:12}}>Password</label><input className="input" type="password" required value={password} onChange={e=>setPassword(e.target.value)} style={{margin:"8px 0 18px"}}/>
      {error&&<p style={{color:"#b42318",fontSize:12}}>{error}</p>}<button className="btn" disabled={loading} style={{width:"100%",border:0,cursor:"pointer"}}>{loading?"Memproses...":"Masuk"}</button>
      <p style={{fontSize:12,color:"#81796e",textAlign:"center",marginTop:22}}>Belum punya akun? <Link href="/register" style={{color:"#9b7b4c"}}>Daftar sekarang</Link></p>
    </form></div>
    <style>{`@media(max-width:700px){main{grid-template-columns:1fr!important}main>div:first-child{min-height:180px}main>div:last-child{padding-top:45px!important;align-items:start!important}}`}</style>
  </main>;
}
