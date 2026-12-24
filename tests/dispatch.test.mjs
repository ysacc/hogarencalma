import {test} from "node:test";
import assert from "node:assert/strict";
import {suggestStaff,districtSummary} from "../src/lib/dispatch.ts";
const p=(id,zones,active=true)=>({id,name:id,zones,active});
const b=(id,provider_id,start_time,duration_hours,district="Ate",status="confirmada")=>({id,provider_id,start_time,duration_hours,district,status,service_date:"2026-12-24"});
test("excluye solapamientos, inactivos y prioriza coincidencia de distrito",()=>{const target=b("t",null,"10:00",3);assert.deepEqual(suggestStaff(target,[b("1","a","09:00",2),b("2","c","07:00",2)],[p("a","Ate"),p("b","Ate"),p("c","Ate"),p("d","Lima"),p("e","Ate",false)]).map(x=>x.provider.id),["b","c","d"])});
test("agrupa distritos y excluye canceladas",()=>{const groups=districtSummary([b("1","a","09:00",3),b("2","b","12:00",2,"ate"),b("3",null,"12:00",2,"Ate","cancelada")],"2026-12-24");assert.equal(groups.length,1);assert.equal(groups[0].hours,5)});
