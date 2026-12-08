"""Gera lab-assets.js (sprites em base64) a partir dos pacotes baixados.
Uso: python -I tools/build_assets.py <pasta_com_os_zips_extraidos> <saida.js>
Licencas: farming sim (MIT), Pyxel (MIT), Sci-Fi Game Asset Set (CC BY 4.0, K. M. Alexander)."""
import sys, os, base64, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import tpng

Z = sys.argv[1]
OUT = sys.argv[2]
F = os.path.join(Z, 'untitled-farming-sim-main/untitled-farming-sim-main/')
S = os.path.join(Z, 'ScifiGameAssetSet-master/ScifiGameAssetSet-master/')
P = os.path.join(Z, 'pyxel-main/pyxel-main/python/pyxel/examples/assets/')


def b64(path):
    return 'data:image/png;base64,' + base64.b64encode(open(path, 'rb').read()).decode()


def png64(w, h, px):
    return 'data:image/png;base64,' + base64.b64encode(tpng.encode(w, h, px)).decode()


A = {'farmer': {}, 'farm': {}, 'sci': {}, 'urban': {}, 'drone': {}}
CH = F + 'common/assets/images/characters/farmer_0/tdfarmchar_0_'
for k, n in {'idle_d': 'idledwn_0-sheet', 'idle_u': 'idleup_0-sheet', 'idle_l': 'idlelft_0-sheet', 'idle_r': 'idlergt_0-sheet',
             'run_d': 'rundwn_0-sheet', 'run_u': 'runup_0-sheet', 'run_l': 'runlft_0-sheet', 'run_r': 'runrgt_0-Sheet-sheet'}.items():
    A['farmer'][k] = b64(CH + n + '.png')

OBJ = F + 'common/assets/images/objects/'
TL = F + 'world/world_tilemap/assets/'
A['farm']['cow'] = b64(F + 'animals/Free Cow Sprites-export.png')
for k in ['tree_0_0', 'tree_0_1', 'tree_0_2', 'tree_0_3', 'rock_0', 'rock_1', 'rock_2', 'rock_3', 'stone_0', 'stone_1', 'stone_2', 'house_0', 'house_1']:
    A['farm'][k] = b64(TL + 'tdfarmobj_' + k + '.png')
for k in ['watercan_0', 'plantedseed_0'] + ['plant_%d_%d' % (i, j) for i in range(8) for j in (1, 3, 4)]:
    A['farm'][k] = b64(OBJ + 'tdfarmobj_' + k + '.png')
for k in ['grass', 'rockypath', 'dirtwet', 'fence']:
    A['farm']['ts_' + k] = b64(TL + 'tileset_tdfarmtiles_' + k + '.png')

props = {
    'office': ['officeDeskFront', 'officeDeskBack', 'officeBench', 'officeChairFront', 'officeChairBack', 'officeChair', 'fileCabinet', 'fileCabinetOpen'],
    'hospital': ['hospitalMachine1', 'hospitalMachine2', 'hospitalScanner', 'hospitalScreen1', 'hospitalScreen2', 'hospitalGurney', 'hospitalIVPole',
                 'curtainClosed', 'curtainOpen', 'trayRoll', 'hospitalWallLight'],
    'vending': ['shippingTerminal', 'automat', 'colaMachine1', 'colaMachine2', 'atm1', 'atm2a', 'fortuneTeller', 'beerMachine'],
    'kitchen': ['fridge', 'counter', 'counterSink', 'range', 'tableWood', 'tableWhite', 'rangeHood'],
    'miscDecor': ['computer', 'computerTileted', 'plant1', 'plant2', 'plant3', 'plant4', 'plant5', 'coffeeMachine', 'coffeeKaraf', 'cupMug', 'globe',
                  'modelStarship', 'modelAstroid', 'modelLivingstone', 'picture2', 'picture4', 'picture5', 'picture6', 'picture7', 'trophey', 'wallClock',
                  'vent', 'lamp1', 'desklamp2', 'deskLamp3', 'register', 'statueCrane', 'shield', 'bowlPlant2'],
    'Crates': ['barrelBlack1', 'barrelBrown1', 'barrelSilver1', 'barrelSilver2', 'crateBlue1', 'crateBlue2', 'crateBlue3', 'crateBlue5', 'crateGreen1',
               'crateGreen2', 'crateGreen3', 'crateGreen4', 'crateTurquoise1', 'crateTurquoise3', 'crateTurquoise6', 'crateTurquoise7', 'crateTurquoise9',
               'crateYellow1', 'crateYellow3', 'crateYellow4', 'crateSteel1'],
    'Retail': ['shelfFull1', 'shelfFull2', 'shelfFull3', 'shelfFull4', 'shelfFull5', 'shelfFull6', 'shelfLeft', 'shelfEmptyRight', 'counterGlass1',
               'counterGlass2', 'counterGlassWood1', 'counterBasicBlack', 'counterBasicWhite', 'saleBanner', 'buySign', 'storeSign1', 'storeSign3',
               'storeSign5', 'storeSign8'],
    'chairs': ['chairCafeFront', 'chairCafeBack', 'stool1', 'stool3', 'chairPaddedFront', 'chairBasicBlackFront'],
    'light': ['lightLED', 'lightFlourscent', 'lightIndustrial', 'lightGlobe', 'lightBubbleShade'],
}
for d, names in props.items():
    for n in names:
        A['sci'][n] = b64(S + 'Interior/' + d + '/' + n + '.png')
for n in ['textureMetal1', 'textureMetal2', 'textureMetal3', 'textureMetal4', 'textureMetal5', 'textureMetal6', 'textureMetal7', 'textureMetal8',
          'textureTiles1', 'textureTiles2', 'textureTiles3', 'textureTiles4', 'textureWood1', 'textureWood2', 'textureWood4',
          'texturePattern2', 'texturePattern6', 'texturePattern8', 'textureHorzWall1', 'textureHorzWall2']:
    A['sci']['tx_' + n[7:]] = b64(S + 'Interior/interiorWalls/' + n + '.png')

DR = {'delivery': ('_0001s_000%d_Drone-Delivery-%s', ['Backward', 'Forward', 'Hover']),
      'camera': ('_0002s_000%d_Drone-Camera-%s', ['Backward', 'Forward', 'Hover']),
      'basic': ('_0003s_000%d_Drone-Basic-%s', ['Forward', 'Backward', 'Hover']),
      'grid': ('_0000s_000%d_Grid-Drone-%s', ['Backmaster', 'Backward', 'Hover'])}
for k, (pat, nms) in DR.items():
    for i, nm in enumerate(nms):
        A['drone'][k + '_' + str(i)] = b64(S + 'NPCs/Drones/' + (pat % (i, nm)) + '.png')

A['urban']['cat'] = b64(P + 'cat_16x16.png')
w, h, px = tpng.decode(P + 'urban_rpg.png')


def cell(x, y, n=16):
    return [row[x:x + n] for row in px[y:y + n]]


for k, (x, y) in {'pave': (144, 24), 'beige': (24, 72), 'gtile': (144, 72), 'water': (144, 120)}.items():
    A['urban'][k] = png64(16, 16, cell(x, y))

js = 'window.LQ_ASSETS=' + json.dumps(A, separators=(',', ':')) + ';\n'
open(OUT, 'w').write(js)
print('ok', len(js) // 1024, 'KB', {k: len(v) for k, v in A.items()})
