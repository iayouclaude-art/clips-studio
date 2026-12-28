import json, sys
C = "Comedic cartoon character, natural and human, not robotic."
V = {
 'n': {'ref': 'narrador_qwen', 'lang': 'es'},
 'cu': {'diseno': f"Cuban man from Havana with a strong Cuban Caribbean Spanish accent, speaks fast. Male voice, medium pitch, nostalgic and funny, sighing, not shouting. {C}", 'tono': [95, 190]},
 'pr': {'diseno': f"Puerto Rican man from San Juan with a strong Puerto Rican Spanish accent. Male voice, medium pitch, shocked and funny, shivering from the cold, not shouting. {C}", 'tono': [95, 190]},
 've': {'diseno': f"Venezuelan man from Caracas with a strong caraqueño Venezuelan Spanish accent. Male voice, excited and cocky, laughing, not shouting. {C}", 'tono': [95, 190]},
 'do': {'diseno': f"Young Dominican woman from Santo Domingo with a strong Dominican Spanish accent, speaks fast. Female voice, dramatic and exasperated, funny, not shouting. {C}", 'tono': [170, 380]},
 'mx': {'diseno': f"Mexican man in his forties from Mexico City with a strong chilango accent. Male voice, medium pitch, surprised and funny, not shouting. {C}", 'tono': [100, 190]},
 'sv': {'diseno': f"Salvadoran man from San Salvador with a strong Salvadoran Spanish accent. Male voice, medium pitch, disappointed and funny, not shouting. {C}", 'tono': [95, 190]},
 'ni': {'diseno': f"Nicaraguan man from Managua with a strong Nicaraguan Spanish accent. Male voice, amazed and excited, laughing, not shouting. {C}", 'tono': [95, 190]},
 'cr': {'diseno': f"Young Costa Rican woman from San José with a Costa Rican Spanish accent. Female voice, cheerful but tired, laughing at herself. {C}", 'tono': [170, 380]},
 'ec': {'diseno': f"Young Ecuadorian woman from Quito with a strong quiteño Ecuadorian Spanish accent. Female voice, amazed and funny. {C}", 'tono': [170, 380]},
 'pe': {'diseno': f"Peruvian man from Lima with a limeño Peruvian Spanish accent. Male voice, not shouting, excited and hungry, friendly. {C}", 'tono': [95, 190]},
 'bo': {'diseno': f"Bolivian woman from La Paz with an Andean Bolivian Spanish accent. Female voice, ironic and funny, slightly disappointed. {C}", 'tono': [170, 380]},
 'py': {'diseno': f"Paraguayan man from Asunción with a strong Paraguayan Spanish accent. Male voice, not shouting, relaxed and proud, laughing. {C}", 'tono': [95, 190]},
 'ar': {'diseno': f"Argentine man from Buenos Aires with a strong porteño rioplatense accent. Low-pitched male voice, not shouting, confused and dramatic, gesturing. {C}", 'tono': [95, 190]},
 'uy': {'diseno': f"Uruguayan man from Montevideo with a strong rioplatense Uruguayan accent. Low-pitched male voice, not shouting, relaxed and freezing cold. {C}", 'tono': [95, 190]},
 'cl': {'diseno': f"Chilean man from Santiago with a strong Chilean accent, speaks fast. Low-pitched male voice, not shouting, happy and proud. {C}", 'tono': [95, 190]},
 'es': {'diseno': f"Spanish man in his forties from Madrid with a strong Castilian Spanish accent from Spain. Deep, low-pitched male voice. Delighted and cheerful, not shouting. {C}", 'tono': [95, 190]},
}
for v in V.values(): v.setdefault('lang', 'es')

S = []
def s(q, texto, *acc, pre=0):
    d = {'id': f"s{len(S)+1:02d}", 'q': q, 'texto': texto, 'acc': list(acc)}
    if pre: d['pre'] = pre
    S.append(d)
    return d['id']

# ---------------- gancho
s('n', "Te sientas en la playa, miras al horizonte… y te preguntas: ¿qué país hay justo enfrente?",
  {'a': 'titulo', 'en': '^', 'en2': 'enfrente', 'hasta': '$'})
s('n', "En el mapa parece fácil. Desde Chile, enfrente está Australia… ¿verdad?",
  {'a': 'mapa', 'k': 'vina', 'en': '^', 'hasta': '$', 'duda': True})
s('n', "Pues no. Si miras de frente y sigues en línea recta… desde Chile llegas a JAPÓN.",
  {'a': 'adelanto', 'k': 'vina', 'a0': 15700, 'en': 'Si', 'en2': 'JAPÓN', 'hasta': '$', 'txt': 'CHILE → ¡JAPÓN!'})
