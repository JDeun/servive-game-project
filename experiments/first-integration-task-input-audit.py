#!/usr/bin/env python3
"""Isolated research arithmetic/lifecycle checker, NOT product Run/Job execution.

Usage: python experiments/first-integration-task-input-audit.py --input INPUT.json
       [--pointer /taskInputs] [--source-root FIXED_SOURCE_SNAPSHOT] --output REPORT.json
Only the output report is written. Inputs and repository sources are read-only.
"""
import argparse,hashlib,json,sys
from copy import deepcopy
from pathlib import Path

class IntegrityError(Exception):pass

def pointer(data,p):
    if p and not p.startswith('/'):raise ValueError('JSON pointer must be empty or begin with /')
    for part in p[1:].split('/')if p else []:
        part=part.replace('~1','/').replace('~0','~')
        data=data[int(part)]if isinstance(data,list)else data[part]
    return data

def fingerprint(x):return hashlib.sha256(json.dumps(x,sort_keys=True,separators=(',',':'),ensure_ascii=False).encode()).hexdigest()

class Model:
    """Tiny deterministic model over authored aliases; no game APIs or I/O."""
    def __init__(self,doc,setup):
        self.doc=doc;self.tasks={'wash':doc['taskProposals'][0],'dry':doc['taskProposals'][1]}
        f=doc['fixtureBindings'];soap=doc['soapMaterialRepresentation']
        towel=deepcopy(next(x for x in f['assets'] if x['alias']=='P.towel.base'))
        towel.update(setup.get('towelOverrides',{}))
        water=next(x for x in f['lots']if x['alias']=='P.water.base.contents')['balance']
        amount=next(x for x in f['lots']if x['alias']=='P.soap.base.material')['balance']
        def acc(opening,unit):return {'opening':opening,'unit':unit,'available':opening,'reserved':0,'transferred':0,'consumed':0,'lost':0,'authorizedInflow':0}
        self.s={'minute':f['initialMinute'],'terminal':False,'water':acc(water,'ml'),'soap':acc(amount,'g'),
                'spent':[],'jobs':{},'requests':{},'effectKeys':[],'hands':f['initialHandState'],'handEpoch':0,'washEvidence':None,
                'towel':{'wetness':towel['wetness'],'eligibility':towel['eligibility'],'condition':towel['condition'],'revision':towel['revision'],'allocation':towel['personalAllocation']},
                'soapAsset':{'placement':'actor-slot.player','tombstone':None},'guards':deepcopy(f['localActorAndWorkGuards']),
                'externalDryEnabled':setup.get('externalDryFact',False),'externalDryApplied':False,
                'stats':{'duplicateCommands':0,'requestConflicts':0,'systemErrors':0,'washWorkCommits':0,'dryWorkCommits':0,'towelReassessments':0,'otherDebitRejected':0,'roundtrips':0,'publicAdmissionAccepted':False}}
        self.trace=[];self.invariantChecks=0;self.transactionsRolledBack=0
        for kind,key in [('water','priorWaterConsumed'),('soap','priorSoapConsumed')]:
            n=setup.get(key,0)
            if n:
                assert 0<=n<=self.s[kind]['available']
                self.s[kind]['available']-=n;self.s[kind]['consumed']+=n
                self.s['spent'].append({'effectKey':'prehistory:'+kind,'source':kind,'amount':n,'kind':'prehistory'})
        self.retire_soap('prehistory');self.invariant();self.record('initial')

    def retire_soap(self,effect_key):
        if self.s['soap']['available']==0 and self.s['soapAsset']['tombstone']is None:
            self.s['soapAsset']['tombstone']={'reason':'consumed','effectKey':effect_key,'minute':self.s['minute'],'lastPlacement':self.s['soapAsset']['placement']}
            self.s['soapAsset']['placement']=None

    def aggregate(self):
        s=self.s;water=s['water']['available'];soap=s['soap']['available']
        spent_water=sum(x['amount']for x in s['spent']if x['source']=='water')
        spent_soap=sum(x['amount']for x in s['spent']if x['source']=='soap')
        base_mass=next(x['bodyMassG']for x in self.doc['fixtureBindings']['assets']if x['alias']=='P.water.base')
        towel_mass=next(x['bodyMassG']for x in self.doc['fixtureBindings']['assets']if x['alias']=='P.towel.base')
        soap_active=s['soapAsset']['tombstone']is None and soap>0
        result={'minute':s['minute'],'water':water,'soap':soap,'reservedWater':s['water']['reserved'],'reservedSoap':s['soap']['reserved'],
                'spentWater':spent_water,'spentSoap':spent_soap,
                'taskSpentWater':sum(x['amount']for x in s['spent']if x['source']=='water'and x['kind']=='task'),
                'taskSpentSoap':sum(x['amount']for x in s['spent']if x['source']=='soap'and x['kind']=='task'),
                'hands':s['hands'],'handEpoch':s['handEpoch'],'towelWetness':s['towel']['wetness'],'towelEligibility':s['towel']['eligibility'],
                'soapActive':soap_active,'soapGridCells':1 if soap_active else 0,
                'soapTombstoneReason':(s['soapAsset']['tombstone']or{}).get('reason'),
                'modeledMassG':base_mass+water+soap+towel_mass,'spentMassG':spent_water+spent_soap,
                'jobs':len(s['jobs']),**s['stats']}
        result.update({'status:'+k:v['status']for k,v in s['jobs'].items()})
        return result

    def invariant(self):
        s=self.s
        for kind in ['water','soap']:
            a=s[kind]
            assert all(isinstance(a[k],int)and a[k]>=0 for k in ['opening','available','reserved','transferred','consumed','lost','authorizedInflow'])
            assert a['reserved']<=a['available'],('reservation is subset',kind,a)
            assert a['opening']+a['authorizedInflow']==a['available']+a['transferred']+a['consumed']+a['lost'],('source conservation',kind,a)
            assert a['consumed']==sum(x['amount']for x in s['spent']if x['source']==kind),('spent provenance',kind)
            assert a['reserved']==sum(j['reservations'][kind]for j in s['jobs'].values()),('reservation ownership',kind)
        ag=self.aggregate()
        assert ag['modeledMassG']+ag['spentMassG']==self.doc['fixtureBindings']['initialModeledMassG'],('mass conservation',ag)
        assert len(s['effectKeys'])==len(set(s['effectKeys'])),('duplicate effect',s['effectKeys'])
        assert (s['soap']['available']==0)==(s['soapAsset']['tombstone']is not None)
        if s['soapAsset']['tombstone']is not None:assert s['soapAsset']['placement']is None and ag['soapGridCells']==0
        for j in s['jobs'].values():
            if j['status']in ['completed','failed','cancelled','terminal_incomplete','paused']:assert j['reservations']=={'water':0,'soap':0}
        self.invariantChecks+=1

    def record(self,label):self.trace.append({'label':label,**self.aggregate()})

    def command_receipt(self,request_id,payload,create):
        key='|'.join([self.doc['fixtureBindings']['fixtureRunAlias'],self.doc['fixtureBindings']['sessionActorAlias'],request_id])
        fp=fingerprint(payload);old=self.s['requests'].get(key)
        if old:
            if old['fingerprint']!=fp:
                self.s['stats']['requestConflicts']+=1;return {'status':'request_conflict'}
            self.s['stats']['duplicateCommands']+=1;return deepcopy(old['receipt'])
        result=create()
        self.s['requests'][key]={'fingerprint':fp,'payload':deepcopy(payload),'receipt':deepcopy(result),'requestId':request_id}
        return result

    def update_job_receipt(self,j):
        key='|'.join([self.doc['fixtureBindings']['fixtureRunAlias'],self.doc['fixtureBindings']['sessionActorAlias'],j['id']])
        if key in self.s['requests']:
            self.s['requests'][key]['receipt']={'jobAlias':j['id'],'status':j['status'],'elapsedAttemptMinutes':j['elapsed'],'committedStageKeys':list(j['commits']),'reason':j.get('reason')}

    def submit(self,c):
        rid=c['requestId'];task=c['task']
        def create():
            if task not in self.tasks:return {'status':'public_rejected'}
            if self.s['terminal']:return {'status':'terminal_rejected'}
            if any(j['status']in ['running','paused']for j in self.s['jobs'].values()):return {'status':'foreground_conflict'}
            self.s['jobs'][rid]={'id':rid,'task':task,'index':0,'status':'running','elapsed':0,'reservations':{'water':0,'soap':0},'commits':[],'resumePending':False,'expectedHandEpoch':None}
            self.s['stats']['publicAdmissionAccepted']=True
            return {'jobAlias':rid,'status':'running','elapsedAttemptMinutes':0,'committedStageKeys':[]}
        return self.command_receipt(rid,{'kind':'submit','task':task,'scope':'own_hands'},create)

    def release(self,j):
        for k in ['water','soap']:
            self.s[k]['reserved']-=j['reservations'][k];j['reservations'][k]=0

    def control(self,c):
        kind=c['kind'];jid=c['job']
        def create():
            j=self.s['jobs'][jid]
            if kind=='pause'and j['status']=='running':self.release(j);j['status']='paused'
            elif kind=='resume'and j['status']=='paused':j['status']='running';j['resumePending']=True
            elif kind=='cancel'and j['status']in ['running','paused']:self.release(j);j['status']='cancelled'
            else:return {'status':'control_not_applicable','jobAlias':jid}
            self.update_job_receipt(j);return {'status':'control_accepted','kind':kind,'jobAlias':jid}
        return self.command_receipt(c['requestId'],{'kind':kind,'job':jid},create)

    def remaining_demand(self,j):
        stages=self.tasks[j['task']]['stages'][j['index']:]
        return {'water':sum(x.get('consumeWaterMl',0)for x in stages),'soap':sum(x.get('consumeSoapG',0)for x in stages)}

    def world_guard(self):
        return all(self.s['guards'][k]for k in ['alive','canAct','accessAuthorized','scopedDisposalAuthorized'])

    def water_soap_guard(self,j,demand):
        if self.s['water']['unit']!='ml'or self.s['soap']['unit']!='g':raise IntegrityError('incompatible_unit_contract')
        if not self.s['guards']['waterPurposeEligible']or not self.s['guards']['soapPurposeEligible']:return False
        if demand['soap']>0 and self.s['soapAsset']['tombstone']is not None:return False
        return True

    def hand_evidence_valid(self):
        e=self.s['washEvidence']
        return bool(e and e['actor']==self.doc['fixtureBindings']['sessionActorAlias']and e['epoch']==self.s['handEpoch']and self.s['hands']=='wet_after_selected_hygiene_A'and e['effectKey']in self.s['effectKeys'])

    def dry_prepare_guard(self,j):
        if j['index']>=2:return self.s['hands']=='dry_for_selected_handdry_scope_A'and j['expectedHandEpoch']==self.s['handEpoch']
        t=self.s['towel']
        if not self.hand_evidence_valid()or t['wetness']!='dry'or t['condition']!='serviceable_for_selected_handdry_A'or t['allocation']!=self.doc['fixtureBindings']['sessionActorAlias']:return False
        if t['eligibility']=='requires_reassessment_for_self_handdry_A':
            t['eligibility']='eligible_for_self_handdry_A';t['revision']+=1;self.s['stats']['towelReassessments']+=1
        return t['eligibility']=='eligible_for_self_handdry_A'

    def fail(self,j,reason):self.release(j);j['status']='failed';j['reason']=reason

    def external_due(self):
        f=self.doc['fixtureBindings']['counterexampleExternalDryFact'];t=self.s['towel']
        if self.s['externalDryEnabled']and not self.s['externalDryApplied']and self.s['minute']==f['minute']:
            if t['revision']==f['expectedRevision']and t['wetness']==f['sourceState']:
                t['wetness']=f['targetState'];t['revision']+=1
            self.s['externalDryApplied']=True

    def step(self,jid,inject=False):
        j=self.s['jobs'][jid]
        if self.s['terminal']or j['status']!='running':return
        before=deepcopy(self.s)
        try:
            stage={'id':'resume_prepare','minutes':self.doc['commonLifecycleContract']['resumePreparationMinutes']}if j['resumePending']else self.tasks[j['task']]['stages'][j['index']]
            self.s['minute']+=stage['minutes'];j['elapsed']+=stage['minutes'];self.external_due()
            if not self.world_guard():self.fail(j,'actual_actor_access_or_ability_changed')
            elif stage['id']in ['prepare','resume_prepare']:
                if j['task']=='wash':
                    demand=self.remaining_demand(j)
                    if not self.water_soap_guard(j,demand)or any(self.s[k]['available']-self.s[k]['reserved']<v for k,v in demand.items()):self.fail(j,'actual_selected_input_unavailable')
                    else:
                        for k,v in demand.items():self.s[k]['reserved']+=v;j['reservations'][k]+=v
                elif not self.dry_prepare_guard(j):self.fail(j,'actual_predecessor_or_towel_condition_unavailable')
                elif j['index']<2:j['expectedTowelRevision']=self.s['towel']['revision']
            elif j['task']=='wash'and stage['id'].startswith('work_'):
                demand={'water':stage['consumeWaterMl'],'soap':stage['consumeSoapG']}
                if not self.water_soap_guard(j,demand)or any(j['reservations'][k]<v or self.s[k]['available']<v for k,v in demand.items()):self.fail(j,'actual_work_input_unavailable')
                else:
                    effect_key=jid+'|'+self.tasks['wash']['id']+'|'+stage['id']
                    if effect_key in self.s['effectKeys']:raise IntegrityError('duplicate_stage_commit')
                    for k,v in demand.items():
                        self.s[k]['available']-=v;self.s[k]['reserved']-=v;j['reservations'][k]-=v;self.s[k]['consumed']+=v
                        self.s['spent'].append({'effectKey':effect_key,'source':k,'amount':v,'kind':'task'})
                    self.s['effectKeys'].append(effect_key);j['commits'].append(effect_key);self.s['stats']['washWorkCommits']+=1
                    self.s['handEpoch']+=1;j['expectedHandEpoch']=self.s['handEpoch']
                    self.s['hands']='hand_hygiene_partial_A'if stage['id']=='work_1'else'wet_after_selected_hygiene_A'
                    if stage['id']=='work_2':self.s['washEvidence']={'actor':self.doc['fixtureBindings']['sessionActorAlias'],'effectKey':effect_key,'epoch':self.s['handEpoch'],'sourceJob':jid}
                    self.retire_soap(effect_key)
            elif j['task']=='dry'and stage['id']=='work':
                t=self.s['towel']
                if not self.hand_evidence_valid()or t['wetness']!='dry'or t['eligibility']!='eligible_for_self_handdry_A'or t['condition']!='serviceable_for_selected_handdry_A'or t['revision']!=j.get('expectedTowelRevision')or t['allocation']!=self.doc['fixtureBindings']['sessionActorAlias']:
                    self.fail(j,'actual_hand_or_towel_condition_changed')
                else:
                    effect_key=jid+'|'+self.tasks['dry']['id']+'|work'
                    if effect_key in self.s['effectKeys']:raise IntegrityError('duplicate_stage_commit')
                    self.s['effectKeys'].append(effect_key);j['commits'].append(effect_key);self.s['stats']['dryWorkCommits']+=1
                    self.s['hands']='dry_for_selected_handdry_scope_A';self.s['handEpoch']+=1;j['expectedHandEpoch']=self.s['handEpoch']
                    t['wetness']='wet';t['eligibility']='requires_reassessment_for_self_handdry_A';t['revision']+=1
            elif stage['id']=='verify':
                target='wet_after_selected_hygiene_A'if j['task']=='wash'else'dry_for_selected_handdry_scope_A'
                required_commits=2 if j['task']=='wash' else 1
                if self.s['hands']!=target or j['expectedHandEpoch']!=self.s['handEpoch']or len(j['commits'])!=required_commits:self.fail(j,'current_selected_goal_no_longer_satisfied')
                else:self.release(j);j['status']='completed'
            else:raise IntegrityError('unhandled_authored_stage')
            if inject:raise IntegrityError('injected_unpublished_transaction_failure')
            if j['status']=='running':
                if j['resumePending']:j['resumePending']=False
                else:j['index']+=1
            self.update_job_receipt(j);self.invariant();self.record(jid+':'+stage['id'])
        except IntegrityError as e:
            self.s=before;self.s['stats']['systemErrors']+=1;self.transactionsRolledBack+=1
            self.invariant();self.record(jid+':system_error:'+str(e))

    def run(self,jid):
        for _ in range(12):
            if self.s['jobs'][jid]['status']!='running':return
            self.step(jid)
        raise AssertionError('research runner did not terminate within authored finite plan')

    def execute(self,c):
        op=c['op']
        if op=='submit':self.submit(c)
        elif op=='control':self.control(c)
        elif op=='step':self.step(c['job'],c.get('injectIntegrityFailure',False))
        elif op=='steps':
            for _ in range(c['count']):self.step(c['job'])
        elif op=='run':self.run(c['job'])
        elif op=='externalHandsChanged':self.s['hands']='outside_selected_handdry_scope_A';self.s['handEpoch']+=1
        elif op=='externalTowelConditionChanged':self.s['towel']['condition']='outside_selected_domain';self.s['towel']['revision']+=1
        elif op=='externalTowelRevisionChanged':self.s['towel']['revision']+=1
        elif op=='terminal':
            self.s['terminal']=True
            for j in self.s['jobs'].values():
                if j['status']in ['running','paused']:self.release(j);j['status']='terminal_incomplete';self.update_job_receipt(j)
        elif op=='otherAuthorizedConsumption':
            demand={'water':c.get('water',0),'soap':c.get('soap',0)}
            if any(self.s[k]['available']-self.s[k]['reserved']<v for k,v in demand.items()):self.s['stats']['otherDebitRejected']+=1
            else:
                for k,v in demand.items():
                    self.s[k]['available']-=v;self.s[k]['consumed']+=v;self.s['spent'].append({'effectKey':'explicit-other-consumption','source':k,'amount':v,'kind':'other'})
                self.retire_soap('explicit-other-consumption')
        elif op=='roundtrip':self.s=json.loads(json.dumps(self.s));self.s['stats']['roundtrips']+=1
        else:raise AssertionError('unknown research command '+op)
        self.invariant();self.record('command:'+op)

