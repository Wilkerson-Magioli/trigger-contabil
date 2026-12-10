from PIL import Image, ImageDraw, ImageFont
import os

OUT = os.path.join(os.path.dirname(__file__), "diagrama-casos-de-uso-pd2-atualizado-preview.png")
W, H = 3000, 2000
img = Image.new("RGB", (W, H), "#F7F9FC")
d = ImageDraw.Draw(img)

FONT = r"C:\Windows\Fonts\arial.ttf"
BOLD = r"C:\Windows\Fonts\arialbd.ttf"

def font(size, bold=False):
    return ImageFont.truetype(BOLD if bold else FONT, size)

def wrapped(text, fnt, max_width):
    words, lines, current = text.split(), [], ""
    for word in words:
        trial = (current + " " + word).strip()
        if d.textbbox((0, 0), trial, font=fnt)[2] <= max_width:
            current = trial
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines

def centered_text(box, text, fnt, fill="#17243D", spacing=6):
    x1, y1, x2, y2 = box
    lines = wrapped(text, fnt, x2-x1-36)
    line_h = fnt.size + spacing
    y = (y1+y2-len(lines)*line_h)/2
    for line in lines:
        bb = d.textbbox((0, 0), line, font=fnt)
        d.text(((x1+x2-(bb[2]-bb[0]))/2, y), line, font=fnt, fill=fill)
        y += line_h

