 "use client";
import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const [name,setName]=useState("");const [email,setEmail]=useState("");const [password,setPassword]=useState("");
  const [error,setError]=useState("");const [message,setMessage]=useState("");const [loading,setLoading]=useState(false);const router=useRouter();
  async function submit(e:React.FormEvent){e.preventDefault();setLoading(true);setError("");setMessage("");
    const supabase=createClient();const {data,error}=await supabase.auth.signUp({email,password,options:{data:{full_name:name}}});
    if(error){setError(error.message);setLoading(false);return;}
    if(data.session){router.push("/dashboard");router.refresh();}else{setMessage("Akun berhasil dibuat. Periksa email untuk verifikasi, lalu masuk.");setLoading(false);}
  }
  return <main style={{minHeight:"100vh",display:"grid",gridTemplateColumns:"1fr 1fr"}}>
    <div style={{background:"#f3eee5",display:"grid",placeItems:"center",padding:30}}><div style={{textAlign:"center"}}><Link href="/" className="serif" style={{fontSize:42}}>Vowé.</Link><p className="serif" style={{fontSize:28,color:"#75634a"}}>A beautiful beginning starts here.</p></div></div>
    <div style={{display:"grid",placeItems:"center",padding:25}}><form onSubmit={submit} style={{width:"min(100%,390px)"}}><Link href="/" className="eyebrow">← KEMBALI KE BERANDA</Link><h1 className="serif" style={{fontSize:38,fontWeight:400,marginBottom:8}}>Buat akun</h1><p style={{color:"#81796e",fontSize:13,marginBottom:25}}>Mulai buat undangan istimewamu.</p>
      <label style={{fontSize:12}}>Nama lengkap</label><input className="input" required value={name} onChange={e=>setName(e.target.value)} style={{margin:"8px 0 16px"}}/>
      <label style={{fontSize:12}}>Email</label><input className="input" type="email" required value={email} onChange={e=>setEmail(e.target.value)} style={{margin:"8px 0 16px"}}/>
      <label style={{fontSize:12}}>Password (minimal 8 karakter)</label><input className="input" type="password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)} style={{margin:"8px 0 18px"}}/>
      {error&&<p style={{color:"#b42318",fontSize:12}}>{error}</p>}{message&&<p style={{color:"#287a48",fontSize:12}}>{message}</p>}
      <button className="btn" disabled={loading} style={{width:"100%",border:0,cursor:"pointer"}}>{loading?"Memproses...":"Daftar Gratis"}</button>
      <p style={{fontSize:12,color:"#81796e",textAlign:"center",marginTop:22}}>Sudah punya akun? <Link href="/login" style={{color:"#9b7b4c"}}>Masuk</Link></p>
    </form></div>
    <style>{`@media(max-width:700px){main{grid-template-columns:1fr!important}main>div:first-child{min-height:180px}main>div:last-child{padding-top:45px!important;align-items:start!important}}`}</style>
  </main>;
}
