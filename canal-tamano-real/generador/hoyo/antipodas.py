"""¿Dónde sales si cavas un hoyo desde cada país que habla español? (antípodas)

Uso: python -I hoyo/antipodas.py <carpeta con Natural Earth en parquet> hoyo
  Necesita ne_10m_admin_0_countries, ne_10m_admin_1_states_provinces (o admin1_10m) y
  ne_10m_populated_places_simple (Natural Earth 1:10m, dominio público), shapely, numpy y pyarrow.
Escribe hoyo/antipodas.json:
  - por país: capital, su antípoda, si cae en tierra (país y provincia) o en agua (costa más cercana y a
    cuántos km), la ciudad más cercana y qué parte del país sale en tierra (y en qué países);
  - las ciudades que cita el guion (guion.json → "ciudades"), con el mismo cálculo.
Antípoda de (lon, lat) = (lon ± 180, −lat). Distancias por círculo máximo; superficies con la proyección
cilíndrica de Lambert (conserva las áreas).
"""
import sys, os, json, math
import numpy as np
import pyarrow.parquet as pq
from shapely import wkb, transform, Point
from shapely.ops import unary_union, nearest_points
from shapely.affinity import translate

NE, PROY = sys.argv[1], sys.argv[2]
R = 6371.0088
G = json.load(open(os.path.join(PROY, 'guion.json')))


def km2(g):
    return transform(g, lambda c: np.c_[np.radians(c[:, 0]) * R, np.sin(np.radians(c[:, 1])) * R]).area


def hav(a, b):
    la1, lo1, la2, lo2 = map(math.radians, (a[1], a[0], b[1], b[0]))
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 2 * R * math.asin(math.sqrt(h))


def lee(nombre, cols):
    for n in nombre:
        p = os.path.join(NE, n + '.parquet')
        if os.path.exists(p):
            return pq.read_table(p, columns=cols).to_pylist()
    raise FileNotFoundError(nombre[0])


A0 = [(r['ADM0_A3'], r['NAME_ES'], wkb.loads(r['geometry'])) for r in lee(['ne_10m_admin_0_countries'], ['ADM0_A3', 'NAME_ES', 'geometry'])]
A1 = [(r['name_es'] or r['name'], wkb.loads(r['geometry'])) for r in lee(['ne_10m_admin_1_states_provinces', 'admin1_10m'], ['name_es', 'name', 'geometry'])]
PP = lee(['ne_10m_populated_places_simple'], ['name', 'adm0name', 'latitude', 'longitude', 'pop_max'])
TIERRA = unary_union([g for _, _, g in A0])
TIERRA2 = unary_union([TIERRA, translate(TIERRA, 360)])  # para formas que cruzan el antimeridiano
NOMBRE = {'República de China': 'Taiwán', 'Territorios Australianos del Océano Índico': 'Islas Cocos (Australia)',
          'Territorio Británico del Océano Índico': 'Islas Chagos', 'Bajo de Masinloc': 'Bajo de Masinloc'}
nom = lambda n: NOMBRE.get(n, n)

# capitales (sede de gobierno), códigos ISO 3166-1 alfa-2 como en el resto del canal
CAP = {
    'mx': ('MEX', 'Ciudad de México', 19.4326, -99.1332), 'gt': ('GTM', 'Ciudad de Guatemala', 14.6349, -90.5069),
    'sv': ('SLV', 'San Salvador', 13.6929, -89.2182), 'hn': ('HND', 'Tegucigalpa', 14.0723, -87.1921),
    'ni': ('NIC', 'Managua', 12.1150, -86.2362), 'cr': ('CRI', 'San José', 9.9281, -84.0907),
    'pa': ('PAN', 'Ciudad de Panamá', 8.9824, -79.5199), 'cu': ('CUB', 'La Habana', 23.1136, -82.3666),
    'do': ('DOM', 'Santo Domingo', 18.4861, -69.9312), 'pr': ('PRI', 'San Juan', 18.4655, -66.1057),
    've': ('VEN', 'Caracas', 10.4806, -66.9036), 'co': ('COL', 'Bogotá', 4.7110, -74.0721),
    'ec': ('ECU', 'Quito', -0.1807, -78.4678), 'pe': ('PER', 'Lima', -12.0464, -77.0428),
    'bo': ('BOL', 'La Paz', -16.4897, -68.1193), 'cl': ('CHL', 'Santiago', -33.4489, -70.6693),
    'ar': ('ARG', 'Buenos Aires', -34.6037, -58.3816), 'py': ('PRY', 'Asunción', -25.2637, -57.5759),
    'uy': ('URY', 'Montevideo', -34.9011, -56.1645), 'es': ('ESP', 'Madrid', 40.4168, -3.7038),
    'gq': ('GNQ', 'Malabo', 3.7504, 8.7371),
}


