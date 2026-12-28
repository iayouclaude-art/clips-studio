"""¿Qué hay ENFRENTE de la playa de tu país? Mirando al frente desde la orilla, en línea recta de verdad.

Uso: python -I enfrente/enfrente.py <carpeta con Natural Earth en parquet> enfrente [playa ...]
  Necesita ne_10m_land, ne_10m_minor_islands, ne_10m_admin_0_countries, ne_10m_admin_1_states_provinces
  (o admin1_10m) y ne_10m_populated_places_simple (Natural Earth 1:10m, dominio público).
Lee enfrente/playas.json y escribe enfrente/enfrente.json.

- «Al frente» = perpendicular a la costa, hacia el mar (se mide con la costa 1:10m a ±8 km de la playa;
  "rumbo" en playas.json lo fija a mano, en grados desde el norte).
- «En línea recta» = el círculo máximo de la Tierra en ese rumbo: lo que de verdad tienes delante. Es
  distinto de seguir el paralelo, que es lo que parece recto en un mapa plano: se calculan los dos.
- Se avanza de 1 en 1 km hasta tocar tierra (islas incluidas) y se anota la primera tierra, la primera de
  otro país y la primera «grande» (más de 5.000 km²).
"""
import sys, os, json, math
import numpy as np
import pyarrow.parquet as pq
from shapely import wkb, Point, STRtree, transform, prepare
from shapely.ops import nearest_points

NE, PROY = sys.argv[1], sys.argv[2]
BARRIDO = '--barrido' in sys.argv
SOLO = set(a for a in sys.argv[3:] if not a.startswith('--'))
R = 6371.0088


def lee(nombres, cols=None):
    for n in nombres:
        p = os.path.join(NE, n + '.parquet')
        if os.path.exists(p):
            return pq.read_table(p, columns=cols).to_pylist()
    raise FileNotFoundError(nombres[0])


def km2(g):
    return transform(g, lambda c: np.c_[np.radians(c[:, 0]) * R, np.sin(np.radians(c[:, 1])) * R]).area


def hav(a, b):
    la1, lo1, la2, lo2 = map(math.radians, (a[1], a[0], b[1], b[0]))
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 2 * R * math.asin(math.sqrt(min(1, h)))


def destino(lon, lat, rumbo, d):
    """Punto a d km por el círculo máximo con rumbo inicial (grados desde el norte)."""
    p1, l1, th, dr = math.radians(lat), math.radians(lon), math.radians(rumbo), d / R
    p2 = math.asin(math.sin(p1) * math.cos(dr) + math.cos(p1) * math.sin(dr) * math.cos(th))
    l2 = l1 + math.atan2(math.sin(th) * math.sin(dr) * math.cos(p1), math.cos(dr) - math.sin(p1) * math.sin(p2))
    return (math.degrees(l2) + 540) % 360 - 180, math.degrees(p2)


def rumbo_a(a, b):
    p1, p2 = math.radians(a[1]), math.radians(b[1])
    dl = math.radians(b[0] - a[0])
    return (math.degrees(math.atan2(math.sin(dl) * math.cos(p2), math.cos(p1) * math.sin(p2) - math.sin(p1) * math.cos(p2) * math.cos(dl))) + 360) % 360


# tierra en trozos (cada polígono por separado, para saber el tamaño de la isla que tocas)
trozos = []
for f in ('ne_10m_land', 'ne_10m_minor_islands'):
    for r in lee([f], ['geometry']):
        g = wkb.loads(r['geometry'])
        for p in getattr(g, 'geoms', [g]):
            trozos.append(p)
for p in trozos:
    prepare(p)
ARBOL = STRtree(trozos)
AREA = {}
A0 = [(r['NAME_ES'], wkb.loads(r['geometry']), (r['ISO_A2_EH'] or '').lower()) for r in lee(['ne_10m_admin_0_countries'], ['NAME_ES', 'ISO_A2_EH', 'geometry'])]
A0T = STRtree([x[1] for x in A0])
A1 = [(r['name_es'] or r['name'], wkb.loads(r['geometry'])) for r in lee(['ne_10m_admin_1_states_provinces', 'admin1_10m'], ['name_es', 'name', 'geometry'])]
A1T = STRtree([g for _, g in A1])
PP = [q for q in lee(['ne_10m_populated_places_simple'], ['name', 'adm0name', 'latitude', 'longitude', 'pop_max'])]
NOMBRE = {'República de China': 'Taiwán'}


def en_tierra(lon, lat):
    p = Point(lon, lat)
    for i in ARBOL.query(p):
        if trozos[i].contains(p):
            return int(i)
    return None


def pais_de(lon, lat, iso=False):
    p = Point(lon, lat)
    best = None
    for i in A0T.query(p.buffer(0.3)):
        d = A0[i][1].distance(p)
        if best is None or d < best[0]:
            best = (d, A0[i][0], A0[i][2])
    if not best:
        return None
    return best[2] if iso else NOMBRE.get(best[1], best[1])


