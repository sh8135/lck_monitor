import League,{Nav} from "../League";
import {notFound} from "next/navigation";
export default async function Section({params}:{params:Promise<{section:string}>}){
 const {section}=await params;
 if(["matches","league"].includes(section))return <League page={section}/>;
 if(!["teams","players","draft","analytics","archive","admin","analysis"].includes(section))notFound();
 return <><Nav page={section}/><h1 className="p-16 text-center text-3xl">(공사중)</h1></>
}