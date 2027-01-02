# busca en el índice de sonidos CC0: python -I busca.py 'patrón en título/etiquetas' [mín s] [máx s] [n] ['patrón en la descripción']
import re, sys
pat = re.compile(sys.argv[1], re.I)
lo = float(sys.argv[2]) if len(sys.argv) > 2 else 0
hi = float(sys.argv[3]) if len(sys.argv) > 3 else 1e9
n = int(sys.argv[4]) if len(sys.argv) > 4 else 15
cap = re.compile(sys.argv[5], re.I) if len(sys.argv) > 5 else None
k = 0
for l in open('/home/user/sonidos_cc0/indice.tsv'):
    i, f, s, t, g, c = (l.rstrip('\n').split('\t') + [''] * 6)[:6]
    s = float(s)
    if lo <= s <= hi and pat.search(t + ' ' + g) and (cap is None or cap.search(c)):
        k += 1
        if k <= n:
            print(f'{i:>7s} {s:5.1f}s {t[:42]:42s} | {g[:60]:60s} | {c[:150]}')
print('---', k, 'de', sys.argv[1])
