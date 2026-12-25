#!/usr/bin/env python3
"""Shots of the Rehoboam short, each tied to the words that are spoken. python3 production/rehoboam/shots.py writes SHOTLIST.md and shots.json. Change a phrase or an action here, never a time."""
import json,re,os
D=os.path.dirname(os.path.abspath(__file__)); W=json.load(open(D+'/voice_words.json')); END=90.2; n=lambda s:re.sub(r"[^a-z']",'',s.lower())
# Rules for all shots: whoever tells the truth stands LEFT, whoever says yes stands RIGHT, then and now. Listeners keep still, only the eyes move, one after the other. A phone shows one short message and lots of empty screen.
L=[ # words, place, size, what happens
("A king asked for advice,","Hall","CU","The king leans forward and really listens. An old hand holds a scroll at the edge of the picture"),
("got the perfect answer,","Hall","MS","The tall old man finishes speaking, opens his hand, calm. That is it"),
("then went and asked somebody else.","Hall","WS","Left, cool light: the old men, still, with the red-sealed scroll. Right, warm light: the friends, cups in hand, grinning. His eyes go first, then his head, from left to right. Close enough to see the eyes"),
("His name was Rehoboam.","Hall","MS","He sits back on the throne, chin up. The lions left and right of him"),
("His father Solomon had just died","Hall","INS","The old king's crown lies alone on a dark cloth. A younger hand takes it"),
("and the whole nation came with one request.","Shechem","TOP","From high above: people stream from all sides to the old gate"),
("Thy father made our yoke","Shechem","MS","The people's speaker, tired face, puts a real wooden yoke down at the king's feet"),
("grievous.","Shechem","CU","The worn wood; a hand with old marks lets go of it"),
("Make it lighter and we'll serve you.","Shechem","WS","Behind him farmers, a mother, workers look up. Hopeful, not angry"),
("He said, give me three days.","Shechem","MS","The king on the steps, three fingers. He is already half turned away"),
("You see, his father was the wisest king in the world","Hall","WS","Memory, golden light: Solomon on the throne, WHITE beard, green and gold (his colour; David purple, Rehoboam blue). Beside him the tall adviser, young, dark beard"),
("and the old men who had worked for him were still around.","Hall","MS","Same angle today: the throne is empty, cool light, the same adviser, white beard, a little stooped, the two others beside him"),
("So Rehoboam asked them first and they told him,","Hall","OTS","Over the king's shoulder: their eyes check each other one after the other, bodies still, then the tall one steps forward"),
("speak good words to these people","Hall","CU","The tall old man, warm, his hand on his heart"),
("and they'll be yours forever.","Hall","MS","The king's face stays polite. His fingers have started to tap on the armrest, his eyes drift to the right"),
("But he dropped that answer","Hall","INS","Two quick pictures: his wrist brushes the scroll to the edge / it already lies on the cold stone. The fall itself is never seen"),
("and went to the friends he grew up with","Hall","TOP","From above: he is already walking, his back to the old men, three steps over the rug to the friends, and stops"),
("and he changed the question.","Hall","MS","The friends make room, a cup is pushed into his hand. First time he smiles"),
("With the old men, it was, what should I say?","Hall","SPLIT","He stands alone, a step apart from the old men. A lot of empty floor between them"),
("With his friends, it was, what counsel give ye","Hall","MS","He sits in the middle of the friends, arms around shoulders"),
("that we may answer this people?","Hall","CU","On WE he looks from one friend to the next"),
("They said, tell them you'll be","Hall","CU","The loud friend leans in, grinning, cup in the air"),
("worse than your father.","Hall","MS","All laugh. Behind them, small, the old men have stopped moving"),
("So on the third day, he stood in front of everybody and said,","Hall","BACK","From behind: he walks the whole long rug to the open main entrance, into the bright light"),
("my father also chastised you with whips,","Shechem","MS","Up on the steps, arms wide, he enjoys it. The friends stand behind him"),
("but I will chastise you","Shechem","CU","Close. The smile goes"),
("with scorpions.","Shechem","CU","The speaker's face. Hope goes out of it. Longest pause of the video"),
("Ten tribes walked away.","Shechem","TOP","From above: a moment of silence, then they turn, a wave from back to front, and part around the yoke. Cut before anyone is gone"),
("They never came back.","Shechem","WS","The king small on the steps in front of an empty square. Dust, one hat on the ground"),
("You see, he wasn't looking for advice.","Shechem","CU","His face. For the first time he is unsure"),
("He was shopping for a yes.","Hall","INS","Flash back: the friends' cups knock together. Yes"),
("And we still do the same thing.","Modern","MATCH","Same picture, same size, same light side: a man on a couch turns his head from one phone chat to another"),
("In our head, we've already made the decision.","Modern","INS","The phone, almost empty: one short message, already typed. His thumb over Send"),
("But we ask anyway,","Modern","MS","He looks up and puts on a questioning face"),
("be honest with me.","Modern","CU","Kitchen table: a woman to her sister, both hands around a mug"),
("What would you do?","Modern","CU","Cafe: a man leans over to his friend"),
("Am I crazy?","Modern","CU","Car or bed, night: somebody whispers into a phone"),
("They tell us the truth","Modern","MS","The sister, on the LEFT like the old men. She holds out the SCROLL to her, the same one"),
("and we say, yeah, you're right.","Modern","CU","She takes it and nods. Her eyes have already gone to the right"),
("And then we go ask somebody else","Modern","WS","She stands up and goes. The scroll stays behind next to the mug"),
("and somebody else","Modern","MS","The cafe: his friend holds out a scroll too. It ends up on the table with the others"),
("until somebody finally says yes.","Modern","CU","On the RIGHT a friend throws both arms up: yes! Same grin as the loud friend. No scroll"),
("So before you ask one more person,","Modern","CU","The man on the couch. His thumb stops. The scroll lies next to him"),
("ask yourself","Modern","CU","He looks up, straight at us"),
("what was wrong with the first answer?","Hall","MS","The old man from the waist up, the empty throne soft behind him, the scroll already in his hand. His arm comes forward, he holds it out to us. Hold still"),
]
i=0; O=[]
for t,p,z,a in L:
    w=[n(x) for x in t.split()]; g=[n(x[2]) for x in W[i:i+len(w)]]; assert w==g,(t,g); O.append(dict(t0=W[i][0],text=t,place=p,size=z,action=a)); i+=len(w)