s('n', "Lo probamos en las playas de los veinte países que hablan español… y Puerto Rico.",
  {'a': 'banderas', 'en': '^', 'hasta': '$'})
s('n', "Una pasa a treinta y cuatro kilómetros de Hawái… sin tocarla.",
  {'a': 'adelanto', 'k': 'vallarta', 'a0': 4850, 'b': 5700, 'en': '^', 'en2': 'tocarla', 'hasta': '$', 'txt': '¡A 34 KM DE HAWÁI!'})
s('n', "Otra mira directo a África.",
  {'a': 'adelanto', 'k': 'puntacana', 'a0': 4500, 'en': '^', 'en2': 'África', 'hasta': '$', 'txt': '¡DIRECTO A ÁFRICA!'})
s('n', "Y una playa de México mira más lejos que ninguna: más de media vuelta al mundo… sin tocar tierra.",
  {'a': 'adelanto', 'k': 'acapulco', 'a0': 2500, 'b': 19000, 'en': '^', 'en2': 'tierra', 'hasta': '$', 'txt': '¿CUÁL SERÁ?', 'lejos': True})
s('n', "Antes de empezar: escribe en los comentarios qué crees que hay enfrente de tu playa.",
  {'a': 'comenta', 'en': '^', 'hasta': '$'})
# ---------------- la regla
s('n', "La regla: te paras en la orilla, miras de frente al mar… y sigues en línea recta, sin girar nunca.",
  {'a': 'regla', 'en': '^', 'en2': 'recta', 'hasta': '$'})
s('n', "Pero cuidado: en un mapa plano, la línea recta no es la que parece.",
  {'a': 'mapa', 'k': 'vina', 'en': '^', 'hasta': 's11$', 'en2': None})
s('n', "Como la Tierra es redonda, si vas siempre de frente, en el mapa tu camino se curva… aunque tú no gires nunca.",
  {'a': 'curva', 'en': 'curva'})
s('n', "En el globo se ve clarísimo: la línea es recta de verdad. ¡Empezamos!",
  {'a': 'adelanto', 'k': 'vina', 'a0': 0, 'b': 9000, 'en': '^', 'en2': 'verdad', 'hasta': '$', 'txt': 'LÍNEA RECTA', 'lejos': True})
# ---------------- el Caribe
s('n', "Primero, el Caribe, donde todo está cerquita.",
  {'a': 'zona', 'ks': ['malecon', 'cancun', 'cartagena', 'puertoviejo', 'stodomingo', 'roatan'], 'en': '^'})
s('n', "Desde el Malecón de La Habana, enfrente tienes Estados Unidos: rozas los Cayos de Florida… y llegas a Florida, a setecientos setenta kilómetros.",
  {'a': 'viaje', 'k': 'malecon', 'en': 'Malecón', 'en2': 'llegas', 'marcas': [{'en': 'rozas', 'km': 175}]})
s('cu', "¡Asere, tan cerquita… y tan lejos!")
s('n', "Desde Cancún, Cuba… pero no la punta que tienes al lado: la línea pasa por debajo y llega al otro extremo, a mil kilómetros.",
  {'a': 'viaje', 'k': 'cancun', 'en': '^', 'en2': 'otro'})
s('n', "Desde Cartagena, Nicaragua. Desde el Caribe de Costa Rica, Jamaica. Desde Santo Domingo, Venezuela. Y desde Honduras… Florida.",
  {'a': 'racha', 'items': [{'k': 'cartagena', 'en': 'Cartagena', 'en2': 'Nicaragua'}, {'k': 'puertoviejo', 'en': 'Caribe', 'en2': 'Jamaica'},
                          {'k': 'stodomingo', 'en': 'Santo', 'en2': 'Venezuela'}, {'k': 'roatan', 'en': 'Honduras', 'en2': 'Florida'}]})
s('n', "Fácil, ¿no? Pues salimos del Caribe… y empiezan las sorpresas.",
  {'a': 'gancho', 'en': 'salimos', 'hasta': '$', 'txt': 'AHORA SÍ', 'sub': 'EMPIEZAN LAS SORPRESAS'})
# ---------------- sorpresas del Atlántico
s('n', "Desde San Juan de Puerto Rico miras al norte… pasas a veintitrés kilómetros de las Bermudas…")
s('n', "…y no paras hasta CANADÁ. Casi tres mil kilómetros.",
  {'a': 'viaje', 'k': 'sanjuan', 'en': 's19^', 'en2': 'CANADÁ', 'marcas': [{'en': 's19:Bermudas', 'km': 1540}]})
