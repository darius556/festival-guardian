# gen.py: deseneaza cardurile de text ale filmului (PNG 1920x1080) cu Inter, fara diacritice.
# Rulare: python3 video/cloud/cards/gen.py  (din radacina repo). Scrie video/cloud/cards/*.png.
# ov_* = suprapunere transparenta (lower-third stanga); full_* = cadru complet pe negru.
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H, MARGINE = 1920, 1080, 96
ALB, ROSU, CYAN = (255, 255, 255), (255, 59, 48), (50, 215, 255)
FUNDAL = (8, 10, 14)
AICI = os.path.dirname(os.path.abspath(__file__))
FONTURI = ['/System/Library/Fonts/Supplemental/Inter-{}.otf', '/usr/share/fonts/opentype/inter/Inter-{}.otf',
           os.path.join(AICI, 'Inter-{}.otf')]


def font(greutate, marime):
    for f in FONTURI:
        p = f.format(greutate)
        if os.path.exists(p):
            return ImageFont.truetype(p, marime)
    return ImageFont.truetype(os.path.join(AICI, '..', '..', '..', 'assets', 'fonts', 'InterVariable.woff2'), marime)


def linie(d, xy, bucati, f):
    """Scrie o linie din bucati (text, culoare) una dupa alta."""
    x, y = xy
    for text, culoare in bucati:
        d.text((x, y), text, font=f, fill=culoare + (255,))
        x += d.textlength(text, font=f)


def suprapunere(nume, linii, y_jos=H - 150):
    """linii = [(greutate, marime, [(text, culoare), ...]), ...], ultima linie se termina la y_jos."""
    text = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(text)
    inaltimi = [m * 1.3 for _, m, _ in linii]
    y = y_jos - sum(inaltimi)
    for (g, m, bucati), h in zip(linii, inaltimi):
        linie(d, (MARGINE, y), bucati, font(g, m))
        y += h
    umbra = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    umbra.putalpha(text.getchannel('A').point(lambda a: int(a * 0.6)))
    umbra = umbra.filter(ImageFilter.GaussianBlur(6))
    jos = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    jos.alpha_composite(umbra, (0, 2))
    jos.alpha_composite(text)
    jos.save(os.path.join(AICI, nume + '.png'))
    return jos


def complet(nume, centru, mic=None, logo=False):
    """Cadru negru cu text centrat (titlu / cifre) si optional o linie mica jos."""
    im = Image.new('RGBA', (W, H), FUNDAL + (255,))
    d = ImageDraw.Draw(im)
    y = H / 2 - sum(m * 1.35 for _, m, _ in centru) / 2
    if logo:
        sigla = Image.open(os.path.join(AICI, '..', '..', '..', 'assets', 'logo.webp')).convert('RGBA')
        sigla.thumbnail((150, 150))
        im.alpha_composite(sigla, ((W - sigla.width) // 2, int(y) - sigla.height - 40))
    for g, m, bucati in centru:
        f = font(g, m)
        lung = sum(d.textlength(t, font=f) for t, _ in bucati)
        linie(d, ((W - lung) / 2, y), bucati, f)
        y += m * 1.35
    if mic:
        f = font('Regular', 24)
        d.text(((W - d.textlength(mic, font=f)) / 2, H - 90), mic, font=f, fill=(255, 255, 255, 150))
    im.convert('RGB').save(os.path.join(AICI, nume + '.png'))


def eticheta_ai():
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    f, text = font('Medium', 24), 'Generat cu AI'
    x, y = W - 48 - d.textlength(text, font=f), H - 64
    d.text((x + 1, y + 1), text, font=f, fill=(0, 0, 0, 120))
    d.text((x, y), text, font=f, fill=(255, 255, 255, 178))
    im.save(os.path.join(AICI, 'ov_ai.png'))


if __name__ == '__main__':
    suprapunere('ov_intro', [('Regular', 36, [('Beach, Please! 2024', ALB)]),
                             ('SemiBold', 64, [('99 lesinuri. ', ROSU), ('20 spitalizati.', ROSU)])])
    suprapunere('ov_multime', [('SemiBold', 64, [('Intr-o multime de 155.000,', ALB)]),
                               ('SemiBold', 64, [('nimeni nu vede tot.', ALB)])])
    suprapunere('ov_far', [('SemiBold', 64, [('Drona sta deasupra.', ALB)]),
                           ('Regular', 36, [('Far pentru echipajul ', ALB), ('SMURD', CYAN)])])
    suprapunere('ov_doc', [('SemiBold', 64, [('Se incarca singure.', ALB)]),
                           ('Regular', 36, [('Se inlocuiesc singure, fara pauza.', ALB)])])
    suprapunere('ov_ceata', [('SemiBold', 64, [('Raceste zona', ALB)]),
                             ('Regular', 36, [('inainte sa lesine cineva.', ALB)])])
    suprapunere('ov_echipaj', [('SemiBold', 64, [('Omul ramane in bucla.', ALB)]),
                               ('Regular', 36, [('Operatorul ', ALB), ('SMURD', CYAN), (' decide, echipajul ajunge.', ALB)])])
    complet('full_logo', [('SemiBold', 88, [('Festival Guardian', ALB)]), ('Regular', 36, [('by DMT', (170, 178, 190))])], logo=True)
    complet('full_cifre', [('SemiBold', 72, [('11 drone. ', ALB), ('0,24 EUR', CYAN), (' per intrare.', ALB)])])
    complet('full_copil', [('SemiBold', 64, [('Siguranta pentru fiecare', ALB)]),
                           ('SemiBold', 64, [('copil de 15 ani.', ALB)])])
    complet('full_final', [('SemiBold', 72, [('Festival Guardian', ALB)]), ('Regular', 36, [('by DMT  -  HACKSTAGE 2026', (170, 178, 190))])],
            mic='Date simulate. Cifre de context: ISU/SAJ 2024. Clipurile marcate sunt generate cu AI.', logo=True)
    eticheta_ai()
