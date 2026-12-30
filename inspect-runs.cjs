const fs = require('fs');
const d = fs.readFileSync('C:/Users/DELL/AppData/Local/Temp/runs.json','utf8');
const j = JSON.parse(d);
console.log('TOTAL=', j.total_count, 'VERIFYING=', j.verification_hash);
if (j.rows && Array.isArray(j.rows)) {
  const rows = j.rows.sort((a,b) => new Date(b.created_at) - new Date(a.created_at)).slice(0,5);
  rows.forEach(r => console.log('RUN_ID='+r.id, 'STATUS='+r.status, 'CONCLUSION='+r.conclusion, 'HEAD_SHA='+r.head_sha, 'EVENT='+r.event, 'CREATED='+r.created_at));
} else {
  console.log('ROWS_IS_UNDEFINED_OR_NOT_ARRAY');
  console.log('BODY_SAMPLE=', d.slice(0, 300));
}