s('pr', "¿Canadá? ¡Wepa! ¡Pero qué frío, mano!")
s('n', "Venezuela hace algo todavía más loco. Desde La Guaira, la línea se cuela por un hueco entre Puerto Rico y República Dominicana… a dieciséis kilómetros de la costa…")
s('n', "…y llega hasta NUEVA YORK.",
  {'a': 'viaje', 'k': 'laguaira', 'en': 's22:Desde', 'en2': 'NUEVA', 'marcas': [{'en': 's22:hueco', 'km': 900}]})
s('ve', "¡Epa, chamo! ¡Directo a Nueva York y sin pasaporte!")
s('n', "Y desde Punta Cana, en República Dominicana, la cosa se pone tensa. Pasas a siete kilómetros de Puerto Rico…")
s('n', "…a un kilómetro de un islote de Anguila… a treinta y cinco de Cabo Verde…")
s('n', "…y llegas a ÁFRICA. Senegal, a cinco mil quinientos kilómetros.",
  {'a': 'viaje', 'k': 'puntacana', 'en': 's25:Punta', 'en2': 'ÁFRICA',
   'marcas': [{'en': 's25:Pasas', 'km': 130}, {'en': 's26:Anguila', 'km': 520}, {'en': 's26:Cabo', 'km': 4655}]})
s('do', "¡Ay, mi madre! ¡Yo nada más quería ver el mar, loco!")
s('n', "Si alguna ya te sorprendió, dale like… porque lo del Pacífico es otra cosa.",
  {'a': 'like', 'en': '^', 'hasta': '$'})
# ---------------- el Pacífico de México y Centroamérica
s('n', "Cambiamos de océano. Desde Rosarito, en Baja California, el mapa dice que enfrente está Japón.")
s('n', "Pero en línea recta rozas un atolón de Kiribati, a menos de un kilómetro… y llegas a Vanuatu. Casi diez mil kilómetros.",
  {'a': 'viaje', 'k': 'rosarito', 'en': 's30:Desde', 'en2': 'Vanuatu', 'mapa': 'JAPÓN', 'tmapa': 's30:mapa', 'marcas': [{'en': 'atolón', 'km': 5445}]})
s('n', "Desde Puerto Vallarta, el mapa dice Hawái. Y casi: pasas a treinta y cuatro kilómetros de Hawái… sin tocarla.")
s('mx', "¿Treinta y cuatro kilómetros? ¡No manches! ¡Ya traía mi collar de flores!")
s('n', "Sigues… y llegas a Nueva Guinea, a doce mil seiscientos kilómetros.",
  {'a': 'viaje', 'k': 'vallarta', 'en': 's32^', 'en2': 'Nueva', 'mapa': 'HAWÁI', 'tmapa': 's32:mapa', 'marcas': [{'en': 's32:pasas', 'km': 5260}, {'en': 's33^', 'km': 5290}]})
s('n', "Guatemala y El Salvador miran al sur… y no hay nada hasta la ANTÁRTIDA. Casi doce mil kilómetros.",
  {'a': 'racha', 'lejos': True, 'items': [{'k': 'monterrico', 'en': 'Guatemala', 'en2': 'ANTÁRTIDA'}, {'k': 'libertad', 'en': 'Salvador', 'en2': 'ANTÁRTIDA'}], 'hasta': 's36$'})
s('n', "El Salvador pasa a veintiocho kilómetros de las Galápagos… y ni así.",
  {'a': 'foco', 'k': 'libertad', 'roce': 0, 'en': 'veintiocho', 'hasta': '$', 'txt': '¡A 28 KM DE GALÁPAGOS!'})
s('sv', "¡Puchica! ¡Y yo que me traje el traje de baño!")
s('n', "Nicaragua es otra locura: pasa por debajo de Nueva Zelanda… por debajo de Tasmania…")
s('n', "…y llega a Australia. Dieciséis mil trescientos kilómetros.",
  {'a': 'viaje', 'k': 'sanjuansur', 'en': 's38^', 'en2': 'Australia', 'marcas': [{'en': 's38:Zelanda', 'km': 12235}, {'en': 's38:Tasmania', 'km': 13900}]})
s('ni', "¡Dale pues! ¡Australia, chocho!")
s('n', "Costa Rica, desde Tamarindo, mira a las Islas Salomón. Y Panamá… mira directo a Colombia.",
  {'a': 'racha', 'lejos': True, 'items': [{'k': 'tamarindo', 'en': 'Tamarindo', 'en2': 'Salomón'}, {'k': 'panama', 'en': 'Panamá', 'en2': 'Colombia'}]})
