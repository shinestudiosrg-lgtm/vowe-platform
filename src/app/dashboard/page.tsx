import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/login");
  const {data:profile}=await supabase.from("profiles").select("full_name,role").eq("id",user.id).single();
  return <main style={{minHeight:"100vh",background:"#f8f5ef"}}>
    <header style={{background:"#fffdfa",borderBottom:"1px solid #e9e1d5",padding:"18px 0"}}><div className="container" style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><Link href="/" className="serif" style={{fontSize:28}}>Vowé.</Link><form action="/auth/signout" method="post"><button className="btn btn-outline">Keluar</button></form></div></header>
    <div className="container" style={{paddingTop:48,paddingBottom:60}}>
      <div className="eyebrow">DASHBOARD</div><h1 className="serif" style={{fontSize:42,fontWeight:400,margin:"10px 0"}}>Halo, {profile?.full_name||user.email}</h1><p style={{color:"#81796e"}}>Selamat datang di ruang untuk menyiapkan hari istimewamu.</p>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16,marginTop:35}}>
        {[["01","Undangan aktif","0"],["02","Total tamu","0"],["03","Konfirmasi RSVP","0"]].map(x=><div key={x[0]} className="card" style={{padding:22}}><div className="eyebrow">{x[1]}</div><div className="serif" style={{fontSize:38,marginTop:10}}>{x[2]}</div></div>)}
      </div>
      <div className="card" style={{padding:35,marginTop:25,textAlign:"center"}}>
        <div className="serif" style={{fontSize:32}}>Kisah indahmu dimulai di sini.</div>
        <p style={{color:"#81796e",fontSize:13}}>Fitur editor undangan sedang disiapkan untuk tahap berikutnya.</p>
        <Link href="/#themes" className="btn" style={{marginTop:10}}>Jelajahi koleksi tema</Link>
      </div>
      {profile?.role==="admin"&&<div style={{marginTop:20}}><Link href="/admin" className="btn">Buka Admin Dashboard →</Link></div>}
    </div>
    <style>{`@media(max-width:700px){.container>div[style*="grid-template-columns:repeat(3"]{grid-template-columns:1fr!important}}`}</style>
  </main>;
}
