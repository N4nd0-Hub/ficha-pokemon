# ================================================================== arte nova (arte-pecas.cjs + arte-mundo.cjs): troca o desenho e
# mantém a base ocupada e a porta de cada nome, para nenhum caminho mudar
import subprocess as _sp, tempfile as _tf, shutil as _sh
_d = _tf.mkdtemp(); _sp.run(["node", os.path.join(os.path.dirname(__file__), "arte-mundo.cjs"), _d], check=True)
# o Chalé fica com as construções de sempre: as que só ele tem não mudam, e as que dividia com as cidades ganham um nome próprio (c_)
_chale = ("creche", "vila", "celeiro1")
for _n in ("forja", "moinho", "farol", "celeiro0"): S["c_" + _n] = dict(S[_n])
for _n, _o in json.load(open(_d + "/lista.json")).items():
    if _n in _chale: continue
    _im = Image.frombytes("RGBA", (_o["w"], _o["h"]), open(f"{_d}/{_n}.rgba", "rb").read()); _bb = _im.getchannel("A").point(lambda v: 255 if v else 0).getbbox(); _v = S.get(_n) or dict(fw=_o["novo"][0], fd=_o["novo"][1])
    _k = {k: v for k, v in _v.items() if k not in ("im", "ax", "ay", "lit", "smoke", "lamp")}; _k.update(_o["ex"] or {})
    if _o["lamp"]: _k["lamp"] = _o["lamp"]
    elif _o["lit"] and "light" not in _k: _k["lit"] = _o["lit"]
    if _o["smoke"]: _k["smoke"] = _o["smoke"]
    S[_n] = dict(im=_im.crop(_bb), ax=_o["ax"] - _bb[0], ay=_o["ay"] - _bb[1], **_k)
_sh.rmtree(_d)
