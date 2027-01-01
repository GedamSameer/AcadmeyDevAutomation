const L=require('./lib3');const {H}=L;(async()=>{await L.init(['ADM']);
 const t=(await L.api('ADM','GET','/api/trainees/tr-7854e856',undefined,'S4.9-detail')).j.trainee;
 console.log('cert',JSON.stringify(t.certification),'certifiedAt',t.certifiedAt,'done',(t.completedSessionIds||[]).length,'tag',t.trainingTag,'track',t.trackId);
 console.log('archive keys',Object.keys(t).filter(k=>/archiv|previous|history/i.test(k)),JSON.stringify(t.previousBatches).slice(0,400));
 console.log('archived progress',JSON.stringify(t.archivedProgress||t.progressArchive||t.archive||null).slice(0,500));
 const u=(await L.api('ADM','GET','/api/crm-users?search=qap358942trba',undefined,'S4.11-crm')).j.users[0];console.log('CRM role',u.role_name,'active',u.is_active);
 const live=(await L.api('ADM','GET','/api/crm-users?search=bulk-mum-112',undefined,'S4.11-crm-live')).j.users[0];console.log('LIVE 112 role',live.role_name,'active',live.is_active);
 const gr=(await L.api('ADM','GET','/api/crm-users?search=qap375268trba',undefined,'S4.11-crm-grad')).j.users[0];console.log('GRAD Rohan role',gr.role_name,'active',gr.is_active);
})();
