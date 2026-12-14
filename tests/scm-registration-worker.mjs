import assert from 'node:assert/strict';
import test from 'node:test';
import {createScmRegistrationWorker} from '../worker/scm-registration.js';

const origin = 'http://127.0.0.1:5177';
const endpoint = origin + '/integration/registration-form/v1';
const send = (fields, source = origin) => new Request(endpoint, {
  method:'POST', headers:{Origin:source,'Content-Type':'application/json','CF-Connecting-IP':'192.0.2.9'},
  body:JSON.stringify(fields),
});
const submission = {action:'submit',slug:'synthetic-cup',website:''};
test('registration rejects foreign origins, abuse and honeypot before forwarding', async () => {
  const worker = createScmRegistrationWorker({
    origin, upstream:'http://127.0.0.1:5175', secret:'mock',
    limiter:{limit:()=>({success:false})}, transport:()=>assert.fail('unexpected request'),
  });
  assert.equal((await worker(send(submission,'https://untrusted.invalid'))).status,403);
  assert.equal((await worker(send(submission))).status,429);
  const allowed = createScmRegistrationWorker({
    origin, upstream:'http://127.0.0.1:5175', secret:'mock',
    limiter:{limit:()=>({success:true})}, transport:()=>assert.fail('unexpected request'),
  });
  assert.equal((await allowed(send({...submission,website:'spam'}))).status,422);
});
test('registration Worker uses server credentials, strips internal IDs, and fails closed', async () => {
  const worker = createScmRegistrationWorker({
    origin, upstream:'http://127.0.0.1:5175', secret:'mock',
    limiter:{limit:()=>({success:true})}, transport:async (upstream,request)=>{
      assert.equal(request.headers.Authorization, 'Bearer mock');
      assert.equal(upstream,'http://127.0.0.1:5175');
      const input = JSON.parse(request.body);
      assert.equal('website' in input,false);
      if(input.action === 'submit') throw Error('upstream unavailable');
      return Response.json({title:'Synthetic',mode:'interest',tenantId:'private',classes:[{key:'class-a',label:'A',id:'private'}]});
    },
  });
  const read = await worker(send({action:'read',slug:'synthetic-cup'}));
  assert.deepEqual(await read.json(),{title:'Synthetic',mode:'interest',classes:[{key:'class-a',label:'A'}]});
  const failed = await worker(send(submission));
  assert.equal(failed.status,503);
});
