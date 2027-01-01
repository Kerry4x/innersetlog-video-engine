"""The spoken words with the KJV quotes as printed (1 Kings 12:4, 12:9, 12:14), for the captions."""
import json, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..'); W = [[a, b, w.strip().replace("'", '’')] for a, b, w in json.load(open(R + '/production/rehoboam/voice_words.json'))]
def find(text, after=0):
    T = [w[2].strip('“”.,?!:').lower() for w in W]; q = text.lower().split()
    return next(i for i in range(len(T)) if W[i][0] >= after and T[i:i + len(q)] == q)
def quote(first, last, end='', cap=True):
    a = find(first); b = find(last, W[a][0]) + len(last.split()) - 1; W[a][2] = '“' + (W[a][2][0].upper() + W[a][2][1:] if cap else W[a][2]); W[b][2] = W[b][2].rstrip('.,?!') + end + '”'; return a, b
quote('thy father made our yoke', 'grievous', '.'); quote('what counsel give ye', 'answer this people', '?'); quote('my father also chastised', 'with scorpions', '.')
quote('be honest with me', 'honest with me', '.'); quote('what would you do', 'you do', '?'); quote('am i crazy', 'i crazy', '?'); quote('yeah you’re right', 'you’re right', '.')
for w, t in (('people', 30.0), ('with', 35.0), ('yourself', 87.0)): W[find(w, t)][2] += ','      # a breath the voice makes there: lines break where one breathes
WORDS = W; KEEP = (71.42, 72.82, 74.0, 77.16)
Y = lambda t: 1590 if 67.36 <= t < 69.92 else 1452      # below the message on his phone
if __name__ == '__main__':
    import sys; sys.path.insert(0, R + '/post'); from captions import phrases
    for p in phrases(WORDS): print('%6.2f  %s' % (p['t0'], ' '.join(x[2] for x in p['words'])))
