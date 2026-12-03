import {NextResponse} from "next/server";
import {getSupabase} from "@/lib/supabase";
export const runtime="nodejs";
// Public "Track Your Status" (3 Dec 2026): mobile number + form slug -> status of the latest lead only.
// Returns a status message, never names or other data.
const MSG:Record<string,string>={
 pending:"⏳ Your details are received. Your reward is pending — complete account opening and verification. It is credited within 24–48 hours after confirmation.",
 converted:"✅ Confirmed! Your account is verified and your reward is being processed.",
 rejected:"❌ This sign-up was not approved (existing account or incomplete verification).",
};
export async function GET(request:Request){try{
 const u=new URL(request.url);const slug=String(u.searchParams.get("slug")||"");const phone=String(u.searchParams.get("phone")||"").replace(/\D/g,"").slice(-10);
 if(!slug||!/^[6-9][0-9]{9}$/.test(phone))return NextResponse.json({error:"Enter a valid 10-digit mobile number."},{status:400});
 const sb=getSupabase();
 const {data:form}=await sb.from("forms").select("id").eq("slug",slug).single();
 if(!form)return NextResponse.json({error:"Offer not found."},{status:404});
 const {data:lead,error}=await sb.from("leads").select("status").eq("form_id",form.id).eq("phone",phone).order("created_at",{ascending:false}).limit(1).maybeSingle();
 if(error)throw error;
 if(!lead)return NextResponse.json({error:"No sign-up found for this number on this offer."},{status:404});
 return NextResponse.json({message:MSG[String(lead.status)]||MSG.pending},{headers:{"Cache-Control":"no-store"}});
}catch(e){return NextResponse.json({error:"Unable to check right now."},{status:500})}}
