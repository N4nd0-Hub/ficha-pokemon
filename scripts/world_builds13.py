# ================================================================== Coliseu de Helikon: fachada, estátuas (leão alado, vitória, herói), braseiros e arquibancada
MRB = P("#fffdf4", "#f6ecd6", "#e0cfb0", "#b9a283", "#87705e", "#3e2f34"); BRZ = P("#ffe9a0", "#e8b04c", "#b87a30", "#84522a", "#583422", "#2a1812"); TIL = P("#ffb48c", "#e87c54", "#c4543c", "#943a34", "#64282c", "#321418")
LAU = P("#d4f08c", "#94c858", "#5c9c44", "#3a743c", "#265434", "#12301f"); FIR = P("#fffbd0", "#ffe45c", "#ffac34", "#f06428", "#b03424"); DKA = P("#6a4a48", "#4e3438", "#3a262e", "#2a1a24", "#1c121a", "#140c14"); SND = P("#fff0c4", "#f2d894", "#dcb868", "#bc9250", "#94703e", "#4c3828")
def fcol(c, x, y0, b, w=5, r=MRB, cap=True):   # coluna estriada: x centro, y0 topo, b base
    m = (np.abs(c.xx - x) <= w) & (c.yy >= y0) & (c.yy <= b); u = (c.xx - x) / (w + .1); c.idx(m, np.digitize(u, [-.55, .15, .6]) + (((c.xx - int(x)) % 3) == 1), r)
    if cap: c.box(x - w - 3, y0, x + w + 3, y0 + 1, r[0]); c.box(x - w - 2, y0 + 2, x + w + 2, y0 + 3, r[2]); [c.ell(x + a * (w + 1), y0 + 4, 2.6, 2.6, r) for a in (-1, 1)]; c.box(x - w - 2, b - 2, x + w + 2, b, r[1]); c.box(x - w - 1, b - 4, x + w + 1, b - 3, r[3])
def rarch(c, x, b, w, h, glow=0):   # arco redondo com vão escuro
    R_ = w / 2
    for e, k in ((3, MRB[1]), (2, MRB[3]), (0, None)):
        m = ((np.abs(c.xx - x) <= R_ + e) & (c.yy > b - h + R_) & (c.yy <= b)) | (((c.xx - x) ** 2 + (c.yy - b + h - R_) ** 2) <= (R_ + e) ** 2) & (c.yy <= b - h + R_)
        if k: c.put(m, k)
        else: c.idx(m, np.clip(np.digitize((c.yy - b + h) / h + (c.xx - x) / w * .3, [.25, .5, .8]) + 0, 0, 4), DKA if not glow else [FIR[2], FIR[3], TIL[2], TIL[3], DKA[1]][::1])
    c.box(x - 1, b - h - 3, x + 1, b - h + 1, MRB[0])
def laurel(c, x, y, R_, k=LAU, n=9):   # coroa de louros
    for s in (-1, 1):
        for i in range(n):
            a = math.pi / 2 + s * (.25 + i * (2.55 / n)); px, py = x + math.cos(a) * R_, y + math.sin(a) * R_; c.line(px, py, px + math.cos(a) * 2.2 - s * math.sin(a) * -1.6, py + math.sin(a) * 2.2 - 1.8, k[1 + i % 2], 2)
def flame(c, x, b, h=16, w=6):
    for e, k in ((1., 3), (.72, 2), (.46, 1), (.24, 0)):
        t = np.clip((b - c.yy) / (h * (e * .8 + .2)), 0, 1.01); hw = w * e * np.sqrt(np.clip(np.sin(np.clip(t, 0, 1) * 2.6 + .5), 0, 1)) * (1 - t * .55); c.put((np.abs(c.xx - x - np.sin(t * 5) * 1.6) <= hw) & (t <= 1) & (c.yy <= b), FIR[k])
def pano(c, x, y, w, h, r=RED):   # estandarte com ponta e louros
    pts = [(x, y), (x + w, y), (x + w, y + h - 7), (x + w / 2, y + h), (x, y + h - 7)]; m = c.mask(pts); c.idx(m, 1 + (((c.xx - x) % 8) > 5) + (c.xx > x + w * .75), r); c.box(x - 2, y - 2, x + w + 2, y, GOLD[1]); c.box(x - 2, y + 1, x + w + 2, y + 1, GOLD[3]); c.line(x, y + h - 9, x + w / 2, y + h - 2, GOLD[1]); c.line(x + w / 2, y + h - 2, x + w, y + h - 9, GOLD[1]); laurel(c, x + w / 2, y + h * .42, w * .26, GOLD, 5)