def prov_de(lon, lat):
    p = Point(lon, lat)
    best = None
    for i in A1T.query(p.buffer(0.05)):
        d = A1[i][1].distance(p)
        if best is None or d < best[0]:
            best = (d, A1[i][0])
    return best[1] if best else None


def cerca(lon, lat, minpop=10000):
    d, q = min(((hav((lon, lat), (q['longitude'], q['latitude'])), q) for q in PP if (q['pop_max'] or 0) >= minpop), key=lambda z: z[0])
    return {'nombre': q['name'], 'pais': q['adm0name'], 'km': round(d), 'pos': [round(q['longitude'], 3), round(q['latitude'], 3)]}


def area_trozo(i):
    if i not in AREA:
        AREA[i] = km2(trozos[i])
    return AREA[i]


def golpe(lon, lat, i, d):
    return {'km': round(d), 'pos': [round(lon, 3), round(lat, 3)], 'pais': pais_de(lon, lat), 'iso': pais_de(lon, lat, True), 'prov': prov_de(lon, lat),
            'isla_km2': round(area_trozo(i)), 'cerca': cerca(lon, lat)}


def traza(p0, paso, pais0, maxkm=40000, salida=3):
    """Avanza desde p0 con paso(d) -> (lon, lat) hasta la primera tierra de otro país (como mucho, una vuelta entera)."""
    out = {}
    d = salida
    # salir de la costa propia (primeros km)
    while d < 40 and en_tierra(*paso(d)) is not None:
        d += 1
    camino = []
    while d < maxkm:
        lon, lat = paso(d)
        if int(d) % 50 == 0:
            camino.append([round(lon, 2), round(lat, 2)])
        i = en_tierra(lon, lat)
        if i is not None:
            g = golpe(lon, lat, i, d)
            out.setdefault('primera', g)
            if g['pais'] != pais0:
                out.setdefault('extranjera', g)
            if 'extranjera' in out:
                break
            # saltar esta tierra
            while d < maxkm and en_tierra(*paso(d)) == i:
                d += 2
            continue
        d += 1
    camino.append([round(paso(d)[0], 2), round(paso(d)[1], 2)])
    out['camino'] = camino
    return out


def rumbo_costa(lon, lat):
    """Perpendicular a la costa, hacia el mar, en la orilla más cercana a la playa."""
    p = Point(lon, lat)
    cand = [trozos[i] for i in ARBOL.query(p.buffer(0.5))]
    q = min((nearest_points(c.exterior, p)[0] for c in cand), key=lambda z: z.distance(p))
    c = min(cand, key=lambda z: z.exterior.distance(q))
    ext = c.exterior
    s = ext.project(q)
    L = ext.length
    tramo = float(os.environ.get("TRAMO", "0.25"))  # ≈ 25 km a cada lado: la orientación general de la costa, no la de una cala
    a, b = ext.interpolate((s - tramo) % L), ext.interpolate((s + tramo) % L)
    t = rumbo_a((a.x, a.y), (b.x, b.y))
    for n in ((t + 90) % 360, (t - 90) % 360):
        if en_tierra(*destino(q.x, q.y, n, 6)) is None and en_tierra(*destino(q.x, q.y, n, 3)) is None:
            return round(n, 1), (q.x, q.y)
    return round((t + 90) % 360, 1), (q.x, q.y)


def roces(paso, hasta, desde=60, umbral=60, cada=5):
    """Donde la línea pasa a menos de `umbral` km de tierra sin tocarla (mínimos locales, uno por zona)."""
    from shapely.ops import nearest_points
    m = []
    d = desde
    while d < hasta - 20:
        lon, lat = paso(d)
        p = Point(lon, lat)
        i = int(ARBOL.nearest(p))
        q = nearest_points(trozos[i], p)[0]
        m.append((d, hav((lon, lat), (q.x, q.y)), (q.x, q.y), i, (lon, lat)))
        d += cada
    out = []
    for j in range(1, len(m) - 1):
        d, dist, q, i, pt = m[j]
        if dist < umbral and dist <= m[j - 1][1] and dist <= m[j + 1][1]:
            if out and d - out[-1]['km'] < 300:
                if dist < out[-1]['dist']:
                    out.pop()
                else:
                    continue
            out.append({'km': d, 'dist': round(dist, 1), 'pos': [round(q[0], 3), round(q[1], 3)], 'linea': [round(pt[0], 3), round(pt[1], 3)],
                        'pais': pais_de(*q), 'iso': pais_de(*q, iso=True), 'prov': prov_de(*q), 'isla_km2': round(area_trozo(i), 1)})
    return out




