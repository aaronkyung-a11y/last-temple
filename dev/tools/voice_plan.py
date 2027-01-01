import json,subprocess
L=json.load(open('/tmp/story_lines.json')); ID=json.load(open('/tmp/ref30/ids.json'))
P={'':('573e5163-59b3-4926-aab1-951ef2985f81','Calm storyteller telling an old legend, warm and low, unhurried, clear native Korean narration'),
'eurystheus':('bd072316-f77c-588b-b6e5-e46b9b03d008','Cowardly, smug, whiny middle-aged man, a comic petty king, native Korean'),
'aegeus':('30fc8796-ceb6-4a66-b3a7-4a145ef7f346','Old tired king and father, gentle but heavy-hearted, native Korean'),
'agamemnon':('d603a8cd-3fe1-55e0-9245-617a2589131e','Arrogant commanding king, loud and proud, native Korean'),
'priam':('ca12fd00-218c-5198-b10c-7d36e768c12c','Very old, weary, dignified king, slow, native Korean'),
'sisyphus':('1ad38ba4-9cc4-4f2f-9fde-b0fefdf67ae5','Dry, worn-out, ironic man, low voice, native Korean'),
'aethra':('3c2b83c0-2e0a-5ae8-998a-a5fe71b7eccd','Warm mature mother, soft, native Korean'),
'hera':('0c51919f-0756-5f8d-8169-026a339d8fd7','Cold haughty goddess queen, slow and cutting, mature woman, native Korean'),
'eurydice':('375a3398-e3b4-4f91-845d-42181e352899','Gentle young bride, soft and bright, native Korean'),
'pallas':('195e386a-cb61-5c1b-a53b-0e2f0669c408','Rough ambitious middle-aged warlord, native Korean'),
'minos':('e5666b9c-99a2-4fac-8b4e-abee078b186d','Cruel proud king, deep voice, native Korean'),
'augeas':('549ff70a-3ee7-4f04-a4d9-89a24fab7709','Fat lazy rich farmer king, comic, sly, native Korean'),
'daedalus':('dc382508-c8bd-443c-8cb2-46e57b8d2e6f','Old inventor, quiet and dry, native Korean'),
'atlas':('6f98d3dd-324f-4845-8c28-c1d1647a06cd','Huge giant, very deep, slow, straining under a heavy load, native Korean'),
'thrax':('563f728c-e249-5a85-97ab-8461e8c09da6','Sinister smiling villain king, native Korean'),
'geryon':('e2a2d2e6-9ed2-59cd-82af-feaa27f8a678','Gruff three-headed giant, deep, native Korean'),
'hermes':('f7a46aa0-183a-5327-b554-e71d8c0071bb','Quick playful cheeky young man, native Korean'),
'gaia':('d081b915-6623-4a44-bacf-80d0f1c90a03','Ancient earth goddess, very low slow angry woman, native Korean'),
'alky':('c2acff45-84b2-4974-892d-89fa2d4e5598','Dying giant, deep, fading breath, native Korean')}
T={ # 말투
'그리스의 왕들이여':'shouting','무서우면 배에':'cold, daring','큰 승리다':'loud','피를 흘린 건':'bitter','배가 불타고':'urgent','아들아, 들어오너라':'crying out','내 아들을 죽인 손에':'sobbing quietly','숨소리도 내지':'whispering','발소리를 죽여라':'whispering','그 칼은':'shocked','안다. 그래도':'quiet, resolved',
'놈들이 달아난다':'furious shouting','모두 숨을 죽이고':'whispering','나왔어!':'joyful','검은 돛이구나':'heartbroken','내 형은 죽었고':'shouting','졌다':'defeated','오르페우스….':'faint, dying','데려오겠다.':'quiet grief','거기 있지?':'anxious whisper','조금만 더 기다리지':'sad','확인하고 싶었어':'broken','괜찮아. 네가':'tender farewell','드, 들어오지':'terrified scream','살아 있는 멧돼지':'terrified scream','으아아악':'terrified scream','안 들려요!':'shouting','나도 안 들린다':'shouting','이봐…':'confused','번개가…':'weak, in pain','산이… 무겁구나':'weak','가자!':'shouting','왔어요!':'proud','형들은 산을':'menacing','작은 신들아':'roaring','비켜라':'shouting'}
HAVE={'아킬레우스, 성문 앞에서 그대의 운명이 기다린다.','산 자가 내 궁전에 걸어 들어왔군. 이유를 말해라.'}
R=[];M=[]
for l in L:
    k='t_'+l['c'].replace('end_','fin_')+{'pre':'a','post':'b','say':''}[l['k']]; l['f']=k
    if l['t'] in HAVE: continue
    tag=next((v for a,v in T.items() if a in l['t']),''); w=l['w']; n=len(R)
    if w in ID: p={'model':'seed_audio_1_5','use_case':'character','use_unlim':False,'prompt':f"@Audio 1{' ('+tag+')' if tag else ''}: {l['t']}",'medias':[{'role':'audio_references','value':ID[w]}]}
    else:
        v,s=P[w]; p={'model':'seed_audio_1_5','use_case':'voiceover' if not w else 'character','use_unlim':False,'prompt':l['t'],'voice_type':'preset','voice_id':v,'voice_style':s+(', '+tag if tag else '')}
        if not w: p['speech_rate']=8
    R.append({'index':n%12,'params':p}); M.append({'f':k,'i':l['i'],'w':w,'t':l['t']})
B={f'b{i//12}':R[i:i+12] for i in range(0,len(R),12)}
json.dump(B,open('/tmp/vs/vo_requests.json','w'),ensure_ascii=False); json.dump(M,open('/tmp/vs/map.json','w'),ensure_ascii=False); json.dump(L,open('/tmp/story_lines2.json','w'),ensure_ascii=False)
ch=sum(len(r['params']['prompt']) for r in R); print(len(R),len(B),'글자',ch,'추정',round(ch*.005,1),{k for k in {l['w'] for l in L} if k not in ID and k not in P})
U=json.load(open('/tmp/up1.json'))['urls']['vo_requests.json']
print(subprocess.run(['curl','-s','-o','/dev/null','-w','%{http_code}','-X','PUT','-H','Content-Type: application/json','--upload-file','/tmp/vs/vo_requests.json',U],capture_output=True,text=True).stdout)