def source_checks(doc,source_root):
    out=[]
    if not source_root:return [{'check':'source_bytes_and_pointers','status':'not_run_source_root_not_supplied'}]
    sources={}
    for pin in doc['sourcePins']:
        raw=(source_root/pin['path']).read_bytes()
        gitblob=hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()
        assert gitblob==pin['gitBlob'],('source blob mismatch',pin['path'])
        assert hashlib.sha256(raw).hexdigest()==pin['sha256'],('source sha256 mismatch',pin['path'])
        sources[pin['sourceId']]=json.loads(raw)if pin['path'].endswith('.json')else raw.decode()
    count=0
    def walk(v):
        nonlocal count
        if isinstance(v,dict):
            if 'sourceId'in v and 'jsonPointer'in v:pointer(sources[v['sourceId']],v['jsonPointer']);count+=1
            for x in v.values():walk(x)
        elif isinstance(v,list):
            for x in v:walk(x)
    walk(doc)
    old=sources['authored']['supportConfigurations']
    assert len(old['candidateConfigurations'])==9 and len(old['existing13ConfigurationReferences'])==13
    assert all(v is None for t in old['taskProposals']for v in t['durationParameters']['values'].values())
    assert sources['profiles']['profiles'][74]['draft']['nominalAmount']==1
    assert sources['profiles']['profiles'][68]['draft']['taskRequirements']is None
    out.append({'check':'fixed_sources_and_direct_pointers','status':'passed','sourcePins':len(sources),'directJsonPointers':count,'sourceNullsAndPriorIdsPreserved':True})
    return out

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--input',required=True,type=Path);ap.add_argument('--pointer',default='')
    ap.add_argument('--source-root',type=Path);ap.add_argument('--output',required=True,type=Path)
    args=ap.parse_args();raw=args.input.read_bytes();doc=pointer(json.loads(raw),args.pointer)
    results=[];failure=None;static=[]
    try:
        static=source_checks(doc,args.source_root)
        assert doc['executionAllowed']is False and doc['productRuntimeImplemented']is False
        assert doc['sourcePreservation']['actualWorldRecordsCreated']==0
        assert doc['soapMaterialRepresentation']['initialMaterialG']==100 and doc['soapMaterialRepresentation']['nonConsumableShellMassG']==0
        assert doc['soapMaterialRepresentation']['sourceNominalAmountPreserved']==1
        for case in doc['verificationCases']:
            model=Model(doc,case['setup'])
            for command in case['commands']:model.execute(command)
            actual=model.aggregate();diff={k:{'expected':v,'actual':actual.get(k)}for k,v in case['expected'].items()if actual.get(k)!=v}
            results.append({'caseId':case['id'],'passed':not diff,'expected':case['expected'],'actual':actual,'differences':diff,'invariantChecks':model.invariantChecks,'rolledBackTransactions':model.transactionsRolledBack,'trace':model.trace,'sourceLedgers':{k:model.s[k]for k in ['water','soap']},'spentEntries':model.s['spent'],'requestReceipts':model.s['requests']})
            if diff:raise AssertionError((case['id'],diff))
    except Exception as e:failure=repr(e)
    report={'kind':'isolated_research_arithmetic_not_product_execution','basisCommit':doc.get('basisCommit'),'inputFile':str(args.input),'inputPointer':args.pointer,'inputFileSha256':hashlib.sha256(raw).hexdigest(),'canonicalSelectedInputSha256':fingerprint(doc),
            'productExecutionAllowed':False,'actualRunJobReceiptCreated':False,'sourceChecks':static,'plannedCases':len(doc.get('verificationCases',[])),
            'executedCases':len(results),'passedCases':sum(x['passed']for x in results),'failedCases':sum(not x['passed']for x in results),'invariantChecks':sum(x['invariantChecks']for x in results),
            'failure':failure,'results':results,'boundary':'직접 작성한 숫자/부분commit/원장/명령·효과 멱등성의 작은 독립 모델 대조다. 실제 제품 엔진·런플레이·위생/의료 효과·환경 건조 성능은 검증하지 않았다.'}
    args.output.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({k:report[k]for k in ['executedCases','passedCases','failedCases','invariantChecks','failure','inputFileSha256']},ensure_ascii=False))
    return 1 if failure else 0

if __name__=='__main__':sys.exit(main())
