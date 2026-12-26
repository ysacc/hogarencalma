import test from "node:test";
import assert from "node:assert/strict";
import {addDays,weekStart,bookingInterval,bookingOnDay,bookingTimeLabel,blockedForBooking,blockOnDay,overlaps} from "../src/lib/calendar.ts";
const booking={id:"booking",service_date:"2026-12-31",start_time:"23:00:00",duration_hours:3,status:"confirmada"};
const block={id:"block",provider_id:"person",starts_at:"2027-01-01T01:00:00",ends_at:"2027-01-01T03:00:00",reason:"Test"};
test("calendar week starts Monday and crosses month/year",()=>{assert.equal(weekStart("2027-01-01"),"2026-12-28");assert.equal(addDays("2026-12-31",1),"2027-01-01");assert.equal(weekStart("2027-01-03"),"2026-12-28")});
test("cross-midnight services appear on both days",()=>{assert.equal(bookingInterval(booking)[1]-bookingInterval(booking)[0],10800000);assert.equal(bookingOnDay(booking,"2027-01-01"),true);assert.equal(bookingOnDay(booking,"2027-01-02"),false);assert.match(bookingTimeLabel(booking,"2027-01-01"),/00:00 – 02:00/);assert.equal(bookingOnDay({...booking,status:"consulta"},"2027-01-01"),false)});
test("availability overlaps only the corresponding collaborator and half-open intervals",()=>{assert.equal(blockedForBooking(booking,"person",[block]),true);assert.equal(blockedForBooking(booking,"other",[block]),false);assert.equal(blockOnDay(block,"2027-01-01"),true);assert.equal(blockOnDay(block,"2026-12-31"),false);assert.equal(overlaps(0,10,10,20),false)});
