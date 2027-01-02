# ================================================================== Equipe Balance: estandarte de parede. As outras peças são em volume: arte/balanca.cjs
BPED = P("#6a6884", "#504e68", "#3c3a52", "#2c2a3e", "#1f1d2e", "#100e1a"); BOUR = P("#ffe9a0", "#e4b850", "#b08434", "#775424", "#40291a", "#1e1210"); BFER = P("#b4bccc", "#848ca4", "#5c6480", "#40465e", "#2a2e42", "#12141f"); BROX = P("#f4dcff", "#c88cff", "#8c4ce0", "#5a2ca4", "#341a68", "#1a0c38"); BVIN = P("#b84c60", "#8a2c44", "#641e36", "#461628", "#2c0e1c", "#16060e")
def prumoB(c, x, y, k=1.):
    """o prumo: travessão, fio e peso"""
    a = int(13 * k); c.box(x - a, y, x + a, y + 1, BOUR[1]); c.box(x - a, y + 2, x + a, y + 2, BOUR[3]); c.box(x, y - 3, x, y + int(12 * k), BOUR[1]); c.box(x + 1, y - 3, x + 1, y + int(12 * k), BOUR[3])
    Y = y + int(12 * k); h = int(15 * k); m = c.mask([(x - 4 * k, Y), (x + 5 * k, Y), (x + 5 * k, Y + h * .4), (x + .5, Y + h), (x - 4 * k, Y + h * .4)]); c.idx(m, np.digitize(c.xx, [x - 1, x + 2, x + 4]), BOUR)
    for s, d in ((-1, 3), (1, 8)): X = x + s * a; c.box(X, y + 2, X, y + d * k + 3, BOUR[2]); c.box(X - 3 * k, y + d * k + 4, X + 3 * k, y + d * k + 5, BOUR[1]); c.box(X - 2 * k, y + d * k + 6, X + 2 * k, y + d * k + 6, BOUR[3])
def estand():
    c = C(40, 78); b = 72; c.box(5, b - 68, 35, b - 65, BOUR[1]); c.box(5, b - 65, 35, b - 65, BOUR[3]); c.box(8, b - 64, 32, b - 14, BVIN[2]); c.box(8, b - 64, 11, b - 14, BVIN[1]); c.box(29, b - 64, 32, b - 14, BVIN[3]); [c.poly([(x, b - 13), (x + 7, b - 13), (x + 3, b - 5)], BVIN[2]) for x in (8, 16, 24)]; prumoB(c, 20, b - 52, .7); return c
put("bal_estandarte", estand(), 1, 1, None, ring=BPED[5], wall=1)
