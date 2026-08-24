import { Request, Response } from 'express';
import ExcelJS from 'exceljs';
import sharp from 'sharp';
import { prisma } from '../prisma';

type TipoRelatorio = 'financeiro' | 'documentos' | 'tarefas' | 'clientes';

function inicioDoDia(valor?: string) {
  if (!valor) return undefined;
  const data = new Date(`${valor}T00:00:00`);
  return Number.isNaN(data.getTime()) ? undefined : data;
}

function fimDoDia(valor?: string) {
  if (!valor) return undefined;
  const data = new Date(`${valor}T23:59:59.999`);
  return Number.isNaN(data.getTime()) ? undefined : data;
}

function filtros(req: Request) {
  const inicio = inicioDoDia(String(req.query.inicio || ''));
  const fim = fimDoDia(String(req.query.fim || ''));
  const clienteId = req.query.clienteId ? Number(req.query.clienteId) : undefined;
  const criadoEm = inicio || fim ? { gte: inicio, lte: fim } : undefined;
  return { clienteId: Number.isInteger(clienteId) ? clienteId : undefined, criadoEm };
}

function contarPor<T extends string>(itens: Array<Record<string, unknown>>, campo: string) {
  return itens.reduce<Record<T, number>>((total, item) => {
    const chave = String(item[campo]) as T;
    total[chave] = (total[chave] || 0) + 1;
    return total;
  }, {} as Record<T, number>);
}

async function consultar(req: Request) {
  const { clienteId, criadoEm } = filtros(req);
  const [financeiros, documentos, tarefas, clientes] = await Promise.all([
    prisma.financeiro.findMany({
      where: { clienteId, criadoEm }, include: { cliente: true },
      orderBy: [{ criadoEm: 'desc' }, { id: 'desc' }]
    }),
    prisma.documento.findMany({
      where: { clienteId, criadoEm }, include: { cliente: true },
      orderBy: [{ criadoEm: 'desc' }, { id: 'desc' }]
    }),
    prisma.tarefa.findMany({
      where: { clienteId, criadoEm }, include: { cliente: true, responsavel: true },
      orderBy: [{ criadoEm: 'desc' }, { id: 'desc' }]
    }),
    prisma.cliente.findMany({
      // Clientes representam a carteira atual da organização. O período filtra
      // movimentações, documentos e tarefas, não a data de cadastro da carteira.
      where: clienteId ? { id: clienteId } : undefined,
      orderBy: [{ criadoEm: 'desc' }, { id: 'desc' }]
    })
  ]);

  const somar = (status?: string) => financeiros
    .filter((item) => !status || item.status === status)
    .reduce((total, item) => total + Number(item.valor), 0);

  return {
    financeiros, documentos, tarefas, clientes,
    indicadores: {
      financeiro: {
        total: somar(), recebido: somar('RECEBIDO'),
        aReceber: somar('A_RECEBER'), atrasado: somar('ATRASADO')
      },
      documentos: { total: documentos.length, porStatus: contarPor(documentos, 'status') },
      tarefas: { total: tarefas.length, porStatus: contarPor(tarefas, 'status') },
      clientes: {
        total: clientes.length,
        ativos: clientes.filter((item) => item.status === 'ATIVO').length,
        inativos: clientes.filter((item) => item.status === 'INATIVO').length
      }
    }
  };
}

export async function obterRelatorios(req: Request, res: Response) {
  try {
    const resultado = await consultar(req);
    return res.json({
      indicadores: resultado.indicadores,
      financeiro: resultado.financeiros.slice(0, 20),
      documentos: resultado.documentos.slice(0, 20),
      tarefas: resultado.tarefas.slice(0, 20),
      clientes: resultado.clientes.slice(0, 20)
    });
  } catch (error) {
    return res.status(500).json({ erro: 'Erro ao gerar relatórios.', detalhes: error instanceof Error ? error.message : error });
  }
}

function data(valor: Date | null | undefined) {
  return valor ? valor.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' }) : '';
}

