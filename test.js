"use strict";
const assert=require("node:assert/strict");
const {inspect}=require("./caption-check.js");
const cue=(n,time,text)=>n+"\n"+time+"\n"+text;
const good=cue(1,"00:00:00,000 --> 00:00:02,000","مرحبا");
assert.deepEqual(inspect("\uFEFF"+good.replace(/\n/g,"\r\n")), {cues:1,issues:[]});
assert.equal(inspect("").issues[0].level,"error");
assert.equal(inspect(cue(1,"00:00:03,000 --> 00:00:02,000","Hi")).issues[0].level,"error");
assert.match(inspect(cue(2,"bad","Hi")).issues[0].message,/cue number/);
assert.match(inspect(good+"\n\n"+cue(2,"00:00:01,000 --> 00:00:03,000","Hello")).issues[0].message,/Overlaps/);
assert.match(inspect(good,{maxColumns:3}).issues[0].message,/characters on/);
assert.match(inspect(good,{maxCps:1}).issues[0].message,/characters\/sec/);
assert.deepEqual(inspect(cue(1,"00:00:00,000 --> 00:00:02,000","<i>🌙</i>"),{maxColumns:1}).issues,[]);
assert.equal(inspect(cue(1,"00:00:00,000 --> 00:00:02,000","")).issues[0].level,"error");
console.log("9 checks passed");