def parche(lon, lat, rad=2.6, tol=0.003):
    """Tierra 1:10m alrededor de un punto, para los primeros planos (el 1:50m de la página no trae islotes)."""
    from shapely.geometry import box
    k = 1 / max(0.25, math.cos(math.radians(lat)))
    x0, x1 = lon - rad * k, lon + rad * k
    y0, y1 = max(-89.9, lat - rad), min(89.9, lat + rad)
    b = box(x0, y0, x1, y1)
    polys = []
    def mete(h, iso):
        h = h.simplify(tol, preserve_topology=True)
        for pp in getattr(h, 'geoms', [h]):
            if pp.geom_type != 'Polygon' or pp.is_empty:
                continue
            polys.append({'iso': iso, 'p': [[[round(x, 3), round(y, 3)] for x, y in r.coords] for r in [pp.exterior, *pp.interiors]]})
    # países (con su código, para pintar la bandera del de llegada)…
    for i in A0T.query(b):
        g = A0[i][1]
        if g.intersects(b):
            mete(g.intersection(b), A0[i][2])
    # …y los islotes que no vienen en los países
    for i in ARBOL.query(b):
        g = trozos[i]
        if area_trozo(int(i)) < 2000 and g.intersects(b) and not any(A0[j][1].intersects(g) for j in A0T.query(g)):
            c = g.representative_point()
            mete(g.intersection(b), pais_de(c.x, c.y, True))
    return {'caja': [round(x0, 3), round(y0, 3), round(x1, 3), round(y1, 3)], 'polys': polys}


PLAYAS = json.load(open(os.path.join(PROY, 'playas.json')))
salida = os.path.join(PROY, 'enfrente.json')
RES = json.load(open(salida)) if SOLO and os.path.exists(salida) else {}
for k, pl in PLAYAS.items():
    if SOLO and k not in SOLO:
        continue
    lat, lon = pl['pos']
    rb, orilla = rumbo_costa(lon, lat)
    if 'rumbo' in pl:
        rb = pl['rumbo']
    pais0 = pais_de(*orilla)
    r = {'nombre': pl['nombre'], 'p': pl['p'], 'pos': [lon, lat], 'orilla': [round(orilla[0], 4), round(orilla[1], 4)], 'rumbo': rb, 'pais': pais0}
    paso = lambda d: destino(orilla[0], orilla[1], rb, d)
    r['recta'] = traza(orilla, paso, pais0)
    lleg = r['recta'].get('extranjera')
    if lleg:
        r['roces'] = roces(paso, lleg['km'])
        r['parches'] = {'llegada': parche(*lleg['pos']), 'playa': parche(*orilla, rad=1.6)}
        for j, x in enumerate(r['roces']):
            if x['dist'] < 45:
                r['parches'][f'roce{j}'] = parche(*x['pos'], rad=1.2)
    # lo que «parece» enfrente en un mapa plano: seguir el paralelo hacia el este o el oeste
    if 45 <= rb <= 135 or 225 <= rb <= 315:
        sgn = 1 if rb < 180 else -1
        kmgrado = 111.32 * math.cos(math.radians(orilla[1]))
        r['paralelo'] = traza(orilla, lambda d: (((orilla[0] + sgn * d / kmgrado) + 540) % 360 - 180, orilla[1]), pais0)
    if BARRIDO:
        # ¿cambia el resultado si giras la cabeza un poco? (de -10° a +10°)
        r['barrido'] = {}
        for off in (-10, -5, 5, 10):
            b = (rb + off) % 360
            t = traza(orilla, lambda d: destino(orilla[0], orilla[1], b, d), pais0)
            g = t.get('extranjera') or t.get('primera')
            r['barrido'][off] = {'km': g['km'], 'pais': g['pais']} if g else None
        print(f"{'':12s}  barrido: " + '  '.join(f"{o:+d}°: {v['pais'] if v else '—'} {v['km'] if v else ''}" for o, v in r['barrido'].items()))
    RES[k] = r
    f = lambda g: f"{g['km']} km {g['pais']} / {g['prov']} (isla {g['isla_km2']} km², cerca de {g['cerca']['nombre']})" if g else '—'
    print(f"{k:12s} rumbo {rb:5.1f}  1ª: {f(r['recta'].get('primera'))}\n{'':12s}  otro país: {f(r['recta'].get('extranjera'))}\n{'':12s}  grande: {f(r['recta'].get('grande'))}")
    if 'paralelo' in r:
        print(f"{'':12s}  [mapa plano] {f(r['paralelo'].get('extranjera'))}")
        r['paralelo'].pop('primera', None)
    for x in r.get('roces', []):
        print(f"{'':12s}  roce a {x['km']:6d} km: {x['dist']:5.1f} km de {x['pais']} / {x['prov']} (isla {x['isla_km2']} km²)")
    sys.stdout.flush()
json.dump(RES, open(salida, 'w'), ensure_ascii=False, separators=(',', ':'))
