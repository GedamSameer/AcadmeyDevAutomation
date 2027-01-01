const L=require('./lib3');(async()=>{await L.init(['ADM','TRN2','ONB']);
 let r=await L.api('ADM','POST','/api/trainees/tr-3b99480a/activate-crm',{},'S1.12-uncertified-ADM');console.log('uncertified ADM',r.status,r.text.slice(0,150));
 r=await L.api('TRN2','POST','/api/trainees/tr-30a9c26a/activate-crm',{},'S1.12-TRN2-API');console.log('TRN2 on uncertified',r.status,r.text.slice(0,150));
 await L.H.makeCertified('tr-fa8df94b','S1.12-grad');
 r=await L.api('TRN2','POST','/api/trainees/tr-fa8df94b/activate-crm',{},'S1.12-TRN2-certified');console.log('TRN2 on certified',r.status,r.text.slice(0,150));
 r=await L.api('ONB','POST','/api/trainees/tr-fa8df94b/activate-crm',{},'S1.12-ONB-certified');console.log('ONB on certified',r.status,r.text.slice(0,150));
})();