function configurarPlanilha(
  planilha: ExcelJS.Worksheet,
  colunas: Array<{ header: string; key: string; width: number }>,
  linhas: Array<Record<string, unknown>>
) {
  planilha.columns = colunas;
  planilha.addRows(linhas);
  planilha.views = [{ state: 'frozen', ySplit: 1 }];
  planilha.autoFilter = { from: 'A1', to: `${planilha.getColumn(colunas.length).letter}1` };
  const cabecalho = planilha.getRow(1);
  cabecalho.height = 24;
  cabecalho.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  cabecalho.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF172E49' } };
  cabecalho.alignment = { vertical: 'middle' };
  planilha.eachRow((linha, numero) => {
    linha.alignment = { vertical: 'middle' };
    if (numero > 1 && numero % 2 === 1) {
      linha.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF5F7FA' } };
    }
  });
}

function escaparXml(valor: string) {
  return valor.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function dadosDoGrafico(tipo: TipoRelatorio, resultado: Awaited<ReturnType<typeof consultar>>) {
  const paleta = ['#2563EB', '#7C3AED', '#CA8A04', '#DC2626', '#16A34A', '#DB2777', '#0891B2'];
  if (tipo === 'financeiro') return [
    { nome: 'Recebido', valor: resultado.indicadores.financeiro.recebido, cor: '#16A34A' },
    { nome: 'A receber', valor: resultado.indicadores.financeiro.aReceber, cor: '#CA8A04' },
    { nome: 'Atrasado', valor: resultado.indicadores.financeiro.atrasado, cor: '#DC2626' }
  ];
  if (tipo === 'documentos') return Object.entries(resultado.indicadores.documentos.porStatus)
    .map(([nome, valor], indice) => ({ nome: nome.replace(/_/g, ' '), valor, cor: paleta[indice % paleta.length] }));
  if (tipo === 'tarefas') return Object.entries(resultado.indicadores.tarefas.porStatus)
    .map(([nome, valor], indice) => ({ nome: nome.replace(/_/g, ' '), valor, cor: paleta[indice % paleta.length] }));
  return [
    { nome: 'Ativos', valor: resultado.indicadores.clientes.ativos, cor: '#16A34A' },
    { nome: 'Inativos', valor: resultado.indicadores.clientes.inativos, cor: '#64748B' }
  ];
}

async function criarGrafico(tipo: TipoRelatorio, resultado: Awaited<ReturnType<typeof consultar>>) {
  const dados = dadosDoGrafico(tipo, resultado);
  const largura = 900;
  const altura = 360;
  const base = 285;
  const maximo = Math.max(...dados.map((item) => item.valor), 1);
  const larguraBarra = Math.min(120, 620 / Math.max(dados.length, 1));
  const intervalo = 720 / Math.max(dados.length, 1);
  const barras = dados.map((item, indice) => {
    const alturaBarra = (item.valor / maximo) * 190;
    const x = 105 + indice * intervalo + (intervalo - larguraBarra) / 2;
    const y = base - alturaBarra;
    const valor = tipo === 'financeiro'
      ? item.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
      : String(item.valor);
    return `<rect x="${x}" y="${y}" width="${larguraBarra}" height="${alturaBarra}" rx="8" fill="${item.cor}"/>
      <text x="${x + larguraBarra / 2}" y="${y - 10}" text-anchor="middle" font-size="15" font-weight="700" fill="#172E49">${escaparXml(valor)}</text>
      <text x="${x + larguraBarra / 2}" y="${base + 27}" text-anchor="middle" font-size="14" fill="#475569">${escaparXml(item.nome)}</text>`;
  }).join('');
  const svg = `<svg width="${largura}" height="${altura}" xmlns="http://www.w3.org/2000/svg">
    <rect width="100%" height="100%" rx="18" fill="#F8FAFC"/>
    <text x="40" y="42" font-size="23" font-weight="700" fill="#172E49">Resumo do relatório de ${tipo}</text>
    <line x1="70" y1="${base}" x2="850" y2="${base}" stroke="#CBD5E1" stroke-width="2"/>
    ${barras}</svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

export async function exportarRelatorio(req: Request, res: Response) {
  try {
    const tipo = String(req.query.tipo || '') as TipoRelatorio;
    if (!['financeiro', 'documentos', 'tarefas', 'clientes'].includes(tipo)) {
      return res.status(400).json({ erro: 'Tipo de relatório inválido.' });
    }
    const resultado = await consultar(req);
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Trigger Contábil';
    workbook.created = new Date();
    const planilha = workbook.addWorksheet(`Relatório ${tipo}`);

    if (tipo === 'financeiro') {
      configurarPlanilha(planilha, [
        { header: 'Cliente', key: 'cliente', width: 35 }, { header: 'Descrição', key: 'descricao', width: 35 },
        { header: 'Status', key: 'status', width: 18 }, { header: 'Valor', key: 'valor', width: 18 },
        { header: 'Vencimento', key: 'vencimento', width: 16 }, { header: 'Pagamento', key: 'pagamento', width: 16 }
      ], resultado.financeiros.map((i) => ({ cliente: i.cliente.nome, descricao: i.descricao, status: i.status, valor: Number(i.valor), vencimento: data(i.vencimento), pagamento: data(i.pagamento) })));
      planilha.getColumn('valor').numFmt = 'R$ #,##0.00';
    }
    if (tipo === 'documentos') configurarPlanilha(planilha, [
      { header: 'Cliente', key: 'cliente', width: 35 }, { header: 'Documento', key: 'documento', width: 45 },
      { header: 'Tipo', key: 'tipo', width: 25 }, { header: 'Status', key: 'status', width: 18 },
      { header: 'Data de envio', key: 'dataEnvio', width: 18 }
    ], resultado.documentos.map((i) => ({ cliente: i.cliente.nome, documento: i.nome, tipo: i.tipo, status: i.status, dataEnvio: data(i.criadoEm) })));
    if (tipo === 'tarefas') configurarPlanilha(planilha, [
      { header: 'Título', key: 'titulo', width: 45 }, { header: 'Cliente', key: 'cliente', width: 35 },
      { header: 'Responsável', key: 'responsavel', width: 28 }, { header: 'Prioridade', key: 'prioridade', width: 16 },
      { header: 'Status', key: 'status', width: 20 }, { header: 'Data limite', key: 'dataLimite', width: 18 }
    ], resultado.tarefas.map((i) => ({ titulo: i.titulo, cliente: i.cliente?.nome, responsavel: i.responsavel?.nome, prioridade: i.prioridade, status: i.status, dataLimite: data(i.dataLimite) })));
    if (tipo === 'clientes') configurarPlanilha(planilha, [
      { header: 'Cliente', key: 'cliente', width: 40 }, { header: 'E-mail', key: 'email', width: 38 },
      { header: 'Documento', key: 'documento', width: 22 }, { header: 'Status', key: 'status', width: 16 },
      { header: 'Data de cadastro', key: 'cadastro', width: 20 }
    ], resultado.clientes.map((i) => ({ cliente: i.nome, email: i.email, documento: i.cnpj || i.cpf, status: i.status, cadastro: data(i.criadoEm) })));

    const graficoPng = await criarGrafico(tipo, resultado);
    const imagem = workbook.addImage({ base64: graficoPng.toString('base64'), extension: 'png' });
    const linhaGrafico = planilha.rowCount + 3;
    planilha.addImage(imagem, { tl: { col: 0, row: linhaGrafico - 1 }, ext: { width: 900, height: 360 } });
    planilha.pageSetup.orientation = 'landscape';
    planilha.pageSetup.fitToPage = true;
    planilha.pageSetup.fitToWidth = 1;

    const conteudo = await workbook.xlsx.writeBuffer();
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="relatorio-${tipo}.xlsx"`);
    return res.send(Buffer.from(conteudo));
  } catch (error) {
    return res.status(500).json({ erro: 'Erro ao exportar relatório.', detalhes: error instanceof Error ? error.message : error });
  }
}
