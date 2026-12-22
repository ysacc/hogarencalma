import {test} from "node:test";
import assert from "node:assert/strict";
import {stats,dbMessage} from "../src/lib/admin.ts";
test("métricas de cobros y margen excluyen cancelaciones",()=>{
 const b=(status,price,provider_cost,paid)=>({status,price,provider_cost,paid});
 assert.deepEqual(stats([b("consulta",null,null,0),b("cotizada",90,70,0),b("confirmada",90,70,20),b("completada",120,80,120),b("cancelada",100,80,50)]),{pending:2,scheduled:1,collected:140,outstanding:70,margin:40});
});
test("conflictos de horario y acceso tienen respuesta clara",()=>{
 assert.match(dbMessage("23P01"),/coincide/);
 assert.match(dbMessage("42501"),/permiso/);
});
