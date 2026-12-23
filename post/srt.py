"""post/srt.py: write a subtitle file from the caption words (YouTube reads it for search).  write(WORDS, KEEP, out)"""
from captions import phrases
def write(words, keep, out, end=None, chars=42):
    ts = lambda t: '%02d:%02d:%02d,%03d' % (t // 3600, t % 3600 // 60, t % 60, round(t % 1 * 1000) % 1000)
    G = []
    for p in phrases(words, keep=keep):
        tx = ' '.join(w[2] for w in p['words'])
        if G and len(G[-1][2]) + len(tx) < chars * 1.5 and not G[-1][2].rstrip('”"').endswith(('.', '?', '!')): G[-1][1] = p['t1']; G[-1][2] += ' ' + tx
        else: G.append([p['t0'], p['t1'], tx])
    if end: G[-1][1] = min(G[-1][1], end)
    open(out, 'w').write('\n'.join(f'{i + 1}\n{ts(a)} --> {ts(b)}\n{t}\n' for i, (a, b, t) in enumerate(G))); return G