def antipoda(lat, lon):
    x = lon + 180
    return (x - 360 if x > 180 else x), -lat


def mira(lat, lon):
    """Qué hay en la antípoda de (lat, lon)."""
    x, y = antipoda(lat, lon)
    p = Point(x, y)
    r = {'anti': [round(x, 4), round(y, 4)]}
    pais = next((n for a, n, g in A0 if g.contains(p)), None)
    cer = min(((hav((x, y), (q['longitude'], q['latitude'])), q) for q in PP if (q['pop_max'] or 0) >= 20000), key=lambda z: z[0])
    r['cerca'] = {'nombre': cer[1]['name'], 'pais': cer[1]['adm0name'], 'km': round(cer[0]), 'pos': [round(cer[1]['longitude'], 3), round(cer[1]['latitude'], 3)]}
    if pais:
        r['tierra'] = True
        r['en'] = nom(pais)
        r['prov'] = next((n for n, g in A1 if g.contains(p)), None)
    else:
        r['tierra'] = False
        d, n, g = min(((g.distance(p), n, g) for a, n, g in A0), key=lambda z: z[0])
        q = nearest_points(g, p)[0]
        r['costa'] = {'pais': nom(n), 'pos': [round(q.x, 4), round(q.y, 4)], 'km': round(hav((x, y), (q.x, q.y)))}
    return r


def parche(x0, y0, x1, y1, tol=0.004):
    """Tierra 1:10m dentro de la caja (para los primeros planos: el 1:50m de la página no trae islotes)."""
    from shapely.geometry import box
    b = box(x0, y0, x1, y1)
    trozos = []
    for a, n, g in A0:
        if not g.intersects(b):
            continue
        h = g.intersection(b).simplify(tol, preserve_topology=True)
        for p in getattr(h, 'geoms', [h]):
            if p.geom_type != 'Polygon' or p.is_empty:
                continue
            trozos.append([[[round(x, 3), round(y, 3)] for x, y in r.coords] for r in [p.exterior, *p.interiors]])
    return {'caja': [x0, y0, x1, y1], 'polys': trozos}


out = {'paises': {}, 'ciudades': {}, 'parches': {}}
for k, (a3, cap, la, lo) in CAP.items():
    g = next(g for a, n, g in A0 if a == a3)
    r = {'capital': cap, 'pos': [lo, la], **mira(la, lo)}
    ga = transform(g, lambda c: np.c_[c[:, 0] + 180, -c[:, 1]])
    r['pct_tierra'] = round(100 * km2(ga.intersection(TIERRA2)) / km2(g), 1)
    cae = {}
    for a, n, h in A0:
        for sh in (0, 360):
            hh = translate(h, sh) if sh else h
            if hh.intersects(ga):
                cae[nom(n)] = cae.get(nom(n), 0) + km2(hh.intersection(ga))
    r['cae_en'] = [[n, round(v)] for n, v in sorted(cae.items(), key=lambda z: -z[1]) if v > 50]
    out['paises'][k] = r
    # primer plano de la llegada: la antípoda y la costa más cercana, con margen
    x, y = r['anti']
    xs, ys = [x], [y]
    if not r['tierra']:
        xs.append(r['costa']['pos'][0]); ys.append(r['costa']['pos'][1])
    m = 3.5
    out['parches'][k] = parche(min(xs) - m, max(-85, min(ys) - m), max(xs) + m, min(85, max(ys) + m))
    print(k, cap, 'TIERRA ' + r['en'] if r['tierra'] else f"agua, {r['costa']['km']} km de {r['costa']['pais']}", f"{r['pct_tierra']}%")
for k, lista in G.get('ciudades', {}).items():
    for c, (la, lo) in lista.items():
        r = {'pos': [lo, la], **mira(la, lo)}
        out['ciudades'][f'{k}:{c}'] = r
        print(' ', k, c, 'TIERRA ' + r['en'] + ' / ' + str(r['prov']) if r['tierra'] else f"agua, {r['costa']['km']} km")
json.dump(out, open(os.path.join(PROY, 'antipodas.json'), 'w'), ensure_ascii=False, indent=1)
