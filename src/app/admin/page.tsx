import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function AdminPage(){
  const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
  if(!user)redirect("/login");
  const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).single();
  if(profile?.role!=="admin")redirect("/dashboard");
  const {count:users}=await supabase.from("profiles").select("*",{count:"exact",head:true});
  const {count:invitations}=await supabase.from("invitations").select("*",{count:"exact",head:true});
  return <main style={{minHeight:"100vh",background:"#f8f5ef"}}><header style={{background:"#302b25",color:"#fff",padding:22}}><div className="container" style={{display:"flex",justifyContent:"space-between"}}><Link href="/" className="serif" style={{fontSize:26}}>Vowé. <span style={{fontSize:12,fontFamily:"sans-serif",color:"#c5ad85"}}>ADMIN</span></Link><Link href="/dashboard" style={{fontSize:13}}>Dashboard pengguna →</Link></div></header>
    <div className="container" style={{paddingTop:45}}><div className="eyebrow">CONTROL CENTER</div><h1 className="serif" style={{fontSize:42,fontWeight:400}}>Admin Dashboard</h1><div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16,marginTop:28}}>
      {[["Total pengguna",String(users??0)],["Total undangan",String(invitations??0)],["Status platform","Aktif"]].map(x=><div className="card" key={x[0]} style={{padding:24}}><div className="eyebrow">{x[0]}</div><div className="serif" style={{fontSize:34,marginTop:12}}>{x[1]}</div></div>)}
    </div><div className="card" style={{padding:25,marginTop:22}}><h2 className="serif" style={{fontWeight:400}}>Pengelolaan platform</h2><p style={{fontSize:13,color:"#81796e"}}>Fondasi admin sudah tersedia. Modul pengelolaan tema, paket, transaksi, dan pengguna akan ditambahkan pada tahap berikutnya.</p></div></div></main>;
}
