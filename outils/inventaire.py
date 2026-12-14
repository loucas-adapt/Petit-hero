"""Inventaire des assets : quels modèles et sons de la bibliothèque libre sont utilisés par le jeu.
Usage : python3 outils/inventaire.py  (écrit ASSETS.md à la racine du projet)."""
import os,re,glob,json
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIB=os.path.dirname(ROOT)
src=''.join(open(os.path.join(ROOT,f)).read() for f in ('index.html','jeu.js'))
kk=sorted(f[:-5] for f in os.listdir(os.path.join(ROOT,'kk')) if f.endswith('.json') and f not in('amb.json','sfx.json'))
used={k for k in kk if re.search(r"['\"`]"+re.escape(k)+r"['\"`]",src) or k.startswith('ch_')}
ALIAS={'bottle_A_brown':'dg_potion_brown','bottle_A_green':'dg_potion_green','floor_tile_big_spikes':'dg_spikes','torch_lit':'dg_torch','coin_stack_small':'dg_coin_stack',
 'rubble_half':'dg_rubble','wall_window_open':'dg_window','candle_lit':'dg_candle_lit','coin_stack_large':'dg_coins','wall_gated':'dg_gate','keyring':'dg_keyring',
 'Rogue':'ch_RogueNH','Rogue_Hooded':'ch_Rogue','shrine':'hw_shrine','plaque_candles':'hw_plaque'}
PACKS=[('KayKit Medieval Hexagon','kaykit-game-assets/kaykit-medieval-hexagon-pack-1.0',''),('KayKit Dungeon Remastered','kaykit-game-assets/kaykit-dungeon-remastered-1.0','dg_'),
 ('KayKit Halloween Bits','kaykit-game-assets/kaykit-halloween-bits-1.0','hw_'),('KayKit Adventurers','kaykit-game-assets/kaykit-character-pack-adventures-1.0','wp_'),
 ('KayKit Skeletons','kaykit-game-assets/kaykit-character-pack-skeletons-1.0','w_'),('Kenney 3D Platformer','kenneynl/starter-kit-3d-platformer','kn_'),
 ('Kenney City Builder','kenneynl/starter-kit-city-builder','kc_'),('Kenney FPS','kenneynl/starter-kit-fps','kf_')]
CH={'Barbarian','Knight','Mage','Rogue','Rogue_Hooded','Skeleton_Mage','Skeleton_Minion','Skeleton_Rogue','Skeleton_Warrior'}
def names(p):
    out=set()
    for f in glob.glob(os.path.join(LIB,p,'**','*'),recursive=True):
        if '/.git/' in f or '/fbx/' in f.lower() or '/obj/' in f.lower():continue
        m=re.match(r'(.+?)\.(gltf\.glb|gltf|glb)$',os.path.basename(f))
        if m:out.add(m.group(1))
    return out
L=['# Inventaire des assets','','Toutes les images du jeu sont des rendus de modèles 3D libres (KayKit de Kay Lousberg, CC0 ; Kenney, CC0) et tous les sons sont des enregistrements Kenney (licence MIT). Aucune image 2D ni aucun son fabriqué par le code.','',
   'Ce fichier est généré par `python3 outils/inventaire.py`.','']
tu=tn=0
for name,path,pre in PACKS:
    lib=sorted(names(path))
    if not lib:continue
    u=[];n=[]
    for x in lib:
        key=ALIAS.get(x) or ('ch_'+x if x in CH else pre+x)
        (u if key in used else n).append(x)
    tu+=len(u);tn+=len(n)
    L+=[f'## {name} ({len(u)} utilisés sur {len(lib)})','','**Utilisés :** '+(', '.join(u) or 'aucun'),'','**Non utilisés :** '+(', '.join(n) or 'aucun'),'']
snd=json.load(open(os.path.join(ROOT,'kk','sfx.json')))
L+=['## Sons','',f'Utilisés ({len(snd)+1}) : '+', '.join(sorted(snd))+', ambiance.','']
L.insert(6,f'**Résumé : {tu} modèles utilisés, {tn} disponibles et non utilisés.**\n')
open(os.path.join(ROOT,'ASSETS.md'),'w').write('\n'.join(L))
print(tu,'utilisés',tn,'non utilisés')