def coliseu():
    W = 528; c = C(W + 50, 330); x0 = 14; b = 316; mid = x0 + W / 2
    # anel de trás, mais alto, curvando para os lados
    def tier(xa, xb, top, bot, n, aw, ah, sd, glow=0):
        q = C(c.w, c.h); q.quad((xa, top), (xb - xa, 0), (0, bot - top), blocks(13, 8, sd, 1), MRB); q.box(xa - 3, top - 4, xb + 3, top - 1, MRB[0]); q.box(xa - 3, top, xb + 3, top + 1, MRB[3]); q.box(xa, bot - 3, xb, bot, MRB[3])
        st = (xb - xa) / n
        for i in range(n):
            x = xa + st * (i + .5); rarch(q, x, bot - 3, aw, ah, glow and i % 2)
        for i in range(n + 1):
            x = min(max(xa + st * i, xa + 5), xb - 5); fcol(q, x, top + 3, bot - 2, 3)
        g = q.a[..., 3] > 0; u = np.abs(c.xx - mid) / (W / 2); q.a[g & (u > .82), :3] = (q.a[g & (u > .82)][:, :3] * .9).astype(np.uint8); q.a[g & (u > .93), :3] = (q.a[g & (u > .93)][:, :3] * .88).astype(np.uint8); q.ring(MRB[5]); c.over(q)
    # bandeirolas no topo
    for x in np.linspace(x0 + 40, x0 + W - 40, 9):
        if abs(x - mid) > 60: c.box(x, 26, x + 1, 62, BRZ[3]); c.poly([(x + 2, 27), (x + 17, 32), (x + 2, 38)], RED[1 if int(x) % 2 else 2]); c.dot(x, 25, GOLD[0]); c.dot(x + 1, 25, GOLD[0])
    c.ring(OUTW); tier(x0 + 30, x0 + W - 30, 62, 122, 14, 17, 40, 3); tier(x0 + 14, x0 + W - 14, 122, 212, 12, 22, 62, 5, 1); tier(x0, x0 + W, 212, b, 10, 28, 76, 7)
    # pórtico: escadaria, seis colunas, frontão com o leão
    q = C(c.w, c.h); pw = 108
    for i in range(5): q.box(mid - pw - 12 + i * 3, b - 4 * i - 3, mid + pw + 12 - i * 3, b - 4 * i, MRB[1]); q.box(mid - pw - 12 + i * 3, b - 4 * i, mid + pw + 12 - i * 3, b - 4 * i, MRB[3]); q.box(mid - pw - 12 + i * 3, b - 4 * i - 3, mid + pw + 12 - i * 3, b - 4 * i - 3, MRB[0])
    q.box(mid - pw, b - 158, mid + pw, b - 20, DKA[1]); q.quad((mid - pw, b - 158), (pw * 2, 0), (0, 138), blocks(15, 9, 9, 0), [dk(k, .72) for k in MRB])
    m = (np.abs(c.xx - mid) <= 24) & (c.yy > b - 112) & (c.yy <= b - 20); q.put((np.abs(c.xx - mid) <= 28) & (c.yy > b - 117) & (c.yy <= b - 20), BRZ[2]); q.put((np.abs(c.xx - mid) <= 27) & (c.yy > b - 116) & (c.yy <= b - 20), BRZ[4]); q.idx(m, np.digitize((c.yy - b + 112) / 92, [.3, .6, .85]), DKA)
    q.poly([(mid - 14, b - 20), (mid + 14, b - 20), (mid + 9, b - 60), (mid - 9, b - 60)], FIR[2]); q.poly([(mid - 10, b - 20), (mid + 10, b - 20), (mid + 6, b - 52), (mid - 6, b - 52)], SND[0]); q.box(mid - 9, b - 60, mid + 9, b - 58, FIR[3])
    for a in (-1, 1): pano(q, mid + a * 76 - 10, b - 142, 20, 78, RED if a < 0 else BLUE)
    for i in range(6): fcol(q, mid + (i - 2.5) * 38, b - 158, b - 20, 7)
    q.box(mid - pw - 6, b - 176, mid + pw + 6, b - 159, MRB[1]); q.box(mid - pw - 6, b - 176, mid + pw + 6, b - 175, MRB[0]); q.box(mid - pw - 6, b - 160, mid + pw + 6, b - 159, MRB[3])
    for i in range(18): x = mid - pw + 4 + i * 12.2; q.box(x, b - 172, x + 5, b - 163, GOLD[2 if i % 2 else 1]); q.box(x + 2, b - 172, x + 2, b - 163, GOLD[3])
    q.poly([(mid - pw - 10, b - 177), (mid, b - 224), (mid + pw + 10, b - 177)], TIL[2]); q.poly([(mid - pw + 6, b - 180), (mid, b - 215), (mid + pw - 6, b - 180)], MRB[2]); q.line(mid - pw - 10, b - 178, mid, b - 225, TIL[0], 3); q.line(mid, b - 225, mid + pw + 10, b - 178, TIL[1], 3); q.line(mid - pw + 6, b - 181, mid, b - 215, MRB[4]); q.box(mid - pw - 10, b - 179, mid + pw + 10, b - 177, MRB[0])
    laurel(q, mid, b - 194, 12, GOLD, 8); st_ = [(mid + math.cos(-math.pi / 2 + i * math.pi / 5) * (7 if i % 2 == 0 else 3), b - 194 + math.sin(-math.pi / 2 + i * math.pi / 5) * (7 if i % 2 == 0 else 3)) for i in range(10)]; q.poly(st_, GOLD[1])
    for a in (-1, 1): q.line(mid + a * 26, b - 183, mid + a * 62, b - 183, GOLD[2], 2); q.line(mid + a * 30, b - 188, mid + a * 48, b - 188, GOLD[2])
    for a in (-1, 0, 1): x = mid + a * (pw + 4); y = b - 178 if a else b - 225; q.ell(x, y - 5, 5, 5, GOLD); q.box(x - 4, y - 1, x + 4, y + 1, MRB[1])
    q.ring(MRB[5]); c.over(q)
    c.ring(OUTW); c.shadow([(x0, b), (x0 + W, b), (x0 + W + 30, b - 14), (x0 + W + 30, b - 90)], 80); return c, x0, b, W