s('cr', "¡Pura vida… pero qué viaje más largo!")
s('n', "Y ahora, Sudamérica. Aquí hay una playa que mira a casi diecinueve mil kilómetros.",
  {'a': 'gancho', 'en': 'Aquí', 'hasta': '$', 'txt': '¡19.000 KM!', 'sub': '¿QUÉ PLAYA SERÁ?'})
# ---------------- Sudamérica
s('n', "Desde Montañita, en Ecuador, cruzas todo el Pacífico… rozas un atolón de Samoa Americana… y llegas a Papúa Nueva Guinea. Casi catorce mil kilómetros.",
  {'a': 'viaje', 'k': 'montanita', 'en': '^', 'en2': 'Papúa', 'marcas': [{'en': 'atolón', 'km': 9680}]})
s('ec', "¡Chuta, ñaño! ¡Qué lejote!")
s('n', "Perú sorprende. Desde Máncora no miras a Asia… miras a MÉXICO: cuatro mil trescientos kilómetros, hasta Los Cabos.",
  {'a': 'viaje', 'k': 'mancora', 'en': '^', 'en2': 'MÉXICO'})
s('pe', "¿México? ¡Asu mare, causa! ¡Vamos por unos tacos!")
s('n', "Pero desde Lima, la línea va al suroeste… hasta Nueva Zelanda.",
  {'a': 'viaje', 'k': 'miraflores', 'en': '^', 'en2': 'Nueva'})
s('n', "¿Y Bolivia? Bolivia no tiene mar… pero tiene una playa. En Perú. Perú le cedió un trocito de costa cerca de Ilo: se llama Boliviamar.",
  {'a': 'pin', 'k': 'boliviamar', 'en': 'playa', 'hasta': '$', 'txt': 'BOLIVIAMAR'})
s('n', "Y desde Boliviamar… doce mil quinientos kilómetros… Australia.",
  {'a': 'viaje', 'k': 'boliviamar', 'en': '^', 'en2': 'Australia', 'marcas': [{'en': 'kilómetros', 'km': 10725}]})
s('bo', "¡Por fin tengo playa… y me sale Australia!")
s('n', "¿Y Paraguay?", {'a': 'pais', 'p': 'py', 'en': '^', 'hasta': 's53$', 'txt': 'SIN MAR'})
s('py', "¡Nosotros miramos al río, nomás, y bien contentos!")
s('n', "Del otro lado, desde Mar del Plata, el mapa dice Australia… pero en línea recta llegas a SUDÁFRICA. Seis mil setecientos kilómetros.",
  {'a': 'viaje', 'k': 'mardelplata', 'en': 'Mar', 'en2': 'SUDÁFRICA', 'mapa': 'AUSTRALIA', 'tmapa': 'mapa'})
s('ar', "¿Sudáfrica? ¡Mirá vos! ¡Y yo buscando canguros, che!")
s('n', "Y desde Punta del Este, en Uruguay, lo primero que encuentras… es la ANTÁRTIDA.",
  {'a': 'viaje', 'k': 'puntadeleste', 'en': '^', 'en2': 'ANTÁRTIDA'})
s('uy', "¡Ta, bo! ¡Pasame el termo, que hace un frío!")
s('n', "Ahora, Chile. Desde Arica, la línea pasa entre los atolones de la Polinesia… sin tocar ni uno…")
s('n', "…dieciocho mil setecientos kilómetros… y llega a Filipinas. Récord… por ahora.",
  {'a': 'viaje', 'k': 'arica', 'en': 's58^', 'en2': 'Filipinas', 'marcas': [{'en': 's58:tocar', 'km': 7875}, {'en': 'dieciocho', 'km': 14835}]})
s('n', "Y desde Viña del Mar, lo que te prometí: el mapa dice Australia… pero la línea recta sube, y sube…")
s('n', "…y llega a JAPÓN. Casi diecisiete mil kilómetros.",
  {'a': 'viaje', 'k': 'vina', 'en': 's60:Desde', 'en2': 'JAPÓN', 'mapa': 'AUSTRALIA', 'tmapa': 's60:mapa'})
s('cl', "¿Japón? ¡Cachai! ¡Sushi todos los días, po!")
# ---------------- España y Guinea Ecuatorial
s('n', "Cruzamos a España. Muchas de sus playas miran a África: desde Barcelona y Benidorm, Argelia. Desde Marbella, Marruecos.")
s('n', "Desde San Sebastián, Francia. Y desde A Coruña… Irlanda.",
  {'a': 'racha', 'items': [{'k': 'barcelona', 'en': 's63:Barcelona', 'en2': 's63:Argelia'}, {'k': 'benidorm', 'en': 's63:Benidorm', 'en2': 's63:Argelia'},
                          {'k': 'marbella', 'en': 's63:Marbella', 'en2': 's63:Marruecos'}, {'k': 'sansebastian', 'en': 'San', 'en2': 'Francia'},
                          {'k': 'coruna', 'en': 'Coruña', 'en2': 'Irlanda'}], 'hasta': 's65$'})
