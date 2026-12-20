import League from "../League";
import {ComingSoon} from "../components";
import {notFound} from "next/navigation";
const sections=["matches","league","teams","players","analysis","draft","analytics","archive","admin"];
export function generateStaticParams(){return sections.map(section=>({section}))}
export const dynamicParams=false;
export default async function Section({params}:{params:Promise<{section:string}>}){
 const {section}=await params;
 if(!sections.includes(section))notFound();
 if(["matches","league"].includes(section))return <League page={"/"+section}/>;
 return <ComingSoon page={"/"+section}/>;
}