def usecase(cx, cy, w, h, text, color="#FFFFFF", outline="#263A5E"):
    box = (cx-w//2, cy-h//2, cx+w//2, cy+h//2)
    d.ellipse(box, fill=color, outline=outline, width=4)
    centered_text(box, text, font(23), "#17243D", 3)
    return (cx, cy, w, h)

def group(box, title, fill, outline):
    d.rounded_rectangle(box, radius=30, fill=fill, outline=outline, width=4)
    d.text((box[0]+28, box[1]+18), title, font=font(29, True), fill=outline)

def actor(x, y, label):
    d.ellipse((x-24, y-108, x+24, y-60), outline="#17243D", width=5, fill="white")
    d.line((x, y-60, x, y+18), fill="#17243D", width=5)
    d.line((x-42, y-28, x+42, y-28), fill="#17243D", width=5)
    d.line((x, y+18, x-40, y+70), fill="#17243D", width=5)
    d.line((x, y+18, x+40, y+70), fill="#17243D", width=5)
    yy = y+82
    for line in wrapped(label, font(25, True), 300):
        bb = d.textbbox((0, 0), line, font=font(25, True))
        d.text((x-(bb[2]-bb[0])/2, yy), line, font=font(25, True), fill="#17243D")
        yy += 31
    return (x, y-20)

def connect(a, b, color="#AAB4C3", width=2, dashed=False):
    x1, y1 = a
    x2, y2 = b
    if not dashed:
        d.line((x1, y1, x2, y2), fill=color, width=width)
    else:
        steps = 24
        for i in range(0, steps, 2):
            p1 = (x1+(x2-x1)*i/steps, y1+(y2-y1)*i/steps)
            p2 = (x1+(x2-x1)*(i+1)/steps, y1+(y2-y1)*(i+1)/steps)
            d.line((*p1, *p2), fill=color, width=width)

d.rectangle((0, 0, W, 128), fill="#20314F")
d.text((90, 28), "Trigger Contábil — PD2", font=font(48, True), fill="white")
d.text((840, 42), "Diagrama de Casos de Uso", font=font(37), fill="#DDE7F7")

boundary = (470, 175, 2530, 1900)
d.rounded_rectangle(boundary, radius=38, fill="white", outline="#20314F", width=6)
d.text((510, 192), "Plataforma SaaS Trigger Contábil", font=font(35, True), fill="#20314F")

g1 = (520, 255, 2480, 660)
g2 = (520, 695, 2480, 1385)
g3 = (520, 1420, 2480, 1845)
group(g1, "Administração e operação SaaS", "#EEF4FF", "#3156B7")
group(g2, "Gestão do escritório contábil", "#F7F3FF", "#6B3DB8")
group(g3, "Portal do cliente e serviços de apoio", "#EFFAF3", "#247A45")

cases = {}
positions = [
    ("signup", 820, 380, "Cadastrar escritório e iniciar teste de 14 dias", "#FFFFFF"),
    ("saaslogin", 1300, 380, "Autenticar na Administração SaaS", "#FFFFFF"),
    ("overview", 1780, 380, "Visualizar indicadores da plataforma", "#FFFFFF"),
    ("orgs", 2200, 380, "Gerenciar organizações, planos e status", "#FFFFFF"),
    ("demo", 1300, 545, "Acessar ambiente de demonstração", "#FFFFFF"),
    ("multitenant", 1880, 545, "Isolar dados por organização (Multi-Tenant)", "#DCE8FF"),

    ("stafflogin", 790, 810, "Autenticar usuário interno", "#FFFFFF"),
    ("users", 1240, 810, "Gerenciar usuários e níveis de acesso", "#FFFFFF"),
    ("clients", 1710, 810, "Gerenciar clientes e consultar CNPJ", "#FFFFFF"),
    ("tasks", 2170, 810, "Gerenciar tarefas em Kanban", "#FFFFFF"),
    ("docs", 790, 995, "Gerenciar documentos", "#FFFFFF"),
    ("files", 1240, 995, "Importar e compartilhar arquivos", "#FFFFFF"),
    ("finance", 1710, 995, "Gerenciar lançamentos financeiros", "#FFFFFF"),
    ("reports", 2170, 995, "Gerar relatórios e exportar Excel", "#FFFFFF"),
    ("comms", 1010, 1190, "Gerenciar notificações e comunicados", "#FFFFFF"),
    ("security", 1510, 1190, "Aplicar permissões e downloads autenticados", "#EAE0FF"),
    ("strongpw", 2050, 1190, "Exigir senhas fortes e limitar tentativas", "#EAE0FF"),

    ("clientlogin", 760, 1535, "Autenticar cliente", "#FFFFFF"),
    ("viewfiles", 1200, 1535, "Consultar e baixar documentos e arquivos", "#FFFFFF"),
    ("senddocs", 1660, 1535, "Enviar documentos ao escritório", "#FFFFFF"),
    ("viewcomms", 2110, 1535, "Consultar notificações e comunicados", "#FFFFFF"),
    ("reset", 950, 1740, "Recuperar e redefinir senha", "#FFFFFF"),
    ("r2", 1570, 1740, "Armazenar arquivos persistentemente no R2", "#DDF5E6"),
    ("email", 2150, 1740, "Enviar mensagens e recuperação por e-mail", "#DDF5E6"),
]

wide = {"multitenant", "security", "strongpw", "viewfiles", "r2", "email"}
for key, x, y, text, fill in positions:
    cases[key] = usecase(x, y, 410 if key in wide else 350, 116, text, fill)

actors = {
    "prospect": actor(245, 380, "Escritório interessado"),
    "saas": actor(245, 635, "Administrador SaaS"),
    "orgadmin": actor(245, 980, "Administrador da organização"),
    "staff": actor(245, 1270, "Funcionário interno Administrador • Contador • Assistente"),
    "client": actor(2755, 1030, "Cliente"),
    "cnpj": actor(2755, 745, "CNPJ.ws (consulta de CNPJ)"),
    "cloud": actor(2755, 1515, "Cloudflare R2"),
    "mail": actor(2755, 1770, "Serviço de e-mail"),
}

def associate(actor_key, case_keys):
    for key in case_keys:
        cx, cy, _, _ = cases[key]
        connect(actors[actor_key], (cx, cy))

associate("prospect", ["signup"])
associate("saas", ["saaslogin", "overview", "orgs", "demo"])
associate("orgadmin", ["stafflogin", "users", "clients", "tasks", "docs", "files", "finance", "reports", "comms"])
associate("staff", ["stafflogin", "clients", "tasks", "docs", "files", "finance", "reports", "comms"])
associate("client", ["clientlogin", "viewfiles", "senddocs", "viewcomms", "reset"])
associate("cnpj", ["clients"])
associate("cloud", ["docs", "files", "viewfiles", "senddocs", "r2"])
associate("mail", ["comms", "reset", "email"])

for key, x, y, text, fill in positions:
    usecase(x, y, 410 if key in wide else 350, 116, text, fill)

connect((1880, 487), (1880, 603), "#3156B7", 3, True)
d.text((1900, 585), "base de isolamento", font=font(20), fill="#3156B7")
d.text((535, 1880), "Escopo PD2: SaaS Multi-Tenant • controle de acesso • CNPJ.ws • armazenamento R2 • relatórios • responsividade", font=font(23), fill="#526177")

img.save(OUT, "PNG", optimize=True, dpi=(150, 150))
print(OUT)
