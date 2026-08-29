from PIL import Image, ImageDraw, ImageFont
import os

OUT = os.path.join(os.path.dirname(__file__), "diagrama-casos-de-uso-pd2.png")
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
            if current: lines.append(current)
            current = word
    if current: lines.append(current)
    return lines

def centered_text(box, text, fnt, fill="#17243D", spacing=6):
    x1, y1, x2, y2 = box
    lines = wrapped(text, fnt, x2-x1-36)
    line_h = fnt.size + spacing
    y = (y1+y2-len(lines)*line_h)/2
    for line in lines:
        bb = d.textbbox((0,0), line, font=fnt)
        d.text(((x1+x2-(bb[2]-bb[0]))/2, y), line, font=fnt, fill=fill)
        y += line_h

def usecase(cx, cy, w, h, text, color="#FFFFFF", outline="#263A5E"):
    box=(cx-w//2,cy-h//2,cx+w//2,cy+h//2)
    d.ellipse(box, fill=color, outline=outline, width=4)
    centered_text(box,text,font(24),"#17243D",3)
    return (cx,cy,w,h)

def group(box, title, fill, outline):
    d.rounded_rectangle(box, radius=30, fill=fill, outline=outline, width=4)
    d.text((box[0]+28,box[1]+18),title,font=font(29,True),fill=outline)

def actor(x,y,label,side="left"):
    # head and body
    d.ellipse((x-24,y-108,x+24,y-60),outline="#17243D",width=5,fill="white")
    d.line((x,y-60,x,y+18),fill="#17243D",width=5)
    d.line((x-42,y-28,x+42,y-28),fill="#17243D",width=5)
    d.line((x,y+18,x-40,y+70),fill="#17243D",width=5)
    d.line((x,y+18,x+40,y+70),fill="#17243D",width=5)
    lines=wrapped(label,font(25,True),280)
    yy=y+82
    for line in lines:
        bb=d.textbbox((0,0),line,font=font(25,True))
        d.text((x-(bb[2]-bb[0])/2,yy),line,font=font(25,True),fill="#17243D")
        yy+=31
    return (x,y-20)

def connect(a,b,color="#8995A8",width=3,dashed=False):
    x1,y1=a; x2,y2=b
    if not dashed:
        d.line((x1,y1,x2,y2),fill=color,width=width)
    else:
        steps=24
        for i in range(0,steps,2):
            p1=(x1+(x2-x1)*i/steps,y1+(y2-y1)*i/steps)
            p2=(x1+(x2-x1)*(i+1)/steps,y1+(y2-y1)*(i+1)/steps)
            d.line((*p1,*p2),fill=color,width=width)

# Header
d.rectangle((0,0,W,128),fill="#20314F")
d.text((90,28),"Trigger Contábil — PD2",font=font(48,True),fill="white")
d.text((840,42),"Diagrama de Casos de Uso",font=font(37),fill="#DDE7F7")

# System boundary and sections
boundary=(470,175,2530,1900)
d.rounded_rectangle(boundary,radius=38,fill="white",outline="#20314F",width=6)
d.text((510,192),"Plataforma SaaS Trigger Contábil",font=font(35,True),fill="#20314F")

g1=(520,255,2480,675); g2=(520,710,2480,1375); g3=(520,1410,2480,1845)
group(g1,"Administração e operação SaaS","#EEF4FF","#3156B7")
group(g2,"Gestão do escritório contábil","#F7F3FF","#6B3DB8")
group(g3,"Portal do cliente e serviços de apoio","#EFFAF3","#247A45")

# Use cases
cases={}
positions = [
 ("signup",820,385,"Cadastrar escritório e iniciar teste de 14 dias",g1,"#FFFFFF"),
 ("saaslogin",1300,385,"Autenticar na Administração SaaS",g1,"#FFFFFF"),
 ("overview",1780,385,"Visualizar indicadores da plataforma",g1,"#FFFFFF"),
 ("orgs",2200,385,"Gerenciar organizações, planos e status",g1,"#FFFFFF"),
 ("demo",1300,555,"Acessar ambiente de demonstração",g1,"#FFFFFF"),
 ("multitenant",1880,555,"Isolar dados por organização (Multi-Tenant)",g1,"#DCE8FF"),

 ("stafflogin",805,840,"Autenticar usuário interno",g2,"#FFFFFF"),
 ("users",1260,840,"Gerenciar usuários e níveis de acesso",g2,"#FFFFFF"),
 ("clients",1735,840,"Gerenciar clientes e consultar CNPJ",g2,"#FFFFFF"),
 ("tasks",2185,840,"Gerenciar tarefas em Kanban",g2,"#FFFFFF"),
 ("docs",805,1050,"Gerenciar documentos e arquivos",g2,"#FFFFFF"),
 ("finance",1260,1050,"Gerenciar lançamentos financeiros",g2,"#FFFFFF"),
 ("comms",1735,1050,"Gerenciar notificações e comunicados",g2,"#FFFFFF"),
 ("reports",2185,1050,"Gerar relatórios e exportar Excel com gráficos",g2,"#FFFFFF"),
 ("security",1050,1260,"Aplicar permissões e downloads autenticados",g2,"#EAE0FF"),
 ("strongpw",1920,1260,"Exigir senhas fortes e limitar tentativas",g2,"#EAE0FF"),

 ("clientlogin",790,1530,"Autenticar cliente",g3,"#FFFFFF"),
 ("viewdocs",1220,1530,"Consultar e baixar documentos",g3,"#FFFFFF"),
 ("senddocs",1660,1530,"Enviar documentos ao escritório",g3,"#FFFFFF"),
 ("viewcomms",2110,1530,"Consultar notificações e comunicados",g3,"#FFFFFF"),
 ("reset",970,1740,"Recuperar e redefinir senha",g3,"#FFFFFF"),
 ("r2",1570,1740,"Armazenar arquivos persistentemente no R2",g3,"#DDF5E6"),
 ("email",2150,1740,"Enviar mensagens e recuperação por e-mail",g3,"#DDF5E6"),
]
for key,x,y,text,_,fill in positions:
    cases[key]=usecase(x,y,350 if key not in ("multitenant","security","strongpw","r2","email") else 410,122,text,fill)

# Actors
actors={
 "prospect":actor(245,390,"Escritório interessado"),
 "saas":actor(245,650,"Administrador SaaS"),
 "orgadmin":actor(245,1010,"Administrador da organização"),
 "staff":actor(245,1320,"Funcionário interno\nAdministrador • Contador • Assistente"),
 "client":actor(2755,1030,"Cliente"),
 "cnpj":actor(2755,760,"BrasilAPI (CNPJ)"),
 "cloud":actor(2755,1530,"Cloudflare R2"),
 "mail":actor(2755,1780,"Serviço de e-mail"),
}

# Associations, drawn subtly over group but behind use cases would be ideal; use light color now.
def c(actor_key,case_keys):
    for key in case_keys:
        cx,cy,_,_=cases[key]
        connect(actors[actor_key],(cx,cy),"#9AA5B5",2)

c("prospect",["signup"])
c("saas",["saaslogin","overview","orgs","demo"])
c("orgadmin",["stafflogin","users","clients","tasks","docs","finance","comms","reports"])
c("staff",["stafflogin","clients","tasks","docs","finance","comms","reports"])
c("client",["clientlogin","viewdocs","senddocs","viewcomms","reset"])
c("cnpj",["clients"])
c("cloud",["docs","viewdocs","senddocs","r2"])
c("mail",["comms","reset","email"])

# Redraw use cases on top of lines for clarity
for key,x,y,text,_,fill in positions:
    usecase(x,y,350 if key not in ("multitenant","security","strongpw","r2","email") else 410,122,text,fill)

# Dependencies / notes
connect((1880,494),(1880,616),"#3156B7",3,True)
d.text((1900,600),"base de isolamento",font=font(20),fill="#3156B7")
d.text((535,1880),"Escopo PD2: SaaS Multi-Tenant • controle de acesso • armazenamento R2 • relatórios • responsividade • recuperação de senha",font=font(23),fill="#526177")

img.save(OUT,"PNG",optimize=True,dpi=(150,150))
print(OUT)
