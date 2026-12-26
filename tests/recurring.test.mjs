import test from "node:test";
import assert from "node:assert/strict";
import {recurringDates} from "../src/lib/recurring.ts";
test("weekly generation skips past occurrences and includes horizon",()=>{
 assert.deepEqual(recurringDates("2026-12-01","weekly","2026-12-26","2027-01-12"),["2026-12-29","2027-01-05","2027-01-12"]);
});
test("fortnightly dates are separated by exactly fourteen days",()=>{
 assert.deepEqual(recurringDates("2026-12-26","fortnightly","2026-12-26","2027-01-23"),["2026-12-26","2027-01-09","2027-01-23"]);
});
test("monthly anchors clip to the last day and recover the original day",()=>{
 assert.deepEqual(recurringDates("2027-01-31","monthly","2027-01-01","2027-04-01"),["2027-01-31","2027-02-28","2027-03-31"]);
});
test("preview rejects horizons over 90 days",()=>{
 assert.deepEqual(recurringDates("2026-12-26","weekly","2026-12-26","2027-06-01"),[]);
});
