// Report locations only. Do not echo source text or credentials into CI logs.
import {spawn,execFileSync} from 'node:child_process';
import {createInterface} from 'node:readline';
import {once} from 'node:events';
const sensitive=/(?:^|\/)(?:\.env(?:\..*)?|id_rsa|[^/]+\.(?:p12|key|pem|pfx|bak))$/i;
const secrets=[
 /-----BEGIN (?:RSA |EC |OPENSSH |DSA |ENCRYPTED )?PRIVATE KEY-----/,
 /\b(?:gh[pousr]_|github_pat_|sb_secret_|sk_live_|sk-proj-|sk-ant-|xox[baprs]-|AIza|re_|xai-|vcp_)[\w-]{18,}/,
 /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/,
 /\beyJ[\w-]{10,}\.eyJ[\w-]{10,}\.[\w-]{14,}/,
 /(?:postgres(?:ql)?|redis|mongodb(?:\+srv)?|mysql):\/\/[^:/\s]+:[^@\s]+@/i,
 /\b(?:password|secret|service_role_key|client_secret|private_key|access_token|api_key)['"]?\s*[:=]\s*['"][a-zA-Z0-9_./+=-]{14,}['"]/i
];
const flags=new Set();
for(const file of execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0'))if(sensitive.test(file))flags.add('sensitive path');
const proc=spawn('git',['log','--all','--format=commit %H','--no-ext-diff','--no-textconv','--no-renames','-p','--unified=0'],{stdio:['ignore','pipe','inherit']});
const closed=once(proc,'close');
let commit='unknown';
for await(const line of createInterface({input:proc.stdout})){
 if(/^commit [a-f0-9]{40}$/.test(line))commit=line.slice(7,19);
 else if(line.startsWith('+')&&secrets.some(re=>re.test(line)))flags.add(commit);
}
if((await closed)[0]!==0)throw Error('Git history scan failed');
if(flags.size)throw Error('Inspect potential secrets in '+[...flags].join(', '));
console.log('No matching secret patterns in accessible Git patches.');
