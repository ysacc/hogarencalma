import {test} from "node:test";
import assert from "node:assert/strict";
import {estimateHours} from "../src/lib/estimate.ts";
test("estimates with sensible limits",()=>{assert.deepEqual(estimateHours(15,0,1),{hours:3,requiresReview:false});assert.deepEqual(estimateHours(300,8,6),{hours:8,requiresReview:true});assert.equal(estimateHours(NaN,2,1),null);assert.equal(estimateHours(70,2,0),null);});
