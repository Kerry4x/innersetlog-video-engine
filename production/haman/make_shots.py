"""Times of the shots from the words of the voiceover: every cut lies just before the word that starts the shot.  python3 production/haman/make_shots.py -> shots.json, SHOTLIST.md"""
import json, os, re; H = os.path.dirname(os.path.abspath(__file__)); W = json.load(open(H + '/voice_words.json')); END = 86.219; n = lambda t: re.sub(r"[^a-z0-9]", '', t.lower()); T = [n(w[2]) for w in W]
S = [  # first words of the shot, place, picture
 ('a man had', 'palace door', 'Haman steps into the gold light, chest out, breathes in, eyes shut for a moment'),
 ('and one person', 'gate, low', 'behind many bowed backs one man sits'),
 ('his name was', 'palace door', 'close: Haman, smug, the cap fills the picture'),
 ('the king of', 'palace steps', 'Haman walks up between the princes, turns round on top, they all bow together (Esther 3:1)'),
 ('and that day', 'shadow on the curtain', 'the queen gives him the invitation, he bows'),
 ('just him and', 'shadow on the curtain', 'the king and Haman, two cups'),
 ('he walked out', 'palace door', 'from behind, walking into the light, almost dancing'),
 ('then he came', 'gate', 'they stand by the benches, only one sits; he comes, one after the other they see him'),
 ('everybody at that', 'gate, his eyes', 'THE WAVE: they bow one after another, from the front to the back'),
 ('everybody but one', 'gate, his eyes', 'the wave stops: one man sits'),
 ('a man named', 'gate', 'close: Mordecai, calm, looks at him, blinks once'),
 ('it took five', 'gate', "Haman's face: the smile stays, the eyes go. The gold light leaves him"),
 ('and haman carried', 'city, dusk', 'through the gate and home; in the thought bubble on the right the man who sits'),
 ('he called his', "Haman's house", 'the friends come in at the door, his wife is there, he opens his arms'),
 ('his money his', "Haman's house", 'he counts on his fingers, each one more tired than the last'),
 ('and then he', "Haman's house", 'he sits down, the friends stop smiling'),
 ('so long as', "Haman's house", 'close, quiet; in the wine of his cup the tiny man at the gate'),
 ('they told him', "Haman's house", 'Zeresh leans to him and points up; the friends nod'),
 ('and he liked', "Haman's house", 'his eyes follow her finger, the smile comes back, and it is not a nice one'),
 ('so he had', 'dusk, open land', 'men pull the tall post up with a rope, Haman watches, the look climbs up the post'),
 ('but nobody ever', 'gate, day', 'Haman has to lead Mordecai on the king\'s horse through the city, in royal clothes; the princes bow to him (Esther 6:11)'),
 ('the king gave', 'palace steps', 'the same steps, the same princes: now Mordecai stands on top in blue and white with the gold crown (Esther 8:2, 8:15)'),
 ('and haman they', 'dusk, sand', 'his cap rolls into the picture and comes to rest, far behind it the thin post. Nobody is shown'),
 ('you see nobody', 'gate, evening', 'everybody has gone home, Mordecai still sits there, he never knew'),
 ('he gave it', 'gate, his eyes', 'the moment again: Haman looks at the one, behind him all the bowed backs he does not see'),
 ('and we still', 'cafe, today', 'the man in yellow among friends, they laugh, somebody claps his shoulder'),
 ('and then one', 'cafe, today', 'one look from the next table'),
 ('one comment', 'phone', 'many kind comments, the thumb stops at one'),
 ('one text that', 'phone', 'a chat, one bubble: k.'),
 ('five seconds', 'cafe, today', 'his face, as when it took Haman five seconds: the smile stays, the light goes'),
 ("and at night", 'night room', 'in bed, wide awake, the ceiling'),
 ("were lying in", 'night room', 'phone light on his face, he whispers an answer to nobody'),
 ('so who did', 'gate, morning', 'the empty seat at the gate in gold light. Outro follows')]
out = []; at = 0
for first, place, pic in S:
    q = [n(x) for x in first.split()]; i = next(k for k in range(at, len(T)) if T[k:k + len(q)] == q); at = i + 1; prev = W[i - 1][1] if i else 0; t = 0 if not i else max(prev, W[i][0] - 0.08); out.append([round(round(t * 24) / 24, 3), place, pic, first, i])
R = []
for k, (t, place, pic, first, i) in enumerate(out):
    e = out[k + 1][0] if k + 1 < len(out) else END; j = out[k + 1][4] if k + 1 < len(out) else len(W); R.append(dict(n=k + 1, start=t, end=round(e, 3), dur=round(e - t, 2), place=place, picture=pic, words=' '.join(w[2] for w in W[i:j])))
json.dump(R, open(H + '/shots.json', 'w'), indent=1, ensure_ascii=False)
md = '# Haman: shots, timed to the voiceover (31 December, 85.9 s, new ending)\nMade by `make_shots.py`. The good day has gold light; it leaves when it took Haman five seconds, and the same way at the five seconds of today. Mordecai is dignified, nothing cruel is shown.\n\n| # | start | s | words | place | picture |\n|---|---|---|---|---|---|\n' + ''.join(f"| {r['n']} | {r['start']:.2f} | {r['dur']:.2f} | {r['words']} | {r['place']} | {r['picture']} |\n" for r in R)
open(H + '/SHOTLIST.md', 'w').write(md); print(len(R), 'shots; shortest', min((r['dur'], r['n']) for r in R), 'longest', max((r['dur'], r['n']) for r in R)); print(sum(round(r['end'] * 24) - round(r['start'] * 24) for r in R), 'pictures')
