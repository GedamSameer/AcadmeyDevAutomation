const {rec,res}=require("./h");
const fix=(k,fn)=>{const o=res[k];rec(k,o.verdict,o.expected,fn(o.actual),o.bug?{bug:o.bug}:{});};
fix("R4.8",a=>a.replace(/; re-assigning an active person.*$/,"")+". The reason on the row changed to the new one on restore; a reason change on an active person still needs remove + assign again (re-assigning an active person returns Already assigned and keeps the old reason).");
fix("R5.3",a=>a.replace(/a link opens in a new tab \(target=_blank\); the trainer's Opened count goes to 1 of 4/,"the material link on the card opens in a new tab (target=_blank); the \"opened\" call, tested by API, makes the trainer's Opened count go to 1 of 4"));
fix("R4.7",a=>a.replace(/Not found 1 \(a deactivated address that was in the batch roster\)/,"Not found 1 (test.ssot.deactivated@traya.health)"));