assert i==len(W); O[0]['t0']=0
for k,o in enumerate(O): o['t1']=round(O[k+1]['t0'],2) if k+1<len(O) else END; o['n']=k+1
json.dump(O,open(D+'/shots.json','w'),indent=0,ensure_ascii=False)
with open(D+'/SHOTLIST.md','w') as f:
    f.write('# Rehoboam: shots (written by shots.py)\nTOP = from above, INS = a thing, CU / MS / WS = close, medium, wide.\n\n| # | Time | s | Words | Place | Size | What happens |\n|---|---|---|---|---|---|---|\n')
    for o in O: f.write(f"| {o['n']} | {o['t0']:.2f} | {o['t1']-o['t0']:.1f} | {o['text']} | {o['place']} | {o['size']} | {o['action']} |\n")
d=[o['t1']-o['t0'] for o in O]; print(len(O),'shots, average %.1f s, shortest %.1f, longest %.1f'%(sum(d)/len(d),min(d),max(d)))
for p in ('Hall','Shechem','Modern'): print(p,sum(o['place']==p for o in O),'shots','%.0f s'%sum(o['t1']-o['t0'] for o in O if o['place']==p))
print([ (o['n'],round(o['t1']-o['t0'],1)) for o in O if o['t1']-o['t0']>3.2 or o['t1']-o['t0']<0.8])
