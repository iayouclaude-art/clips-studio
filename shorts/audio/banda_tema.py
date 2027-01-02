# Un tema propio de ocho compases que se disfraza en cada escena (desde el vídeo de los 35 pájaros, 31-12-2026). Sale de banda_palomas.py.
#   from banda_tema import *       (trae también banda_notas y banda_comun)
# tema = [(compás, corchea, cuántas dura, nota)]; aco = {acorde: (bajo, (tres notas))}; armo = dieciséis acordes, uno por cada dos negras.
# `otro(c, u, q, negra, bajo, acorde, f)` pone un acompañamiento propio en cada negra.
from banda_notas import *  # noqa: F401,F403


def cuantos(t0, t1, ideal=.38, menos=2):
    """cuántas negras caben entre dos momentos, y lo que dura cada corchea"""
    n = max(menos, int(round((t1 - t0) / ideal)))
    return n, (t1 - t0) / n / 2


def vuela(c, t, q, negras, desde=0, mel=('trompeta', 'violin'), f=.75, acomp=('bajo', 'tren'), armo=None, sw=0.0, sube=0, hasta=None, tema=None, aco=None, otro=None):
    """`negras` negras del tema desde la negra `desde`, en el segundo t y a q segundos por corchea"""
    pos = lambda x: t + (x + (sw if x == int(x) and int(x) % 2 else 0.0)) * q  # noqa: E731
    A = armo
    ACO = aco
    for vuelta in range(3):
        for b, x, d, m in tema:
            p = b * 8 + x + vuelta * 64 - desde * 2
            if p < 0 or p >= negras * 2 - .01:
                continue
            u, L, m = pos(p), d * q * .94, m + sube
            if hasta and u > hasta:
                continue
            L = min(L, t + negras * 2 * q - u)
            w = f * (1.0 if x % 4 == 0 else .86)
            if 'trompeta' in mel:
                c.pon('trompeta_stac' if L < .26 else 'trompeta', u, m, L, w * .82, capa='trompetas', suelta=.1)
                c.pon('trompa_stac' if L < .26 else 'trompa', u, m - 12, L, w * .8, capa='trompas', suelta=.1)
            if 'violin' in mel:
                c.unisono(u, m + 12, L, w * .9, con=('violines', 'violines2'))
            if 'cuerda' in mel:
                largo(c, 'violines', u, m + 12, L, w)
                largo(c, 'violas', u, m, L, w * .9)
            for ins, oc, g in (('flauta', 12, .8), ('clarinete', 0, .8), ('oboe', 0, .72), ('fagot', -12, .9)):
                if ins in mel:
                    madera(c, ins, u, m + oc, L, w * g)
            if 'flautin' in mel:
                madera(c, 'flautin', u, m + 24 if m < 74 else m + 12, min(.2, L), w * .62)
            if 'tuba' in mel:
                c.pon('tuba_stac' if L < .3 else 'tuba', u, m - 24, min(L, .6), w * .85, capa='tubas')
            if 'trombon' in mel:
                c.pon('trombon_stac' if L < .3 else 'trombon', u, m - 12, L, w * .74, capa='trombones', suelta=.1)
            if 'pizz' in mel:
                pizz(c, u, m, w)
                pizz(c, u, m + 12, w * .5)
            if 'xilo' in mel:
                c.pon('xilo', u, m + 12, .1, w * .6)
            if 'yangqin' in mel:  # martillitos sobre cuerdas: la nota larga se repite temblando
                n = max(1, int(round(L / .105)))
                for k in range(n):
                    c.toca('yangqin', 15, u + k * L / n, .5, m + 12, w * (.8 if k == 0 else .46))
            if 'vibra' in mel:
                c.toca('vibra', 11, u, L * 1.3, m, w * .8)
            if 'celesta' in mel:
                c.toca('celesta', 8, u, L * 1.3, m + 12, w * .7)
            if 'acordeon' in mel:
                acordeon(c, u, (m, m + 12), L, w * .85)
            if 'marimba' in mel:
                c.toca('marimba', 12, u, .4, m, w * .85)
            if 'glock' in mel:
                c.pon('glock', u, m + 24 if m < 74 else m + 12, .5, w * .5)
    for k in range(negras):
        i = (desde + k) // 2
        bm, ac = ACO[A[i % 16]]
        u = t + k * 2 * q
        if hasta and u > hasta:
            break
        fuerte = (desde + k) % 2 == 0
        w = f * (.95 if fuerte else .78)
        nota_ = bm + sube if fuerte else (bm + 7 if bm < 41 else bm - 5) + sube
        if 'bajo' in acomp:
            c.pon('bajos_pizz', u, nota_, .3, w, capa='pizzbajo')
            pizz(c, u, nota_ + 12, w * .5)
        if 'tubas' in acomp:
            bajo(c, u, nota_, .16, w * .8, tr=False)
        if 'tren' in acomp:  # chu-cu-chu-cu: cuatro golpes por negra, en cuerda y caja
            for j in range(4):
                v = u + j * q / 2
                c.pon('violas_spic', v, ac[j % 3], .06, w * (.72 if j == 0 else .46), .8, 'violas', suelta=.04)
                c.pon('chelos_spic', v, (bm if bm > 36 else bm + 12) + 12, .06, w * (.66 if j % 2 == 0 else .42), .8, 'chelos', suelta=.04)
                c.golpe('caja', v, f * (.34 if j == 0 else .22 if j == 2 else .13))
        if 'marcha' in acomp:
            c.golpe('caja', u, f * .5)
            for j in (1, 1.5):
                c.golpe('caja', u + j * q, f * .3)
            if fuerte:
                c.golpe('bombo', u, f * .7)
        if 'bossa' in acomp:  # escobilla y aro, muy bajito
            for j in range(4):
                c.golpe('platillo_palo', u + j * q / 2, f * (.20 if j % 2 == 0 else .11))
            if (desde + k) % 4 in (0, 1, 3):
                c.golpe('claves', u + (q if (desde + k) % 4 == 1 else 0), f * .34)
            for m in ac:
                c.toca('vibra', 11, u + q, q * 1.4, m, f * .42)
        if 'acordes' in acomp and not fuerte:
            for m in ac:
                c.pon('violines_pizz' if m >= 64 else 'violas_pizz', u, m + sube, .25, f * .55, capa='pizz')
        if 'metal' in acomp:
            for m in ac[:2]:
                c.pon('trombon_stac', u + q, m - 12 + sube, .12, f * .55, capa='trombones')
            c.pon('trompa_stac', u + q, ac[2] - 12 + sube, .12, f * .55, capa='trompas')
        if 'arpa' in acomp:
            for j, m in enumerate(ac):
                c.toca('arpa', 46, u + j * .03, .8, m + 12 + sube, f * .5)
        if 'manto' in acomp and fuerte:
            for m in ac:
                largo(c, 'violines' if m > 62 else 'violas', u, m + sube, 4 * q, f * .42)
        if 'triangulo' in acomp and not fuerte:
            c.golpe('triangulo', u, f * .3)
        if otro:
            otro(c, u, q, desde + k, bm + sube, tuple(m + sube for m in ac), f)


def malo(c, t, f=.85, d=.22, plato=.4):
    """golpe de susto"""
    c.acorde(t, (40, 52, 58, 61, 64, 67, 70, 76), d, f, timbal=40, plato=plato)
    bajo(c, t, 40, d, f)


def tachan(c, t, f=.85, d=.5, notas=(43, 55, 62, 67, 71, 74, 79)):
    c.acorde(t, notas, d, f, timbal=43, plato=.5)
    bajo(c, t, notas[0], min(d, .3), f)
