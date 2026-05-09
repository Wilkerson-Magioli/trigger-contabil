export async function consultarCnpj(cnpj: string) {
  const cnpjLimpo = cnpj.replace(/[^0-9]/g, "");

  if (cnpjLimpo.length !== 14) {
    throw new Error("CNPJ inválido.");
  }

  const resposta = await fetch(
    `https://publica.cnpj.ws/cnpj/${cnpjLimpo}`,
    {
      headers: {
        "User-Agent": "TriggerContabil/1.0",
        Accept: "application/json",
      },
    }
  );

  const texto = await resposta.text();

  if (!resposta.ok) {
    throw new Error(`API CNPJ retornou erro: ${texto}`);
  }

  const dados = JSON.parse(texto);

  return {
    cnpj: dados.estabelecimento?.cnpj || cnpjLimpo,
    razaoSocial: dados.razao_social || "",
    nome: dados.razao_social || "",
    nomeFantasia: dados.estabelecimento?.nome_fantasia || dados.razao_social || "",
    telefone: dados.estabelecimento?.telefone1 || "",
    email: dados.estabelecimento?.email || "",
    atividadePrincipal: dados.estabelecimento?.atividade_principal?.descricao || "",
    naturezaJuridica: dados.natureza_juridica?.descricao || "",
    porte: dados.porte?.descricao || "",
    situacaoCadastral: dados.estabelecimento?.situacao_cadastral || "",
    dataSituacao: dados.estabelecimento?.data_situacao_cadastral || "",
    cep: dados.estabelecimento?.cep || "",
    logradouro: dados.estabelecimento?.logradouro || "",
    numero: dados.estabelecimento?.numero || "",
    complemento: dados.estabelecimento?.complemento || "",
    bairro: dados.estabelecimento?.bairro || "",
    municipio: dados.estabelecimento?.cidade?.nome || "",
    estado: dados.estabelecimento?.estado?.sigla || "",
    regime: dados.porte?.descricao || "Empresa",
    dadosOriginais: dados,
  };
}