s('es', "¡Hombre! ¡Pues me voy a Irlanda a tomarme una pinta!")
s('n', "Y Guinea Ecuatorial gana el premio a la más cerquita: desde Malabo, Camerún está a solo ochenta y cinco kilómetros.",
  {'a': 'viaje', 'k': 'malabo', 'en': 'Malabo', 'en2': 'ochenta'})
# ---------------- el final: Acapulco
s('n', "Y falta una. La playa que mira más lejos de todas… Acapulco.",
  {'a': 'pin', 'k': 'acapulco', 'en': 'Acapulco', 'hasta': '$', 'txt': 'ACAPULCO', 'oscuro': 'falta'})
s('n', "Miras al mar… y la línea baja por todo el Pacífico. Pasa a dos kilómetros de un atolón perdido, en las islas Pitcairn… y sigue.")
s('n', "Pasa por debajo de Nueva Zelanda… por debajo de Australia… cruza el punto exacto del otro lado de la Tierra… y sube por todo el océano Índico…")
s('n', "Veinticuatro mil ochocientos kilómetros después… más de media vuelta al mundo… llega a OMÁN.",
  {'a': 'viaje', 'k': 'acapulco', 'en': 's68^', 'en2': 'OMÁN',
   'marcas': [{'en': 's68:Pasa', 'km': 5345}, {'en': 's69:Zelanda', 'km': 10600}, {'en': 's69:Australia', 'km': 13600},
              {'en': 's69:lado', 'km': 20015, 'antipoda': True}, {'en': 's69:Índico', 'km': 21500}, {'en': 'Veinticuatro', 'km': 23400}]})
s('mx', "¿Omán? ¿Y eso dónde queda, compadre?")
s('n', "De todas las que probamos, ninguna mira tan lejos.")
s('n', "El ranking final: Acapulco, Arica, Viña del Mar, Nicaragua y Ecuador.",
  {'a': 'ranking', 'ks': ['acapulco', 'arica', 'vina', 'sanjuansur', 'montanita'], 'en': 'ranking', 'hasta': '$'})
s('n', "¿Y desde tu playa? Escríbeme en los comentarios desde dónde miras al mar… y te digo qué tienes enfrente.",
  {'a': 'final', 'en': '^', 'hasta': '$'})
s('n', "Suscríbete… que el próximo lo hacemos desde tu playa.",
  {'a': 'suscribe', 'en': '^', 'hasta': '$'})

# los «marcas» con «sNN:palabra» y los «en/en2» de otro segmento se resuelven en prepara.js
CAP = {'s01': 'Si miras al mar desde tu país… ¿qué hay enfrente?', 's09': 'La regla (y por qué el mapa engaña)', 's13': 'El Caribe: todo cerquita',
       's19': 'Puerto Rico, Venezuela y Punta Cana: las sorpresas', 's30': 'El Pacífico: casi Hawái', 's44': 'Sudamérica: de Ecuador a Mar del Plata',
       's57': 'Chile: Filipinas y Japón', 's62': 'España y Guinea Ecuatorial', 's66': 'La playa que mira más lejos', 's72': 'El ranking final'}
G = {'titulo': '¿Qué hay ENFRENTE de la playa de tu país? (no es lo que crees)', 'voces_qwen': V, 'segmentos': S, 'capitulos': CAP}
# aire antes de los vuelos largos: la línea despega en esa pausa (prepara.js arranca el viaje «pre» segundos antes de la voz)
for i, p in {'s32': 0.5, 's38': 1.2, 's44': 0.7, 's46': 0.4, 's48': 0.9, 's50': 1.2, 's58': 0.4, 's68': 0.6, 's74': 1.4}.items():
    next(x for x in S if x['id'] == i)['pre'] = p
json.dump(G, open(sys.argv[1], 'w'), ensure_ascii=False, indent=1)
n = sum(len(x['texto']) for x in S if x['q'] == 'n'); c = sum(len(x['texto']) for x in S if x['q'] != 'n')
print(len(S), 'segmentos', n, 'letras narrador', c, 'personajes', max(len(x['texto']) for x in S), 'máx')
for x in S:
    if len(x['texto']) > 165: print('LARGO', x['id'], len(x['texto']))