_c, _x, _b, _W = coliseu(); reg("coliseu", _c, 22, 6, _x, _b + 2, door=10, dw=2, lit=[[int(264 + (i - 5.5) * 42), -118] for i in range(12) if i % 2] + [[264, -40], [264, -80]])
# ---- estátuas de mármore sobre pedestal
def pedestal(c, x, b, w, h, r=MRB, seed=2):
    c.quad((x - w / 2, b - h), (w, 0), (0, h), blocks(12, 7, seed, 0), r); c.box(x - w / 2 - 4, b - h - 5, x + w / 2 + 4, b - h, r[0]); c.box(x - w / 2 - 4, b - h + 1, x + w / 2 + 4, b - h + 1, r[4]); c.box(x - w / 2 - 3, b - 3, x + w / 2 + 3, b, r[2]); c.box(x - w * .3, b - h * .72, x + w * .3, b - h * .32, BRZ[2]); c.box(x - w * .3, b - h * .72, x + w * .3, b - h * .72, BRZ[0]); [c.box(x - w * .22, b - h * .72 + 3 + i * 3, x + w * (.22 - i * .06), b - h * .72 + 3 + i * 3, BRZ[4]) for i in range(max(1, int(h * .4 / 3) - 1))]
def asa(c, sx, sy, a, k, r, n=9):   # asa erguida: penas longas saindo do braço da asa; a = lado, k = tamanho
    wx, wy = sx + a * 22 * k, sy - 46 * k; q = C(c.w, c.h)
    for L_, w, c0, step in ((44, 7, 1, 0), (27, 6, 0, .5), (14, 5, 0, 0)):
        for i in range(n):
            t = (i + step) / n; bx, by = sx + (wx - sx) * t, sy + (wy - sy) * t ** .8; an = -.62 + t * 1.55; l = L_ * k * (.55 + .45 * t); ex, ey = bx + a * math.cos(an) * l, by - math.sin(an) * l; f = C(c.w, c.h); f.line(bx, by, ex, ey, r[c0 + (a > 0)], max(2, round(w * k))); f.ell(ex, ey, w * k / 2 + .4, w * k / 2 + .4, [r[c0 + (a > 0)]] * 5); f.line(bx, by - 1, ex, ey - 1, r[0]); f.ring(r[3 if L_ < 40 else 4]); q.over(f)
    q.line(sx, sy, wx, wy, r[2], max(3, round(8 * k))); q.line(sx - a, sy - 1, wx - a, wy - 1, r[0], max(2, round(4 * k))); q.ell(wx, wy, 5 * k, 5 * k, r); q.ring(r[5]); c.over(q)
