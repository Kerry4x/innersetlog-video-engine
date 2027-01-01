"""The spoken words for the captions of the Haman short; the KJV quote (Esther 5:13) as printed."""
import json, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..'); W = [[a, b, w.strip().replace("'", '’')] for a, b, w in json.load(open(R + '/production/haman/voice_words.json'))]
for i, w in enumerate(W):      # straight quotation marks become curly ones: opening at the start of a word, closing at its end
    q = w[2]; q = '“' + q[1:] if q.startswith('"') else q; W[i][2] = q.replace('"', '”')
WORDS = W; KEEP = ()
Y = lambda t: 1640 if 72.38 <= t < 75.93 or 40.8 <= t < 44.7 else 960 if 58.0 <= t < 61.875 else 1452      # below the phone, below the cup, above the hat that lies in the yard
if __name__ == '__main__':
    import sys; sys.path.insert(0, R + '/post'); from captions import phrases
    for p in phrases(WORDS): print('%6.2f  %s' % (p['t0'], ' '.join(x[2] for x in p['words'])))
