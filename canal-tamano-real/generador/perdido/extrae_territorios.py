"""Construye los territorios que perdió México (contornos aproximados) a partir de Natural Earth admin-1.
Uso: python -I perdido/extrae_territorios.py ne_10m_admin_1_states_provinces.parquet perdido/territorios.geojson
(Natural Earth 1:10m admin-1, dominio público; necesita shapely, numpy y pyarrow)
"""
import sys, json, math
import numpy as np
import pyarrow.parquet as pq
from shapely import wkb, transform
from shapely.geometry import Polygon, MultiPolygon, mapping
from shapely.geometry.polygon import orient
from shapely.ops import unary_union

src, dst = sys.argv[1], sys.argv[2]
t = pq.read_table(src, columns=['name', 'adm0_a3', 'iso_3166_2', 'geometry']).to_pylist()
G = lambda pred: unary_union([wkb.loads(r['geometry']) for r in t if pred(r)])
est = lambda iso: G(lambda r: r['iso_3166_2'] == iso)

R = 6371.0072  # radio auténtico (km)
def km2(g):  # área en km² con la proyección cilíndrica de Lambert (equivalente en la esfera)
    return transform(g, lambda c: np.c_[np.radians(c[:, 0]) * R, np.sin(np.radians(c[:, 1])) * R]).area

UT, NV, AZ, NM, CA, TX = (est('US-' + s) for s in ('UT', 'NV', 'AZ', 'NM', 'CA', 'TX'))
CO, WY, KS, OK = (est('US-' + s) for s in ('CO', 'WY', 'KS', 'OK'))
MEX = G(lambda r: r['adm0_a3'] == 'MEX' and not r['iso_3166_2'].startswith('MX-X'))
CAM = G(lambda r: r['adm0_a3'] in ('GTM', 'SLV', 'HND', 'NIC', 'CRI'))
CLP0 = G(lambda r: r['adm0_a3'] == 'CLP')
# el contorno de 1:10m es un pentágono: se redondea (apertura con radio ~0,9 km) para que parezca un atolón
CLP0 = CLP0.buffer(-0.008, quad_segs=24).buffer(0.008, quad_segs=24)
# Clipperton: anillo de tierra de 1,7 km² alrededor de la laguna
lo, hi = 0.0, 0.02
for _ in range(40):
    m = (lo + hi) / 2
    if km2(CLP0.difference(CLP0.buffer(-m))) < 1.7: lo = m
    else: hi = m
CLP = CLP0.difference(CLP0.buffer(-lo))

# La Mesilla (1853): Arizona al sur del río Gila y la franja sur de Nuevo México.
gila = [(-114.62, 32.73), (-114.15, 32.70), (-113.55, 32.80), (-112.95, 32.92), (-112.72, 32.96), (-112.62, 33.22),
        (-112.55, 33.36), (-112.30, 33.38), (-111.75, 33.10), (-111.39, 33.03), (-111.00, 33.05), (-110.77, 32.99),
        (-110.50, 33.17), (-110.12, 33.13), (-109.71, 32.84), (-109.30, 32.75), (-109.05, 32.72)]
# en Nuevo México: el «bootheel» y una cuña que se estrecha hasta el río Bravo (contorno aproximado)
nm_linea = [(-109.05, 32.05)]
bravo = [(-106.53, 31.78)]
P_mes = Polygon([(-114.95, 32.73)] + gila + nm_linea + bravo + [(-106.53, 31.0), (-115.2, 31.0)])
MES = (AZ.union(NM)).intersection(P_mes)

# Lo que México perdió frente a EE. UU. (1836-1853): seis estados completos más trozos de Colorado,
# Wyoming, Kansas y Oklahoma (al sur del río Arkansas y al oeste del meridiano 100, y al oeste de 106°20' hasta 42° N).
arkansas = [(-106.30, 39.25), (-106.00, 38.53), (-105.24, 38.44), (-104.61, 38.26), (-103.54, 37.98),
            (-102.62, 38.09), (-102.04, 38.00), (-100.87, 37.97), (-100.00, 37.75)]
P_lost = Polygon([(-125, 42), (-106.30, 42)] + arkansas + [(-100.0, 30), (-125, 30)])
TROZOS = unary_union([CO, WY, KS, OK]).intersection(P_lost)
PER = unary_union([UT, NV, AZ, NM, CA, TX, TROZOS])
IMP = unary_union([MEX, PER, CAM])

feats = []
def add(code, name, g, area_oficial):
    g2 = g.simplify(0.01, preserve_topology=True) if km2(g) > 50 else g
    # d3-geo quiere el anillo exterior en sentido horario (si no, toma el polígono como «todo el mundo menos esto»)
    g2 = MultiPolygon([orient(q, sign=-1.0) for q in (g2.geoms if g2.geom_type == 'MultiPolygon' else [g2])])
    calc = km2(g)
    print(f'{code:4} {name:32} oficial {area_oficial:>12,.1f}  calculada {calc:>12,.1f}  ({calc / area_oficial - 1:+.1%})')
    def rnd(c):
        if isinstance(c, (list, tuple)) and c and isinstance(c[0], (int, float)):
            return [round(c[0], 4), round(c[1], 4)]
        return [rnd(x) for x in c]
    gm = mapping(g2)
    feats.append({'type': 'Feature', 'properties': {'code': code, 'name': name},
                  'geometry': {'type': gm['type'], 'coordinates': rnd(json.loads(json.dumps(gm['coordinates'])))}})

add('cli', 'Isla Clipperton', CLP, 1.7)
add('mes', 'La Mesilla', MES, 76845)
add('ut', 'Utah', UT, 219882)
add('nv', 'Nevada', NV, 286380)
add('az', 'Arizona', AZ, 295234)
add('nm', 'Nuevo México', NM, 314917)
add('cam', 'Centroamérica', CAM, 423895)
add('cal', 'California', CA, 423970)
add('tx', 'Texas', TX, 695662)
add('per', 'Todo lo que perdió con EE. UU.', PER, 2378539)
add('mx', 'México hoy', MEX, 1964375)
add('imp', 'México en 1822', IMP, 1964375 + 2378539 + 423895)
print('trozos de CO/WY/KS/OK', round(km2(TROZOS)))
json.dump({'type': 'FeatureCollection', 'features': feats}, open(dst, 'w'), ensure_ascii=False, separators=(',', ':'))