def leao(r=MRB):   # leão alado sentado, com coroa de louros, olhando para a frente
    c = C(150, 178); b = 170; x = 74; pedestal(c, x, b, 104, 30, r)
    y = b - 36; q = C(c.w, c.h)
    for a in (-1, 1): asa(c, x + a * 14, y - 32, a, 1.12, r)
    q.line(x + 26, y - 4, x + 44, y - 8, r[2], 5); q.line(x + 44, y - 8, x + 46, y - 22, r[2], 5); q.ell(x + 46, y - 26, 5, 7, r)   # cauda
    q.ell(x - 20, y - 11, 14, 13, r); q.ell(x + 20, y - 11, 14, 13, r); q.ell(x, y - 28, 20, 26, r)
    for a in (-1, 1): q.line(x + a * 9, y - 34, x + a * 9, y - 3, r[4], 13); q.line(x + a * 9, y - 34, x + a * 9, y - 3, r[1], 11); q.line(x + a * 9 - 3, y - 32, x + a * 9 - 3, y - 4, r[0], 2); q.ell(x + a * 9, y - 3, 8, 4.5, r); [q.box(x + a * 9 + k, y - 3, x + a * 9 + k, y, r[4]) for k in (-3, 0, 3)]
    for i in range(16):   # juba
        an = i * math.pi / 8; q.ell(x + math.cos(an) * 16, y - 62 + math.sin(an) * 17, 8, 8, r)
    q.ell(x, y - 61, 17, 17, [r[2], r[3], r[3], r[4], r[4]]); [q.ell(x + a * 12, y - 74, 4.5, 5, r) for a in (-1, 1)]; q.ell(x, y - 61, 13, 13, r); q.ell(x, y - 54, 8, 6, [r[0], r[0], r[1], r[2], r[3]])
    for a in (-1, 1): q.box(x + a * 6 - 2, y - 64, x + a * 6 + 1, y - 63, r[4]); q.box(x + a * 6 - 2, y - 67, x + a * 6 + 2, y - 66, r[2]); q.line(x, y - 52, x + a * 4, y - 50, r[4])
    q.poly([(x - 4, y - 58), (x + 4, y - 58), (x, y - 54)], r[4]); q.line(x, y - 54, x, y - 52, r[4])
    for a in (-1, 1):   # louros de bronze
        for i in range(6): px, py = x + a * (3 + i * 2.6), y - 77 + i * i * .42; q.line(px, py, px + a * 4, py - 4, GOLD[1 if i % 2 else 2], 2)
    q.ell(x, y - 78, 2.6, 2.6, GOLD); q.ring(r[5]); c.over(q); c.ring(r[5]); c.eshadow(x + 6, b, 62, 7, 80); return c
