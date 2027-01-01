# GRAD report - 3 certified trainees (batch 9320)

Batch: `batch-a02a398c` ("Traya Bangalore Online / Probeg 9320"), track `cms-mxfniss1-t5n6m`. All calls are in log.json (tags g-*). Scripts: g1.js..g6.js (g3 needs env QAID).

## Sequence that worked (host https://traya-academy.dev.hav-g.in, header x-tenant-id: traya)
1. ONB `POST /api/bulk-data/validate` then `POST /api/bulk-data/onboard` (via `node mk.js 9320 induction 3`) -> 3 trainees, batch created.
2. TRN1 `POST /api/batches/batch-a02a398c/start` {} -> 200; only day 1 (`...-s1`) unlocked, trainees are ACTIVE.
3. ADM `PUT /api/trainees/:id` with the FULL trainee object (from GET) and `completedSessionIds` = s1..s11 (s12 too) -> {"ok":true}. (PATCH is 405; this is the same PUT the learner app uses to save progress.)
4. TRN1 `PATCH /api/batches/:id` {unlockedSessions:{...existing, "<track>-s1".."-s12": {by,at}}} -> 200 (unlocks all days incl. s12 Certification).
5. TRN1 `PATCH /api/batches/:id` {traineeIds, qaAssignment:<buddy_up>, qaAssignments:{buddy_up, certificate}} where each assignment = {batchId,buddyUpDate,requiredQaCount:1,assignedQaIds:[QA CRM id],moduleType,targetDate,callsPerQa,assignedQas:[{id,name,email}],slots:[{id,batchId,qaId,qaName,qaEmail,traineeId,traineeName,traineeEmail,slotIndex,startTime,endTime,durationMinutes,cooldownMinutes,scheduledDate,meetingId,status:'scheduled',moduleType}],slotDurationMinutes,breakDurationMinutes,firstSlotStartTime,assignedAt}. QA id MUST be the CRM user id (refresherqa2 = 9ebd0345-0c8c-4a7e-b8d5-74825d6f849e, from GET /api/crm-users?search=refresherqa2). Using the /api/users id (u-93a4...) gives 422 "Not a QA evaluator." meetingId: `qa-meet-<traineeId>` (buddy up) and `qa-meet-<traineeId>-cert` (certificate).
6. TRN1 `POST /api/buddy-up/sync-slots` {tenantId:'traya',batchId,slots} once for buddy_up and once for certificate -> {"ok":true,"synced":3}. (Without step 5 first: 400 "A slot does not match the batch's saved QA assignment.")
7. QA2 (assigned QA) `POST /api/cms/forms/form_month1_v2_cert/submissions` then same for `form_month2_v2_cert`: body {formId,meetingId:'qa-meet-<tid>-cert',traineeId,traineeName,batchId,slotIndex,answers(all Pass; q_cert_8 etc text; _slotIndex),score:98,totalPossible:98,passed:true} -> 200. Certification needs requiredPassCount=2 of 3 forms (month1/2/3): after the first pass certification.status="in_progress", after the second "passed" with decidedAt.

## Certified trainees (certification.status = "passed")
| name | trainee id | batch | decidedAt |
|---|---|---|---|
| QA P2 B9320 Zoya731 | tr-0836300f | batch-a02a398c | 2026-12-16T08:00:07.936Z |
| QA P2 B9320 Yash730 | tr-d75e3125 | batch-a02a398c | 2026-12-16T08:01:27.333Z |
| QA P2 B9320 Tara729 | tr-cbeb63e1 | batch-a02a398c | 2026-12-16T08:02:06.576Z |

Verified with GET /api/trainees/<id>: `certification:{status:"passed",decidedAt,formResults[2 x passed],requiredPassCount:2}`, `qaReviews` has 2 "Certification Review ...: PASSED" entries, 12 sessions completed. Emails: qap275731trba / qap275730trba / qap275729trba @partner.traya.health.

## Blocker / caveat: certifiedAt and academyStatus never set
`certifiedAt` stays undefined and `academyStatus` stays "ACTIVE" (also status ACTIVE; batch /members certifiedAt null). Completing s12 before the cert (trainee 2, 3) made no difference. No trainee among all 151 on dev has certifiedAt set, and the app JS never writes it; the app itself treats `certification.status==="passed"` as certified. The certification date field is therefore `certification.decidedAt` (per-form `certification.formResults[].at`). If a later step (trainer decision, system access, spoken test, day-12 end) sets certifiedAt, it was not found. Not done: Buddy Up review (form_month1_v2_cert is rejected on the buddy-up meeting: 409 "A certification form result is taken only on the trainee's certification or recertification meeting."; buddy-up form id not found), no failing trainee.

## Bugs / oddities
- Cert result accepted (200) without any call: the `-cert` meeting does not exist in GET /api/meetings (only the buddy-up meeting is created by sync-slots), and no call/POST /api/meetings was made; the QA recorded the pass with no live call.
- ADM can PUT any trainee's progress (completedSessionIds) with no content viewed/tests attempted (attempts {} and viewedResourceIds [] ) and certification still passes; no test or content gating.
- Cert passes while Buddy Up never reviewed (no qaReviews for buddy up) and with Day 12 not completed (trainee 1).
- PUT /api/trainees takes the full client object (mass assignment risk; server accepted whole body).
- sync-slots for certificate returns synced:3 but no cert meetings listed.
- Day unlock is a plain batch PATCH by TRN1; 'Not a QA evaluator' error depends on CRM id, not the login id (confusing id spaces).
