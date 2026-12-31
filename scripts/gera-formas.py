"""Gera a tabela de scripts/formas-v8.js a partir dos CSV da PokéAPI (pasta no 1º argumento: pokemon.csv, pokemon_types.csv).
Ficam de fora Megas, Primal, Gigantamax, Totem, trajes do Pikachu e formas que só existem no meio da luta."""
import csv,sys,re,os
D=sys.argv[1];ler=lambda n:list(csv.DictReader(open(os.path.join(D,n+'.csv'))))
FORA=re.compile(r'-(mega(-.*)?|primal|gmax|eternamax|totem.*|starter|ultra|cosplay|belle|phd|libre|rock-star|pop-star|.*cap|battle-bond|ash|zen|blade|busted|school|pirouette|noice|hangry|gulping|gorging|sunny|rainy|snowy|hero|stellar|terastal|.*build|.*mode|power-construct|.*-power-construct|.*-meteor|own-tempo)$')
SO=re.compile(r'^(minior|castform)-')
MANSO=re.compile(r'^(oricorio|lycanroc|pumpkaboo|gourgeist|basculin|basculegion|indeedee|meowstic|toxtricity|tatsugiri|squawkabilly|oinkologne|maushold|dudunsparce|wormadam)-')
tp={}
for r in ler('pokemon_types'):tp.setdefault(r['pokemon_id'],[]).append((int(r['slot']),int(r['type_id'])))
# ids da PokéAPI -> ordem dos tipos no site
ORD=['normal','fire','water','electric','grass','ice','fighting','poison','ground','flying','psychic','bug','rock','ghost','dragon','dark','steel','fairy']
API=[None,'normal','fighting','flying','poison','ground','rock','bug','ghost','steel','fire','water','grass','electric','psychic','ice','dragon','dark','fairy']
L=[]
for r in ler('pokemon'):
    i,n=int(r['id']),r['identifier']
    if i<10000 or FORA.search(n) or SO.search(n):continue
    m=re.search(r'-(alola|galar|hisui|paldea)(-|$)',n);rg={'alola':'A','galar':'G','hisui':'H','paldea':'P'}[m[1]] if m else 'O'
    ty=''.join('%02d'%ORD.index(API[t]) for _,t in sorted(tp[r['id']]))
    L.append(f"{i}|{n}|{r['species_id']}|{rg}|{ty}|{1 if rg!='O' or MANSO.search(n) else 0}")
print(len(L));p=os.path.join(os.path.dirname(__file__),'formas-v8.js')
if os.path.exists(p):
    t=open(p).read();t=re.sub(r'const TAB="[^"]*"','const TAB="'+' '.join(L)+'"',t);open(p,'w').write(t)
print('\n'.join(L))
