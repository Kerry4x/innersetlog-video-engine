"""The spoken words with the KJV quotes as printed (2 Samuel 12:5, 12:7, 12:13), for the captions."""
import json, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..'); W = [[a, b, w.strip().replace("'", '’')] for a, b, w in json.load(open(R + '/assets/voice/david_vo_words.json'))]
def fix(t, new):
    i = min(range(len(W)), key=lambda k: abs(W[k][0] - t)); W[i][2] = new
fix(40.16, '“As'); fix(40.40, 'LORD'); fix(43.70, 'die.”'); fix(50.78, '“Thou'); fix(51.50, 'man.”'); fix(94.06, '“I'); fix(95.44, 'LORD.”'); fix(71.62, '“It’s'); fix(72.30, 'that.”'); fix(72.94, '“You'); fix(74.24, 'with.”')
WORDS = W
KEEP = (50.78,)                                               # "Thou art the man." stays on one line
Y = lambda t: 1575 if 86.18 <= t < 87.64 else 1452             # below the message on her phone
