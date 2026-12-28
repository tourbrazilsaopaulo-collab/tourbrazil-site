const EMAIL_DESTINO = "tourbrazil.saopaulo@gmail.com";
const TOKEN_SEGURANCA = "TB-SP-2026-SECURE";
const NOME_ABA = "Registros_TourBrazil";
const TEMPO_MINIMO_PREENCHIMENTO_MS = 4000;

const ICAL_URLS = {
  hp1: [
    "https://ical.booking.com/v1/export?t=7dd38b56-043b-43f3-a0f2-e5471fa0894c",
    "https://www.airbnb.com/calendar/ical/t/c1e63780c20043ed8dc98dbe0b7789bd.ics?locale=pt"
  ],
  hp2: [
    "https://ical.booking.com/v1/export?t=eff3059b-72c2-40a7-b602-6c555236c604",
    "https://www.airbnb.com/calendar/ical/t/f3841838c98b4fd586bf6827936bd145.ics?locale=pt"
  ]
};

function doGet(e) {
  try {
    const bloqueios = {
      hp1: lerCalendariosUnidade(ICAL_URLS.hp1),
      hp2: lerCalendariosUnidade(ICAL_URLS.hp2),
      atualizadoEm: new Date().toISOString()
    };
    return respostaJSON({ ok: true, bloqueios: bloqueios });
  } catch (err) {
    return respostaJSON({ ok: false, erro: err.toString() });
  }
}

function lerCalendariosUnidade(urls) {
  const intervalos = [];
  for (var u = 0; u < urls.length; u++) {
    try {
      const resp = UrlFetchApp.fetch(urls[u], { muteHttpExceptions: true });
      if (resp.getResponseCode() !== 200) continue;
      const texto = resp.getContentText();
      const linhas = texto.split(/\r?\n/);
      var dtStart = "";
      var dtEnd = "";
      for (var i = 0; i < linhas.length; i++) {
        var linha = linhas[i].trim();
        if (linha.indexOf("DTSTART") === 0) {
          var partesS = linha.split(":");
          dtStart = formatarDataICS(partesS[partesS.length - 1]);
        } else if (linha.indexOf("DTEND") === 0) {
          var partesE = linha.split(":");
          dtEnd = formatarDataICS(partesE[partesE.length - 1]);
        } else if (linha === "END:VEVENT") {
          if (dtStart && dtEnd) {
            intervalos.push({ start: dtStart, end: dtEnd });
          }
          dtStart = "";
          dtEnd = "";
        }
      }
    } catch (e) {}
  }
  return intervalos;
}

function formatarDataICS(raw) {
  var limpo = raw.replace(/[^0-9]/g, "");
  if (limpo.length < 8) return "";
  return limpo.substring(0, 4) + "-" + limpo.substring(4, 6) + "-" + limpo.substring(6, 8);
}

function doPost(e) {
  try {
    const dados = JSON.parse(e.postData.contents);

    if (dados.token !== TOKEN_SEGURANCA) {
      return respostaJSON({ ok: false, erro: "Token de seguranca invalido." });
    }

    if (dados.website_hp && String(dados.website_hp).trim() !== "") {
      return respostaJSON({ ok: false, erro: "Bloqueado por honeypot antibot." });
    }

    if (dados.elapsedMs && Number(dados.elapsedMs) < TEMPO_MINIMO_PREENCHIMENTO_MS) {
      return respostaJSON({ ok: false, erro: "Preenchimento automatizado detectado." });
    }

    if (!dados.name || String(dados.name).trim().length < 3 || !dados.email || String(dados.email).indexOf("@") === -1) {
      return respostaJSON({ ok: false, erro: "Dados obrigatorios invalidos." });
    }

    const textoGeral = JSON.stringify(dados).toLowerCase();
    const padroesProibidos = ["<script", "</script", "javascript:", "http://", "https://", "www.", "href=", "select ", "drop table"];
    for (var p = 0; p < padroesProibidos.length; p++) {
      if (textoGeral.indexOf(padroesProibidos[p]) !== -1) {
        return respostaJSON({ ok: false, erro: "Conteudo malicioso bloqueado." });
      }
    }

    const ss = obterPlanilha();
    const aba = ss.getSheetByName(NOME_ABA) || ss.insertSheet(NOME_ABA);
    if (aba.getLastRow() === 0) {
      aba.appendRow([
        "Data/Hora", "Acao", "Nome / Razao Social", "CPF / CNPJ",
        "E-mail", "WhatsApp", "Cidade / Detalhes", "Aceite Eletronico", "Tempo Preenchimento (ms)"
      ]);
    }

    aba.appendRow([
      new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" }),
      dados.action || "-",
      dados.name || "-",
      dados.docId || "-",
      dados.email || "-",
      dados.phone || "-",
      dados.city || dados.details || "-",
      "SIM (Aceite Eletronico Registrado)",
      dados.elapsedMs || "-"
    ]);

    const assunto = "[TourBrazil] Novo Registro: " + (dados.action || "Solicitacao") + " - " + (dados.name || "");
    const corpo =
      "Novo registro recebido pelo site oficial TourBrazil:\n\n" +
      "Acao: " + (dados.action || "-") + "\n" +
      "Nome / Razao Social: " + (dados.name || "-") + "\n" +
      "CPF / CNPJ: " + (dados.docId || "-") + "\n" +
      "E-mail: " + (dados.email || "-") + "\n" +
      "WhatsApp: " + (dados.phone || "-") + "\n" +
      "Cidade / Detalhes: " + (dados.city || dados.details || "-") + "\n" +
      "Aceite Juridico Registrado: SIM\n" +
      "Data/Hora: " + new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" }) + "\n\n" +
      "Lembrete: Solicitar envio por e-mail de documento oficial com foto de todos os hospedes (e Cartao CNPJ + Contrato Social para empresas) antes do check-in.";

    MailApp.sendEmail(EMAIL_DESTINO, assunto, corpo);
    return respostaJSON({ ok: true });
  } catch (err) {
    return respostaJSON({ ok: false, erro: err.toString() });
  }
}

function obterPlanilha() {
  const arquivos = DriveApp.getFilesByName("TourBrazil_Registros_Oficiais");
  if (arquivos.hasNext()) {
    return SpreadsheetApp.open(arquivos.next());
  }
  return SpreadsheetApp.create("TourBrazil_Registros_Oficiais");
}

function respostaJSON(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