reg("leao", leao(), 5, 2, 14, 172)
def vestido(q, x, y, r, w=11, h=46):   # túnica pregueada
    m = (c_ := q) and (q.yy > y - h) & (q.yy <= y) & (np.abs(q.xx - x - np.sin(q.yy * .06) * 1.5) <= 5 + (q.yy - y + h) / h * (w - 4)); q.idx(m, np.digitize((q.xx - x) / w, [-.5, .2, .6]) + ((q.xx + (q.yy // 12)) % 4 == 0), r)
def vitoria(r=MRB):   # figura alada erguendo a coroa
    c = C(110, 158); b = 150; x = 54; pedestal(c, x, b, 42, 26, r, 4); y = b - 32; q = C(c.w, c.h)
    for a in (-1, 1): asa(c, x + a * 5, y - 38, a, .86, r, 8)
    q = C(c.w, c.h); vestido(q, x, y, r, 14, 50); q.box(x - 7, y - 34, x + 7, y - 33, GOLD[2]); q.line(x - 7, y - 47, x - 15, y - 30, r[1], 5); q.line(x + 7, y - 47, x + 10, y - 78, r[2], 5); q.box(x - 2, y - 56, x + 2, y - 49, r[2]); q.ell(x, y - 61, 7, 8, r); q.ell(x, y - 67, 7, 4, [r[1], r[2], r[2], r[3], r[4]]); q.ell(x + 6, y - 66, 3.5, 3.5, r); laurel(q, x + 10, y - 86, 8, GOLD, 7); q.ell(x + 10, y - 79, 3, 3, r); q.ring(r[5]); c.over(q); c.eshadow(x + 4, b, 28, 5, 80); return c
reg("vitoria", vitoria(), 2, 1, 30, 152)
def heroi(r=MRB):   # guerreiro com lança e escudo redondo
    c = C(80, 158); b = 150; x = 40; pedestal(c, x, b, 42, 26, r, 6); y = b - 32; q = C(c.w, c.h); q.box(x + 17, y - 92, x + 18, y - 1, BRZ[2]); q.poly([(x + 14, y - 90), (x + 18, y - 102), (x + 21, y - 90)], BRZ[1])
    for a in (-1, 1): q.line(x + a * 5, y - 24, x + a * 6, y - 2, r[1 if a < 0 else 2], 7); q.box(x + a * 6 - 4, y - 14, x + a * 6 + 3, y - 4, BRZ[2]); q.box(x + a * 6 - 5, y - 3, x + a * 6 + 4, y, r[2])
    q.box(x - 10, y - 32, x + 10, y - 21, r[2]); [q.box(x + k, y - 31, x + k, y - 21, r[4]) for k in range(-8, 10, 4)]; q.ell(x, y - 43, 12, 14, r); q.box(x - 10, y - 34, x + 10, y - 32, BRZ[1]); q.line(x, y - 52, x, y - 37, r[3]); q.line(x + 10, y - 50, x + 17, y - 40, r[2], 6); q.ell(x, y - 63, 8, 9, r); q.ell(x, y - 66, 9, 8, BRZ, 0) ; q.box(x - 3, y - 64, x + 3, y - 57, r[2]); q.box(x - 4, y - 65, x + 4, y - 64, BRZ[4])
    for i in range(12): an = math.pi * (1.08 + i * .075); q.line(x + math.cos(an) * 8, y - 67 + math.sin(an) * 8, x + math.cos(an) * 14, y - 67 + math.sin(an) * 14, RED[1 + i % 2], 3)
    q.ell(x - 13, y - 34, 13, 13, BRZ); q.ell(x - 13, y - 34, 9, 9, TIL); laurel(q, x - 13, y - 34, 6, GOLD, 5); q.ring(r[5]); c.over(q); c.eshadow(x + 4, b, 28, 5, 80); return c
reg("heroi", heroi(), 2, 1, 16, 152)
# ---- peças soltas
def colG(q=0):
    c = C(44, 128); b = 122; c.box(8, b - 5, 35, b, MRB[2]); c.box(8, b - 6, 35, b - 6, MRB[0]); fcol(c, 21, b - 108, b - 7, 9); c.box(8, b - 113, 34, b - 109, MRB[1]); c.box(8, b - 113, 34, b - 113, MRB[0])
    if q: n = noise(c.h, c.w, 6, 5); c.a[c.yy < 52 + n * 22 + (c.xx - 20) * .6] = 0
    return c
put("colunaG", colG(), sh=(17, 4), ring=MRB[5]); put("colunaR", colG(1), sh=(17, 4), ring=MRB[5])
def pira():
    c = C(40, 84); b = 78; flame(c, 19, b - 40, 30, 10); [c.line(19 + a * 9, b - 34, 19 + a * 13, b, BRZ[2 if a < 0 else 3], 3) for a in (-1, 1)]; c.line(19, b - 32, 19, b - 6, BRZ[3], 3); c.box(9, b - 14, 29, b - 13, BRZ[1]); m = ((c.xx - 19) / 15) ** 2 + ((c.yy - b + 42) / 12) ** 2 < 1; m &= c.yy >= b - 42; c.idx(m, np.digitize((c.xx - 19) / 15, [-.5, .1, .6]), BRZ); c.box(3, b - 44, 35, b - 42, BRZ[0]); c.box(3, b - 41, 35, b - 41, BRZ[4]); return c
put("pira", pira(), sh=(13, 3), fire=[12, -58])
def anforaG(r=TIL):
    c = C(28, 46); b = 40; c.ell(13, b - 15, 10, 13, r); c.box(9, b - 3, 17, b, r[3]); c.box(10, b - 34, 16, b - 26, r[2]); c.box(8, b - 36, 18, b - 34, r[1]); [c.line(13 + a * 4, b - 32, 13 + a * 9, b - 25, r[2], 2) for a in (-1, 1)]; m = c.a[..., 3] > 0; c.put(m & (np.abs(c.yy - b + 15) <= 3) & (np.abs(c.xx - 13) < 9), DKA[2]); c.put(m & (c.yy == b - 15) & (c.xx % 4 < 2) & (np.abs(c.xx - 13) < 9), r[0]); return c
put("anfora", anforaG(), sh=(9, 3))
def oliveira(s):
    c = C(76, 84); b = 78; w = P("#d8c4a4", "#ac9070", "#846a50", "#604c3c", "#443430", "#241a1c"); c.line(36, b, 32, b - 22, w[2], 9); c.line(32, b - 22, 44, b - 42, w[2], 6); c.line(33, b - 20, 22, b - 40, w[1], 5); c.line(34, b - 2, 31, b - 22, w[1], 2)
    g = P("#e0ecb0", "#b4c884", "#84a068", "#5c7c54", "#405c48", "#1e3230"); q = C(c.w, c.h); rr = random.Random(s)
    for x, y, R_ in ((22, 32, 17), (50, 30, 18), (36, 20, 18), (36, 36, 16)): q.ell(x, y, R_, R_ * .82, g, 1.1, s)
    for _ in range(9): q.ell(rr.uniform(14, 58), rr.uniform(14, 42), 1.8, 2, P("#a48cc8", "#6c4c94", "#4c346c", "#342450", "#241838"))
    q.ring(g[5]); c.over(q); return c
put("oliveira0", oliveira(3), 2, 1, sh=(20, 5)); put("oliveira1", oliveira(8).flip(), 2, 1, sh=(20, 5))
def mural():   # mural dos desafios entre amigos: duas colunas, placa de bronze e espadas cruzadas
    c = C(86, 92); b = 86; c.box(4, b - 6, 80, b, MRB[2]); c.box(4, b - 7, 80, b - 7, MRB[0]); c.box(16, b - 62, 68, b - 7, BRZ[3]); c.box(18, b - 60, 66, b - 9, BRZ[1]); c.box(19, b - 59, 65, b - 10, BRZ[2]); fcol(c, 11, b - 70, b - 8, 5); fcol(c, 73, b - 70, b - 8, 5); c.poly([(2, b - 71), (42, b - 86), (82, b - 71)], MRB[1]); c.poly([(14, b - 73), (42, b - 82), (70, b - 73)], TIL[2]); c.box(2, b - 72, 82, b - 70, MRB[0])
    for a in (-1, 1): c.line(42 - a * 14, b - 22, 42 + a * 13, b - 50, "#eef2fa", 3); c.line(42 - a * 13, b - 22, 42 + a * 14, b - 50, "#98a4bc"); c.line(42 - a * 15, b - 28, 42 - a * 8, b - 21, GOLD[1], 2); c.line(42 - a * 14, b - 21, 42 - a * 18, b - 17, BRZ[4], 3)
    c.ell(42, b - 36, 6, 6, RED); c.box(36, b - 36, 48, b - 36, OUTW); c.ell(42, b - 36, 2.2, 2.2, ["#ffffff"] * 0 or P("#ffffff", "#ffffff", "#ffffff", "#d8dce8", "#a4acc0")); return c
put("mural", mural(), 3, 1, sh=(38, 5), light="w")
c = C(30, 98); pano(c, 3, 6, 22, 62, RED); c.box(1, 3, 27, 5, BRZ[1]); c.ring(OUTW); reg("panoR", c, 1, 1, 2, 98, wall=1); c = C(30, 98); pano(c, 3, 6, 22, 62, BLUE); c.box(1, 3, 27, 5, BRZ[1]); c.ring(OUTW); reg("panoB", c, 1, 1, 2, 98, wall=1)
# ---- arquibancada (3×3 casas) com gente torcendo
def bancada(s, w=72, gente=1):
    c = C(w, 94); rr = random.Random(s)
    for i in range(3):
        y = 18 + i * 22; c.box(0, y, w, y + 8, MRB[0 if i == 2 else 1]); c.box(0, y + 9, w, y + 21, MRB[3]); c.box(0, y + 9, w, y + 10, MRB[4]); [c.box(x, y + 11, x, y + 21, MRB[4]) for x in range((i * 11) % 24, w, 24)]; c.box(0, y, w, y, "#ffffff")
        if gente:
            x = 5 + (i % 2) * 6
            while x < w - 6:
                if rr.random() < .8:
                    k = rr.choice((RED, BLUE, GOLD, LAU, PURP, TIL, SEAB, PNK)); sk = rr.choice(("#ffe0c0", "#e8b48c", "#b87c54", "#8c5638")); h_ = rr.choice(("#4a2c20", "#241c28", "#c88a3c", "#e8d8a0", "#8c3c2c", "#c8ccdc")); up = rr.random() < .3; u = -2 if up else 0
                    c.box(x - 4, y - 1 + u, x + 4, y + 7, k[1]); c.box(x + 2, y - 1 + u, x + 4, y + 7, k[2]); c.ell(x, y - 6 + u, 4.6, 4.6, P(*[sk] * 5)); c.box(x - 4, y - 11 + u, x + 4, y - 8 + u, h_); c.box(x - 5, y - 9 + u, x - 4, y - 5 + u, h_); c.box(x + 4, y - 9 + u, x + 5, y - 5 + u, h_); c.dot(x - 2, y - 5 + u, "#241c28"); c.dot(x + 2, y - 5 + u, "#241c28")
                    if up: c.box(x - 7, y - 9 + u, x - 6, y + u, sk); c.box(x + 6, y - 9 + u, x + 7, y + u, sk)
                x += rr.choice((13, 14, 16))
    c.box(0, 84, w, 87, MRB[0]); c.box(0, 88, w, 93, MRB[2]); c.box(0, 93, w, 93, MRB[5]); return c
for i in range(4): reg(f"arquib{i}", bancada(20 + i), 3, 3, 0, 94)
def muro(w=24):
    c = C(w, 40); c.quad((0, 8), (w, 0), (0, 31), blocks(12, 8, 6, 0), MRB); c.box(0, 2, w, 7, MRB[0]); c.box(0, 8, w, 8, MRB[4]); c.box(0, 38, w, 39, MRB[5]); return c
reg("muroG", muro(), 1, 1, 0, 40)
def emblema():   # louros e estrela gravados na areia (8×5 casas)
    c = C(196, 124); x, y = 98, 62
    for R_, k in ((94, SND[3]), (91, SND[0]), (87, SND[3])): m = ((c.xx - x) / R_) ** 2 + ((c.yy - y) / (R_ * .62)) ** 2; c.put((m < 1) & (m > (1 - 3.2 / R_) ** 2), k)
    for s in (-1, 1):
        for i in range(11): a = math.pi / 2 + s * (.22 + i * .235); px, py = x + math.cos(a) * 58, y + math.sin(a) * 36; [c.ell(px + math.cos(a) * d_ * 7, py + math.sin(a) * d_ * 5 - 2, 6 - e_, 3.6 - e_, P(*[SND[3 if not e_ else 0]] * 5)) for d_ in (-1, 1) for e_ in (0, 1.4)]
    st_ = [(x + math.cos(-math.pi / 2 + i * math.pi / 5) * (30 if i % 2 == 0 else 12), y + math.sin(-math.pi / 2 + i * math.pi / 5) * (22 if i % 2 == 0 else 9)) for i in range(10)]; c.poly(st_, SND[3]); st_ = [(x + (a - x) * .78, y + (d - y) * .78) for a, d in st_]; c.poly(st_, SND[0]); c.line(x - 88, y, x - 40, y, SND[0], 2); c.line(x + 40, y, x + 88, y, SND[0], 2); return c
reg("emblemaG", emblema(), 8, 5, 2, 122, flat=1)
