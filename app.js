const CONFIG = {
  whatsapp: "5511914970366",
  email: "tourbrazil.saopaulo@gmail.com",
  googleScriptUrl: "https://script.google.com/macros/s/AKfycbwROzuZdawEYrUMmvXUFmJKnZXcBbp9EAkxTJOTY_kqqmS3EQzruy624Kl5HKoBRNVR/exec",
  securityToken: "TB-SP-2026-SECURE",
  asaasLinks: {
    hp1: "https://www.asaas.com/000/c/h838h7cz5c186qtu",
    hp2: "https://www.asaas.com/000/c/fi0lsqx77d5ztsja",
    standardPlan: "https://www.asaas.com/000/c/8y5m3ux9xvtewlpe",
    pkgHp1: "https://www.asaas.com/000/c/8u16zg38dhff6f9p",
    pkgHp2: "https://www.asaas.com/000/c/evdh0z14ti05g9y5"
  },
  rates: {
    hp1: { single: 180, multi: 225, fair: 340, maxGuests: 3 },
    hp2: { single: 270, multi: 270, fair: 340, maxGuests: 2 },
    biweeklyCleaningCost: 220
  },
  fairDates: [
    { start: "2026-01-27", end: "2026-02-01", name: "CIOSP" },
    { start: "2026-02-13", end: "2026-02-18", name: "Carnaval SP" },
    { start: "2026-02-24", end: "2026-03-01", name: "ABCasa Fair" },
    { start: "2026-04-13", end: "2026-04-17", name: "WTM Latin America" },
    { start: "2026-04-23", end: "2026-04-26", name: "Arnold Sports" },
    { start: "2026-05-17", end: "2026-05-21", name: "APAS Show" },
    { start: "2027-01-26", end: "2027-01-31", name: "CIOSP 2027" },
    { start: "2027-02-05", end: "2027-02-10", name: "Carnaval SP 2027" }
  ],
  activeCorporateCodes: {
    "TB-EXEC2026": { plan: "Executive", freeLongStayCleaning: true },
    "TB-PILOT2026": { plan: "Pilot", freeLongStayCleaning: true }
  }
};
window.tbActiveSubscriber = null;

async function checkSubscriberCode() {
  const input = document.getElementById("sim-code");
  const code = (input?.value || "").trim().toUpperCase();
  if (!code || code === "TB-EXEC2026" || code === "TB-PILOT2026") {
    window.tbActiveSubscriber = null;
    if (typeof updateLivePreview === "function") updateLivePreview();
    return;
  }
  try {
    const resp = await fetch(`${CONFIG.googleScriptUrl}?action=checkCode&code=${encodeURIComponent(code)}&t=${Date.now()}`);
    const data = await resp.json();
    if (data && data.ok) {
      window.tbActiveSubscriber = data;
      alert(`✅ Plano ${data.plano} Ativo (${data.empresa})\n• Mês ${data.mesAtual}/3 (Válido até ${data.expiraEm})\n• Saldo disponível: ${data.saldoRestante} créditos (${data.hospedesDisponiveis} hóspedes)${data.isencaoLimpeza ? "\n• Benefício ativo: Limpeza quinzenal isenta nas Unidades Próprias!" : ""}`);
    } else {
      window.tbActiveSubscriber = null;
      alert(`⚠️ ${data.erro || "Código de assinante inválido."}`);
    }
  } catch (e) {
    console.warn("Erro ao validar código:", e);
  }
  if (typeof updateLivePreview === "function") updateLivePreview();
}

function isValidCpfCnpj(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.length === 11) {
    if (/^(\d)\1{10}$/.test(digits)) return false;
    let sum = 0;
    for (let i = 0; i < 9; i++) sum += parseInt(digits.charAt(i), 10) * (10 - i);
    let rev = 11 - (sum % 11);
    if (rev >= 10) rev = 0;
    if (rev !== parseInt(digits.charAt(9), 10)) return false;
    sum = 0;
    for (let i = 0; i < 10; i++) sum += parseInt(digits.charAt(i), 10) * (11 - i);
    rev = 11 - (sum % 11);
    if (rev >= 10) rev = 0;
    return rev === parseInt(digits.charAt(10), 10);
  }
  if (digits.length === 14) {
    if (/^(\d)\1{13}$/.test(digits)) return false;
    const calc = (len) => {
      let sum = 0, pos = len - 7;
      for (let i = len >= 1 ? len : 0; i >= 1; i--) {
        sum += parseInt(digits.charAt(len - i), 10) * pos--;
        if (pos < 2) pos = 9;
      }
      const res = sum % 11 < 2 ? 0 : 11 - (sum % 11);
      return res === parseInt(digits.charAt(len), 10);
    };
    return calc(12) && calc(13);
  }
  return false;
}

let liveBusyDates = { hp1: [], hp2: [] };
let currentLang = "pt";
let modalOpenTimestamp = 0;

const GALLERIES = {
  hp1: [
    { src: "assets/hp1/foto-de-capa.jpg", pt: "Studio Térreo Exclusivo (HP1) — Visão Geral", en: "Exclusive Ground-Floor Studio (HP1) — Overview" },
    { src: "assets/hp1/quarto-e-estacao-integrados.jpg", pt: "Acomodação com 3 Camas Individuais e Estação Integrada", en: "Accommodation with 3 Single Beds and Integrated Desk" },
    { src: "assets/hp1/estacao-de-trabalho.jpg", pt: "Estação de Trabalho Dedicada / Home Office", en: "Dedicated Workstation / Home Office" },
    { src: "assets/hp1/bancada-de-refeicoes-e-cafe.jpg", pt: "Bancada de Refeições e Espaço Café", en: "Dining Counter and Coffee Area" },
    { src: "assets/hp1/cozinha-equipada.jpg", pt: "Cozinha Compacta Equipada", en: "Equipped Compact Kitchen" },
    { src: "assets/hp1/banheiro-privativo.jpg", pt: "Banheiro Privativo", en: "Private Bathroom" },
    { src: "assets/hp1/garagem-interna.jpg", pt: "Garagem Interna Veículo Porte Pequeno)", en: "Internal Garage (Small Vehicle)" }
  ],
  hp2: [
    { src: "assets/hp2/foto-capa.jpg", pt: "TourBrazil Corporativo (HP2) — Sala e Cozinha Integradas", en: "TourBrazil Corporate (HP2) — Integrated Living & Kitchen" },
    { src: "assets/hp2/cama-casal-suite.jpg", pt: "Suíte Privativa", en: "Private Suite" },
    { src: "assets/hp2/estacao-trabalho-confortavel.jpg", pt: "Estação de Trabalho Confortável", en: "Comfortable Workstation" },
    { src: "assets/hp2/banheiro-suite.jpg", pt: "Banheiro Completo da Suíte", en: "Full En-Suite Bathroom" },
    { src: "assets/hp2/lavabo.jpg", pt: "Lavabo de Apoio", en: "Guest Half-Bath" },
    { src: "assets/hp2/area-cafe.jpg", pt: "Espaço de Café e Eletrodomésticos", en: "Coffee & Appliances Counter" },
    { src: "assets/hp2/maquina-lava-e-seca.jpg", pt: "Máquina Lava e Seca Privativa", en: "Private Washer & Dryer" },
    { src: "assets/hp2/garagem-interna.jpg", pt: "Garagem Interna (Veículo Porte Pequeno)", en: "Internal Garage (Small Vehicle)" }
  ]
};

const I18N = {
  pt: {
    brand_sub: "Executive & Corporate Stays",
    nav_acc: "Acomodações",
    nav_sim: "Simulador",
    nav_plans: "Planos Corporativos",
    nav_gov: "Governança & LGPD",
    hero_eyebrow: "SÃO PAULO • HOSPEDAGEM EXECUTIVA & GESTÃO CORPORATIVA",
    hero_title: "Acomodações Privativas e Gestão Inteligente de Hospedagem Corporativa",
    hero_desc: "Unidades próprias preparadas para consultores e equipes técnicas na Zona Norte/SP, combinadas com gestão mensal de hospedagens, curadoria e planos corporativos em todo o Brasil.",
    hero_btn1: "Ver Acomodações",
    hero_btn2: "Planos Corporativos",
    hero_card_title: "Padrão Operacional TourBrazil",
    hero_card_1: "Reserva direta sem taxas de plataformas intermediárias",
    hero_card_2: "Atendimento nacional sob demanda com gestão centralizada",
    hero_card_3: "Transparência operacional, contratos e segurança jurídica",
    hero_card_4: "Check-in direto com rigorosa identificação documental",
    sec_acc_title: "Nossas Acomodações",
    sec_acc_l1: "Zona Norte São Paulo / Expo Center Norte / Distrito Anhembi",
    sec_acc_l2: "Guarulhos / Zona de Compras Brás e 25 de Março",
    btn_photos1: "Ver 7 Fotos",
    btn_photos2: "Ver 8 Fotos",
    hp1_badge: "UNIDADE HP1 • ATÉ 3 HÓSPEDES",
    hp1_title: "Studio Térreo Exclusivo (HP1)",
    hp1_desc: "Acesso térreo independente, ambiente silencioso com 3 camas individuais, estação de trabalho dedicada, cozinha equipada, lavanderia 24h a 50m e garagem (veículo porte pequeno).",
    hp1_li1: "Capacidade até 3 hóspedes (3 camas individuais)",
    hp1_li2: "Estação de trabalho dedicada + Wi-Fi rápido",
    hp1_li3: "Cozinha equipada e espaço de café",
    hp1_li4: "Garagem interna (veículo porte pequeno) e lavanderia 24h a 50m",
    hp1_p1_lbl: "1 Hóspede / noite",
    hp1_p1_val: "R$ 180,00",
    hp1_p2_lbl: "2 ou 3 Hóspedes / noite",
    hp1_p2_val: "R$ 225,00",
    hp2_badge: "UNIDADE HP2 • CONFORTO SUPERIOR",
    hp2_title: "TourBrazil Corporativo — Unidade Exclusiva (HP2)",
    hp2_desc: "Ambiente limpo e organizado (unidade inteira até 2 hóspedes), sala e cozinha integradas, suíte privativa, lavabo, estação de trabalho, lava e seca e garagem (veículo porte pequeno).",
    hp2_li1: "Unidade inteira exclusiva para até 2 hóspedes",
    hp2_li2: "Lava e seca privativa + cozinha equipada e sala integrada",
    hp2_li3: "Acesso Marginais do Tietê, Fernão Dias, Dutra e Guarulhos",
    hp2_li4: "Garagem interna (veículo porte pequeno)",
    hp2_p1_lbl: "Diária única / noite",
    hp2_p1_val: "R$ 270,00",
    pkg_title: "Opcional: Pacote Conveniência Exclusivo",
    pkg_desc: "Traslado privativo ida e volta Aeroporto (Guarulhos ou Campo de Marte), flexibilidade de check-in/out e Safari a Pé Guiado de 2h.",
    pkg_btn: "Consultar Valor",
    btn_book: "Reservar Agora",
    exp_badge: "EXPANSÃO NACIONAL",
    exp_title: "Novos Destinos Corporativos no Brasil",
    exp_desc: "Estamos expandindo nossa rede de unidades próprias e parceiras homologadas para atender demandas regionais, projetos corporativos, eventos e equipes em mobilidade nacional.",
    exp_li1: "Prioridade de implantação conforme demanda",
    exp_li2: "Curadoria dedicada para empresas e equipes técnicas",
    exp_li3: "Lista de espera aberta para novas praças",
    exp_avail_lbl: "Disponibilidade",
    exp_avail_val: "Lista de Espera Aberta",
    exp_btn: "Indicar Cidade na Lista de Espera",
    sim_title: "Simulador de Reserva Direta",
    sim_sub: "Calcule sua estadia nas unidades próprias. Para estadias ≥ 40 dias, o sistema inclui automaticamente a limpeza quinzenal e troca de enxoval (cortesia para assinantes Executive e Pilot).",
    sim_u_lbl: "Selecione a acomodação",
    sim_u1: "Studio Térreo Exclusivo (HP1) — R$ 180/dia",
    sim_u2: "TourBrazil Corporativo (HP2) — R$ 270/dia",
    sim_in_lbl: "Check-in (após 15h00)",
    sim_out_lbl: "Check-out (até 10h00)",
    sim_g_lbl: "Número de hóspedes",
    sim_g1: "1 Hóspede",
    sim_g2: "2 Hóspedes",
    sim_g3: "3 Hóspedes (apenas HP1)",
    sim_c_lbl: "Código Corporativo Ativo (Executive / Pilot)",
    sim_c_ph: "Ex: TB-EXEC2026",
    sim_btn: "Prosseguir para Reserva",
    plans_title: "TourBrazil Executive & Groups",
    plans_sub: "Planos de assinatura mensal em ciclo trimestral para gestão centralizada, curadoria e suporte operacional em hospedagens corporativas em todo o Brasil.",
    p1_tag: "ENTRADA • FRANCAMENTE ÁGIL",
    p1_name: "Plano Standard",
    p1_price: "R$ 690",
    p1_unit: "/mês",
    p1_cycle: "Ciclo fechado de 3 meses (R$ 2.070,00 no trimestre).",
    p1_li1: "Franquia mensal não cumulativa para até 10 hóspedes/mês",
    p1_li2: "+ 6 créditos bônus exclusivamente no 1º mês",
    p1_li3: "Pesquisa, curadoria e encaminhamento direto",
    p1_li4: "Atendimento corporativo e suporte operacional",
    p1_btn: "Contratar Plano Standard",
    p2_tag: "MAIS ESCOLHIDO • BENEFÍCIO TB",
    p2_name: "Plano Executive",
    p2_price: "Sob Consulta",
    p2_cycle: "Ciclo trimestral desenhado para operações recorrentes e equipes técnicas.",
    p2_li1: "Franquia mensal não cumulativa para até 24 hóspedes/mês",
    p2_li2: "+ 10 créditos bônus exclusivamente no 1º mês",
    p2_li3: "BENEFÍCIO EXCLUSIVO: Limpeza quinzenal e troca de enxoval 100% inclusas em estadias ≥ 40 dias",
    p2_li4: "Higienização e enxoval inclusos em substituições de hóspedes na mesma reserva ≥ 28 dias",
    p2_btn: "Consultar Plano Executive",
    p3_tag: "ALTA DEMANDA • PROJETOS & OBRAS",
    p3_name: "Plano Pilot",
    p3_price: "Sob Consulta",
    p3_cycle: "Ciclo trimestral dedicado para infraestrutura, engenharia e grandes grupos.",
    p3_li1: "Franquia mensal não cumulativa para até 50 hóspedes/mês",
    p3_li2: "+ 16 créditos bônus exclusivamente no 1º mês",
    p3_li3: "BENEFÍCIO EXCLUSIVO: Limpeza quinzenal e troca de enxoval 100% inclusas em estadias ≥ 40 dias",
    p3_li4: "Higienização e enxoval inclusos em substituições de hóspedes na mesma reserva ≥ 28 dias + prioridade máxima",
    p3_btn: "Consultar Plano Pilot",
    gov_title: "Governança, Contratos Eletrônicos e LGPD",
    gov_sub: "Transparência contratual e segurança jurídica em todas as etapas de hospedagem e gestão corporativa.",
    d1_t: "Termos de Reserva Direta (Unidades Próprias)",
    d1_d: "Regras de hospedagem, documentação empresarial, lei do silêncio, vedações, limpeza ≥ 40 dias e cláusula resolutiva.",
    d2_t: "Pacote Conveniência Exclusivo",
    d2_d: "Escopo do traslado privativo Aeroporto (Guarulhos ou Campo de Marte), flexibilidade de horários e Safari a Pé Guiado de 2h.",
    d3_t: "Termos de Assinatura Corporativa",
    d3_d: "Escopo dos planos Standard, Executive e Pilot, franquias não cumulativas, benefícios TB e exclusão de responsabilidade solidária.",
    d4_t: "Política de Privacidade e LGPD",
    d4_d: "Tratamento de dados pessoais e empresariais, guarda documental, aceite eletrônico e conformidade legal.",
    btn_read: "Ler Instrumento Completo",
    ft_desc: "Acomodações privativas e gestão inteligente de hospedagem corporativa com segurança jurídica e excelência operacional em São Paulo/SP.",
    ft_sup_t: "Suporte e Reservas",
    ft_docs_t: "Documentos Legais",
    ft_l1: "Termos de Reserva Direta (Unidades TB)",
    ft_l2: "Termos do Pacote Conveniência",
    ft_l3: "Termos de Assinatura Corporativa",
    ft_l4: "Política de Privacidade e LGPD",
    ft_copy: "© 2026 TourBrazil — Todos os direitos reservados.",
    partner_prefix: "Ecossistema Parceiro: "
  },
  en: {
    brand_sub: "Executive & Corporate Stays",
    nav_acc: "Accommodations",
    nav_sim: "Simulator",
    nav_plans: "Corporate Plans",
    nav_gov: "Governance & LGPD",
    hero_eyebrow: "SÃO PAULO • EXECUTIVE HOSPITALITY & CORPORATE MANAGEMENT",
    hero_title: "Private Accommodations & Smart Corporate Stay Management",
    hero_desc: "Proprietary units designed for consultants and technical teams in North Zone São Paulo, combined with monthly corporate stay curation and management across Brazil.",
    hero_btn1: "View Accommodations",
    hero_btn2: "Corporate Plans",
    hero_card_title: "TourBrazil Operational Standard",
    hero_card_1: "Direct booking with zero third-party platform fees",
    hero_card_2: "On-demand nationwide coverage with centralized management",
    hero_card_3: "Operational transparency, electronic contracts & legal security",
    hero_card_4: "Direct check-in with strict guest & corporate ID verification",
    sec_acc_title: "Our Accommodations",
    sec_acc_l1: "North Zone São Paulo / Expo Center Norte / Anhembi District",
    sec_acc_l2: "Guarulhos (GRU) / Brás & 25 de Março Shopping Districts",
    btn_photos1: "View 7 Photos",
    btn_photos2: "View 8 Photos",
    hp1_badge: "UNIT HP1 • UP TO 3 GUESTS",
    hp1_title: "Exclusive Ground-Floor Studio (HP1)",
    hp1_desc: "Independent ground-floor access, quiet environment with 3 single beds, dedicated workstation, equipped kitchen, 24h laundromat 50m away, and garage (small vehicle).",
    hp1_li1: "Capacity up to 3 guests (3 single beds)",
    hp1_li2: "Dedicated workstation + high-speed Wi-Fi",
    hp1_li3: "Equipped kitchen and coffee station",
    hp1_li4: "internal garage (small vehicle) & 24h laundry 50m away",
    hp1_p1_lbl: "1 Guest / night",
    hp1_p1_val: "R$ 180.00",
    hp1_p2_lbl: "2 or 3 Guests / night",
    hp1_p2_val: "R$ 225.00",
    hp2_badge: "UNIT HP2 • SUPERIOR COMFORT",
    hp2_title: "TourBrazil Corporate — Exclusive Unit (HP2)",
    hp2_desc: "Clean and organized environment (entire unit up to 2 guests), integrated living & kitchen, private suite, guest half-bath, workstation, washer/dryer, and garage (small vehicle).",
    hp2_li1: "Exclusive entire unit for up to 2 guests",
    hp2_li2: "Private washer & dryer + equipped kitchen & integrated living area",
    hp2_li3: "Easy access to Marginal Tietê, Fernão Dias, Dutra & Guarulhos",
    hp2_li4: "internal garage (small vehicle)",
    hp2_p1_lbl: "Single rate / night",
    hp2_p1_val: "R$ 270.00",
    pkg_title: "Optional: Exclusive Convenience Package",
    pkg_desc: "Round-trip private airport transfer (Guarulhos or Campo de Marte), flexible check-in/out hours, and a 2-hour Guided Walking Safari.",
    pkg_btn: "Inquire Price",
    btn_book: "Book Now",
    exp_badge: "NATIONAL EXPANSION",
    exp_title: "New Corporate Destinations in Brazil",
    exp_desc: "We are expanding our network of proprietary and vetted partner properties to serve regional demands, corporate projects, events, and mobile teams across Brazil.",
    exp_li1: "Deployment priority based on corporate demand",
    exp_li2: "Dedicated curation for companies and technical teams",
    exp_li3: "Open waitlist for new cities and industrial hubs",
    exp_avail_lbl: "Availability",
    exp_avail_val: "Open Waitlist",
    exp_btn: "Suggest City for Waitlist",
    sim_title: "Direct Booking Simulator",
    sim_sub: "Calculate your stay at proprietary units. For stays ≥ 40 days, biweekly cleaning and linen refresh are automatically calculated (complimentary for Executive & Pilot subscribers).",
    sim_u_lbl: "Select accommodation",
    sim_u1: "Exclusive Ground-Floor Studio (HP1) — R$ 180/night",
    sim_u2: "TourBrazil Corporate (HP2) — R$ 270/night",
    sim_in_lbl: "Check-in (after 3:00 PM)",
    sim_out_lbl: "Check-out (by 10:00 AM)",
    sim_g_lbl: "Number of guests",
    sim_g1: "1 Guest",
    sim_g2: "2 Guests",
    sim_g3: "3 Guests (HP1 only)",
    sim_c_lbl: "Active Corporate Code (Executive / Pilot)",
    sim_c_ph: "Ex: TB-EXEC2026",
    sim_btn: "Proceed to Booking",
    plans_title: "TourBrazil Executive & Groups",
    plans_sub: "Quarterly-cycle monthly subscription plans for centralized management, curation, and operational support of corporate travel across Brazil.",
    p1_tag: "ENTRY • AGILE MANAGEMENT",
    p1_name: "Standard Plan",
    p1_price: "R$ 690",
    p1_unit: "/month",
    p1_cycle: "Closed 3-month quarterly cycle (R$ 2,070.00 per quarter).",
    p1_li1: "Non-cumulative monthly allowance for up to 10 guests/month",
    p1_li2: "+ 6 bonus credits exclusively in the 1st month",
    p1_li3: "Property search, curation, and direct forwarding",
    p1_li4: "Corporate desk and operational support",
    p1_btn: "Subscribe Standard Plan",
    p2_tag: "MOST POPULAR • BENEFIT",
    p2_name: "Executive Plan",
    p2_price: "Upon Request",
    p2_cycle: "Quarterly cycle tailored for recurring corporate operations and technical teams.",
    p2_li1: "Non-cumulative monthly allowance for up to 24 guests/month",
    p2_li2: "+ 10 bonus credits exclusively in the 1st month",
    p2_li3: "EXCLUSIVE BENEFIT: Biweekly cleaning & linen change 100% included on stays ≥ 40 days",
    p2_li4: "Sanitization & linen refresh included on staff swaps ≥ 28 days",
    p2_btn: "Inquire Executive Plan",
    p3_tag: "HIGH DEMAND • PROJECTS & INFRASTRUCTURE",
    p3_name: "Pilot Plan",
    p3_price: "Upon Request",
    p3_cycle: "Dedicated quarterly cycle for engineering, infrastructure, and large teams.",
    p3_li1: "Non-cumulative monthly allowance for up to 50 guests/month",
    p3_li2: "+ 16 bonus credits exclusively in the 1st month",
    p3_li3: "EXCLUSIVE BENEFIT: Biweekly cleaning & linen change 100% included on stays ≥ 40 days",
    p3_li4: "Sanitization & linen refresh included on swaps ≥ 28 days + top priority",
    p3_btn: "Inquire Pilot Plan",
    gov_title: "Governance, Electronic Contracts & LGPD",
    gov_sub: "Full contractual transparency and legal compliance across all corporate stays and management services.",
    d1_t: "Direct Booking Terms (own Units)",
    d1_d: "Stay rules, corporate documentation, quiet hours, prohibitions, 40+ day cleaning, and express termination clause.",
    d2_t: "Exclusive Convenience Package",
    d2_d: "Scope of private Guarulhos or Campo de Marte airport transfers, flexible check-in/out hours, and 2h Guided Walking Safari.",
    d3_t: "Corporate Subscription Terms",
    d3_d: "Scope of Standard, Executive & Pilot plans, non-cumulative allowances, benefits, and non-liability clause.",
    d4_t: "Privacy Policy & LGPD",
    d4_d: "Personal and corporate data processing, document retention, electronic consent audit trail, and statutory rights.",
    btn_read: "Read Full Instrument",
    ft_desc: "Private accommodations and smart corporate stay management with legal certainty and operational excellence in São Paulo/SP.",
    ft_sup_t: "Support & Bookings",
    ft_docs_t: "Legal Documents",
    ft_l1: "Direct Booking Terms (TB Units)",
    ft_l2: "Convenience Package Terms",
    ft_l3: "Corporate Subscription Terms",
    ft_l4: "Privacy Policy & LGPD",
    ft_copy: "© 2026 TourBrazil — All rights reserved.",
    partner_prefix: "Partner Ecosystem: "
  }
};

const LEGAL_DOCS = {
  doc1: {
    title: "TERMOS DE RESERVA DIRETA, CONTRATO ELETRÔNICO E POLÍTICA DE CONVIVÊNCIA — UNIDADES TOURBRAZIL",
    paragraphs: [
      "Instrumento contratual eletrônico aplicável às reservas diretas nas unidades exclusivas da TourBrazil em São Paulo/SP (Studio Térreo Exclusivo — HP1 e TourBrazil Corporativo — HP2).",
      "1. Objeto e Natureza da Locação: A presente contratação refere-se à locação por temporada (nos termos do art. 48 da Lei nº 8.245/1991) ou hospedagem corporativa de curta e média duração nas unidades exclusivas administradas pela TourBrazil (doravante denominadas \"Unidades Próprias\") em São Paulo/SP, com ocupação estritamente limitada à capacidade máxima informada na respectiva acomodação.",
      "2. Confirmação, Pagamento e Identificação Obrigatória (Pessoa Física e Jurídica): A reserva somente será considerada confirmada após a compensação do pagamento integral pela plataforma oficial de pagamento disponibilizada pela TourBrazil e o envio obrigatório, por e-mail (tourbrazil.saopaulo@gmail.com) antes do check-in, dos dados completos e documento oficial com foto (RG, CNH ou Passaporte) de todos os hóspedes ou colaboradores que ingressarão no imóvel.",
      "Pessoa Jurídica (Empresas): Quando a contratação for realizada por empresa, será igualmente obrigatório o envio por e-mail, após a contratação e antes do check-in, do Cartão CNPJ, Contrato Social (ou estatuto/ato constitutivo atualizado) e documento oficial de identificação do representante legal ou gestor responsável pela solicitação. É expressamente vedado o acesso ou pernoite de terceiros não cadastrados ou visitantes.",
      "3. Horários de Entrada e Saída: O check-in padrão ocorre a partir das 15h00 e o check-out até às 10h00, salvo contratação expressa do Pacote Conveniência Exclusivo ou autorização formal por escrito sujeita à disponibilidade operacional e taxa adicional.",
      "4. Política de Cancelamento, Alteração e No-Show: (a) Cancelamento com antecedência igual ou superior a 7 (sete) dias corridos do check-in: Reembolso de 90% (noventa por cento) do valor pago, descontada a taxa administrativa padrão de 10% (dez por cento) referente aos custos operacionais e de processamento financeiro, ou conversão de 100% (cem por cento) em crédito para remarcação em até 90 dias. (b) Cancelamento com menos de 7 (sete) dias corridos do check-in ou No-Show (não comparecimento): Retenção de 50% (cinquenta por cento) do valor total da reserva a título de multa compensatória e bloqueio de agenda, sendo restituído ou creditado o saldo remanescente, salvo em estadias de 1 a 2 diárias, hipótese em que a retenção será integral da primeira diária. (c) Saída Antecipada: A desocupação voluntária antes do término do período contratado não gera direito a reembolso das diárias remanescentes.",
      "5. Regras de Convivência, Lei do Silêncio e Vedações Absolutas: O contratante e os ocupantes obrigam-se a zelar pela integridade do imóvel, mobiliário e equipamentos, cumprindo rigorosamente as normas abaixo sob pena de rescisão imediata: (i) Lei do Silêncio Noturno (São Paulo/SP): Observância obrigatória ao horário de silêncio compreendido entre 22h00 e 08h00, nos termos da legislação municipal vigente em São Paulo/SP; (ii) Proibição de Veículos Elétricos e Híbridos na Rede Interna: É expressamente vedado conectar ou carregar veículos elétricos ou híbridos em qualquer tomada convencional da unidade ou da garagem, sob pena de multa imediata e responsabilização integral por sobrecarga e danos à rede elétrica; (iii) Proibição de Fumo, Eventos, Animais e Uso Comercial: São terminantemente proibidos eventos, festas, reuniões comerciais, qualquer uso comercial do imóvel, fotografias ou filmagens comerciais, animais de estimação de qualquer porte ou espécie, bem como o consumo de substâncias ilícitas ou cigarros de qualquer natureza (incluindo cigarros eletrônicos, vapes, narguilé e similares) no interior ou nas dependências das unidades.",
      "6. Responsabilidade Civil Solidária, Sinistros, Incêndio e Queima de Equipamentos: Nos termos dos artigos 186, 927, 932, inciso III (responsabilidade objetiva do empregador por atos de seus empregados, serviçais e prepostos) e 942 do Código Civil Brasileiro, bem como do artigo 23, incisos II e III da Lei nº 8.245/1991, a empresa contratante, seus sócios/representantes legais e os ocupantes respondem solidariamente e de forma imediata por todo e qualquer dano causado ao imóvel, áreas comuns, mobiliário ou terceiros.",
      "Incêndio, Explosão e Danos Estruturais: Em caso de incêndio, princípio de incêndio, explosão ou destruição total ou parcial decorrente de ação, omissão, imprudência ou negligência dos ocupantes, a empresa contratante e seus sócios assumem responsabilidade civil solidária imediata pela reparação integral dos prejuízos materiais e lucros cessantes pelo período de interdição da unidade.",
      "Queima de Eletrodomésticos e Eletrônicos: A queima, curto-circuito ou avaria de eletrodomésticos, eletroportáteis, chuveiros ou equipamentos eletrônicos decorrentes de mau uso, sobrecarga ou conexão em tensão incompatível (110V/220V) será integralmente ressarcida pelo contratante pelo valor de reposição de mercado.",
      "Taxa de Acompanhamento de Manutenção e Reparos: Eventuais danos materiais, extravio de chaves ou controles remotos, necessidade de desodorização por fumo (multa de R$ 500,00) ou limpeza extraordinária serão cobrados do contratante, acrescidos da taxa operacional fixa de R$ 70,00 (setenta reais) por dia pelo tempo despendido na realização do acompanhamento ou providenciamento da referida manutenção.",
      "7. Limpeza Intermediária e Troca de Enxoval (Estadias ≥ 40 dias): Nas estadias inferiores a 40 (quarenta) dias, a limpeza e a conservação diária do imóvel incumbem exclusivamente aos ocupantes. Para estadias iguais ou superiores a 40 (quarenta) dias consecutivos, torna-se obrigatória a realização de limpeza intermediária e troca/higienização de enxoval a cada 15 (quinze) dias, em dia útil e horário comercial previamente agendado pela equipe da TourBrazil: (a) Unidades com Máquina Lava e Seca (HP2): São fornecidos 2 (dois) jogos completos de cama e banho por hóspede no check-in, cabendo a lavagem cotidiana aos ocupantes e a higienização/troca profissional à equipe da TourBrazil nas visitas quinzenais ou no check-out; (b) Unidades sem Máquina Interna (HP1): O recolhimento do jogo usado e a entrega do jogo higienizado ocorrem a cada 15 (quinze) dias pela equipe da TourBrazil em horário previamente agendado.",
      "Benefício Exclusivo nas Unidades Próprias TourBrazil (Planos Executive e Pilot): Exclusivamente para empresas com assinatura ativa nas modalidades Executive ou Pilot que contratarem reservas diretas nas unidades próprias administradas pela TourBrazil em São Paulo/SP (Unidades TB), ficam desbloqueados os seguintes benefícios operacionais sem custo adicional: Isenção na 1ª Solicitação Mensal de Limpeza e Enxoval para Substituição (Estadias ≥ 28 dias) — embora a simples atualização cadastral de substituição de colaborador (comunicada com antecedência mínima de 24 horas e envio antecipado do documento oficial antes do ingresso) seja isenta de taxa administrativa, eventual solicitação de limpeza e troca de enxoval para a entrada do novo integrante fica isenta de custo adicional 1 (uma) vez a cada período de 30 (trinta) dias exclusivamente para assinantes Executive ou Pilot (solicitações adicionais no mesmo mês geram o custo adicional correspondente de limpeza e enxoval). O Plano Standard e as reservas diretas avulsas sem assinatura Executive ou Pilot não contemplam as isenções previstas nesta cláusula, aplicando-se a cobrança adicional correspondente prevista nos Termos de Reserva Direta.",
      "Substituição de Colaboradores (Estadias ≥ 28 dias): Em estadias de longa duração (a partir de 28 dias consecutivos) nas unidades exclusivas da TourBrazil (Próprias), é permitida a substituição de colaboradores durante o curso da reserva, mantido o mesmo número máximo de ocupantes contratados, desde que comunicada por e-mail com antecedência mínima de 24 (vinte e quatro) horas e acompanhada do envio do documento oficial do novo integrante antes do seu ingresso e da confirmação da saída do substituído. A simples atualização cadastral de acesso é isenta de taxa; contudo, nas estadias inferiores a 40 (quarenta) dias a manutenção do imóvel incumbe aos próprios ocupantes, e na hipótese de eventual solicitação avulsa de limpeza e troca de enxoval para entrada do substituto gerará um custo adicional de limpeza e enxoval, o qual será isento exclusivamente para empresas assinantes dos planos Executive ou Pilot (limitado a 1 limpeza e troca de enxoval por mês em caso de substituição).",
      "8.Não Cumulatividade – Em caso de reserva superior a 40 dias onde já tem a troca/higienização de enxoval periódica conforme clausula acima, não haverá cumulatividade no fornecimento do mesmo serviço na hipótese de substituição de hóspedes na hospedagem, cabendo ao contratante optar por uma ou outra, podendo antecipar para a que vencer primeiro ou adiar, vedada a cumulação com outras datas vincendas programadas do contrato.",
      "9. Cláusula Resolutiva Expressa e Desocupação Imediata por Infração Grave: Nos termos dos artigos 408 e 474 do Código Civil Brasileiro, o descumprimento de qualquer obrigação essencial prevista neste instrumento — especialmente o ingresso ou pernoite de pessoas não cadastradas acima da lotação contratada (constatado por controle de acesso ou câmeras externas), a substituição de colaborador sem comunicação prévia e sem envio antecipado de documentos, o consumo de cigarros/vapes/narguilé no interior do imóvel, o carregamento de veículos elétricos ou a violação da Lei do Silêncio — operará como condição resolutiva expressa, acarretando a rescisão imediata e de pleno direito da reserva. Notificada a empresa contratante ou o responsável cadastrado por WhatsApp ou e-mail, deverá ocorrer a desocupação integral do imóvel no prazo máximo de 2 (duas) horas, com perda integral (100%) dos valores pagos referentes às diárias remanescentes a título de cláusula penal compensatória, sem prejuízo da cobrança de multa equivalente a 2 (duas) diárias vigentes por dia e por ocupante irregular excedente, reparação de danos e adoção das medidas policiais e judiciais cabíveis (art. 59, § 1º, III da Lei nº 8.245/1991)."
      "10. Não Cumulatividade, Em caso de reserva ≥ 40 dias onde já tem a troca/higienização de enxoval periódica conforme clausula acima, não haverá cumulatividade no fornecimento do mesmo serviço na hipótese de substituição de hóspedes na hospedagem, cabendo ao contratante optar por uma ou outra, podendo antecipar para a que vencer primeiro ou adiar, vedada a cumulação com outras datas vincendas
    ]
    
  },
  doc2: {
    title: "REGRAS DO PACOTE CONVENIÊNCIA EXCLUSIVO (OPCIONAL)",
    paragraphs: [
      "1. Escopo do Serviço Adicional: O Pacote Conveniência Exclusivo é um serviço opcional contratado de forma individual por hóspede e compreende exclusivamente:",
      "• Traslado Privativo (Transfer GRU ou RTE): Traslado privativo entre o Aeroporto Internacional de São Paulo/Guarulhos (GRU) ou Campo de Marte (RTE) e a unidade da TourBrazil reservada, bem como traslado de retorno da unidade até o respectivo aeroporto (GRU ou RTE) na saída, conforme horários de voo informados previamente com antecedência mínima de 48 horas;",
      "• Flexibilidade de Horários: Direito a Early Check-in (a partir das 10h00) ou Late Check-out (até às 16h00), condicionado à logística operacional da data;",
      "• Safari a Pé Guiado (2 horas): Roteiro de ambientação local acompanhado por anfitrião/guia credenciado pela TourBrazil para apresentação da infraestrutura do entorno (transporte, alimentação e serviços essenciais).",
      "2. Condições Específicas: O valor é individual e intransferível. O não comparecimento ao ponto previamente combinado sem aviso prévio de alteração não gera reembolso proporcional. O cancelamento deste pacote segue os mesmos prazos da reserva principal (item 4 dos Termos de Reserva Direta)."
    ]
  },
  doc3: {
    title: "CONDIÇÕES GERAIS DOS PLANOS DE ASSINATURA CORPORATIVA — TOURBRAZIL EXECUTIVE & GROUPS",
    paragraphs: [
      "Contrato eletrônico aplicável às modalidades de assinatura mensal/trimestral Standard, Executive e Pilot para gestão centralizada de hospedagens corporativas.",
      "1. Natureza, Escopo Específico dos Serviços e Ausência de Responsabilidade Solidária ou Subsidiária: Os Planos de Assinatura Mensal TourBrazil Executive & Groups (modalidades Standard, Executive e Pilot) consistem exclusivamente na prestação especializada de serviços corporativos de pesquisa, seleção e curadoria de acomodações compatíveis com a localização e o perfil operacional solicitados pela contratante; encaminhamento das opções e condições comerciais; gestão centralizada e organização do cronograma de reservas; conferência documental de hóspedes e suporte operacional ao acompanhamento das solicitações para equipes técnicas, executivos e grupos empresariais.",
      "Ausência de Intermediação Financeira e Autonomia de Contratação: A TourBrazil não realiza pagamentos de diárias em nome da contratante nem atua como intermediadora financeira de plataformas digitais, hotéis ou anfitriões terceiros. Finalizada a seleção e o encaminhamento da reserva, cabe única, livre e exclusivamente à contratante decidir pela efetivação da contratação e realizar o pagamento diretamente na plataforma de hospedagem ou junto ao estabelecimento indicado, ou ainda solicitar nova busca dentro de sua franquia mensal.",
      "Exclusão Expressa de Responsabilidade: A TourBrazil não possui qualquer responsabilidade solidária ou subsidiária pelos serviços de hospedagem, políticas de cancelamento, cobranças, disponibilidade, conservação ou eventuais falhas prestadas por plataformas digitais, hotéis ou anfitriões terceiros.",
      "2. Modalidades de Planos, Franquias Mensais e Critério de Créditos: A contratante optará, no momento da adesão, por uma das três modalidades abaixo, sujeitas ao critério comum de contabilização de 1 (um) crédito para cada 2 (dois) hóspedes atendidos em uma mesma solicitação/reserva: (a) Plano Standard: Investimento mensal de R$ 690,00 em ciclo mínimo fechado de 3 (três) meses (totalizando R$ 2.070,00 por trimestre). Contempla franquia mensal regular para gestão de até 10 (dez) hóspedes por mês,acrescida de 6 (seis) hóspedes bônus (equivalentes a 3 créditos) concedidos exclusivamente durante o 1º (primeiro) mês do primeiro trimestre contratado. (b) Plano Executive: Contratação sob proposta comercial dedicada (ciclo trimestral). Contempla franquia mensal regular para gestão de até 24 (vinte e quatro) hóspedes por mês, acrescida de 10 (dez) hóspedes bônus (equivalentes a 5 créditos) concedidos exclusivamente durante o 1º (primeiro) mês do primeiro trimestre contratado. (c) Plano Pilot: Contratação sob proposta comercial dedicada para grandes operações e equipes de campo (ciclo trimestral). Contempla franquia mensal regular para gestão de até 50 (cinquenta) hóspedes por mês, acrescida de 16 (dezesseis) hóspedes bônus (equivalentes a 8 créditos) concedidos exclusivamente durante o 1º (primeiro) mês do primeiro trimestre contratado.",
      "3. Regra Estrita de Não Acúmulo Mensal e Vigência dos Bônus: A franquia de atendimento é estritamente mensal. Encerrado cada período de 30 (trinta) dias, eventuais saldos de hóspedes ou créditos bônus não utilizados expiram automaticamente e não são cumulativos para os meses subsequentes, abrindo-se apenas a nova franquia regular do mês seguinte. Os hóspedes bônus (6 no Standard, 10 no Executive e 16 no Pilot, equivalentes a 3, 5 e 8 créditos) vigoram exclusivamente nos primeiros 30 (trinta) dias (1º mês) do contrato inicial. A partir do segundo mês (meses 2 e 3 do ciclo inicial e renovações subsequentes), o plano passa a operar exclusivamente com a franquia regular contratada (10, 24 ou 50 hóspedes mensais), sem concessão de novos bônus. A partir do quarto mês (renovações subsequentes), o plano passa a operar exclusivamente com a franquia regular contratada (10, 24 ou 50 hóspedes mensais), sem concessão de novos bônus.",
      "4. Benefício Exclusivo nas Unidades Próprias TourBrazil (Planos Executive e Pilot): Exclusivamente para empresas com assinatura ativa nas modalidades Executive ou Pilot que contratarem reservas diretas nas unidades próprias administradas pela TourBrazil em São Paulo/SP (Unidades Próprias): (i) Limpeza Intermediária e Enxoval Quinzenal Inclusos (Estadias ≥ 40 dias): Concessão integral, sem custo adicional, das visitas quinzenais de limpeza de manutenção e troca/higienização de enxoval (realizadas a cada 15 dias) durante todo o período da estadia igual ou superior a 40 (quarenta) dias consecutivos; (ii) Limpeza e Enxoval Inclusos na Substituição de Colaboradores (Estadias ≥ 28 dias): Embora a simples atualização cadastral de substituição de colaborador (comunicada com antecedência mínima de 24 horas e envio antecipado do documento oficial antes do ingresso) seja isenta de taxa administrativa, eventual solicitação de limpeza e troca/higienização de enxoval decorrente da substituição de colaborador em estadias a partir de 28 dias também é concedida sem custo adicional aos assinantes Executive ou Pilot, limitada a 1 (uma) solicitação a cada período de 30 (trinta) dias. O Plano Standard e as reservas diretas avulsas sem assinatura Executive ou Pilot não contemplam os benefícios previstos nesta cláusula, aplicando-se o custo adicional correspondente previsto nos Termos de Reserva Direta.",
      "5. Documentação Empresarial Obrigatória na Adesão: Para ativação da franquia mensal e liberação do código corporativo de identificação, a empresa contratante obriga-se a encaminhar por e-mail (tourbrazil.saopaulo@gmail.com), após a confirmação do pagamento, o Cartão CNPJ, o Contrato Social (ou estatuto/ato constitutivo atualizado) e o documento oficial de identificação do representante legal ou gestor responsável pela conta corporativa.",
      "6. Remissão Obrigatória às Regras das Unidades TB (Reservas Diretas): Sempre que a empresa assinante contratar hospedagem direta nas unidades próprias administradas pela TourBrazil em São Paulo/SP (Unidades TB — HP1 ou HP2), aplicam-se cumulativamente todas as cláusulas, obrigações e penalidades previstas nos Termos de Reserva Direta, Contrato Eletrônico e Política de Convivência — Unidades TourBrazil, incluindo prazos de envio de documentação dos ocupantes antes do check-in, horário de check-out até às 10h00, observância da Lei do Silêncio (22h00 às 08h00), proibição de carregamento de veículos elétricos ou híbridos, vedações absolutas (fumo de qualquer natureza, eventos, animais e uso ou gravações comerciais), responsabilidade civil solidária imediata da empresa, sócios e ocupantes por incêndio, danos e queima de equipamentos (arts. 186, 927, 932, III e 942 do Código Civil e art. 23 da Lei nº 8.245/1991), bem como a Cláusula Resolutiva Expressa com desocupação imediata em até 2 (duas) horas.",
      "7. Vigência Trimestral, Cancelamento e Vedação à Fraude Contratual: Todas as modalidades possuem ciclo mínimo de vigência trimestral (3 meses), quitado antecipadamente por meio da plataforma oficial de pagamento disponibilizada pela TourBrazil. Ao término do ciclo trimestral, o plano poderá ser renovado por igual período mediante nova quitação, operando com a franquia regular da respectiva modalidade. Em caso de rescisão antecipada imotivada por iniciativa da contratante durante o trimestre em curso, não haverá restituição dos valores já quitados referentes ao ciclo contratado. Os créditos bônus do primeiro trimestre são concedidos uma única vez por CNPJ ou grupo econômico; eventual cancelamento seguido de nova contratação pelo mesmo CNPJ, sócios ou empresas coligadas no prazo de 180 (cento e oitenta) dias será considerado reativação de cadastro, não gerando direito a novos bônus de adesão."
    ]
  },
  doc4: {
    title: "POLÍTICA DE PRIVACIDADE E PROTEÇÃO DE DADOS PESSOAIS (LGPD)",
    paragraphs: [
      "Última atualização: Dezembro de 2026. A TourBrazil, por meio desta Política de Privacidade e Proteção de Dados Pessoais, estabelece as regras aplicáveis ao tratamento de dados pessoais realizados no site e na prestação dos serviços de hospedagem exclusiva e gestão corporativa de reservas oferecidos, em conformidade com a Lei nº 13.709/2018 – Lei Geral de Proteção de Dados Pessoais (LGPD).",
      "1. DADOS COLETADOS: Para utilização do site e contratação dos serviços, poderão ser coletados, conforme a necessidade de cada operação: Nome completo, CPF, RG, CNH, Passaporte ou outros documentos oficiais de identificação; Razão social, CNPJ, contrato social ou ato constitutivo atualizado e dados do representante legal da empresa contratante; Endereço, telefone/WhatsApp e e-mail; Informações necessárias à reserva de hospedagem, logística de traslados, check-in, check-out e gestão corporativa; Documentos enviados pelo cliente para verificação cadastral, segurança patrimonial e execução do serviço; Dados de terceiros (colaboradores, executivos ou acompanhantes) informados pelo contratante para hospedagem e acesso às unidades; Informações relacionadas ao pedido, pagamento e atendimento; Dados técnicos de acesso ao site, como endereço IP, data, horário, navegador, dispositivo e registros eletrônicos de aceite (trilha de auditoria); Informações obtidas por meio de cookies essenciais de funcionamento e segurança. O cliente é integralmente responsável pela exatidão, veracidade e legitimidade dos dados e documentos fornecidos, inclusive quando informar dados pessoais de colaboradores ou terceiros hospedados sob sua responsabilidade, declarando possuir autorização ou base legal para tanto.",
      "2. FINALIDADES DO TRATAMENTO: Os dados pessoais poderão ser tratados para: Identificação, verificação cadastral e segurança de acesso às acomodações; Análise, execução e acompanhamento das reservas diretas e contratos de gestão corporativa; Organização de serviços adicionais contratados (traslado privativo e ambientação local); Comunicação com o cliente sobre reservas, check-in, check-out, pagamentos e suporte operacional; Processamento de cobranças por meio de plataforma oficial de pagamento e cumprimento de obrigações fiscais e legais; Atendimento de solicitações e suporte; Prevenção a fraudes, registro de aceite eletrônico e prevenção contra utilização indevida do site; Cumprimento de obrigações legais ou regulatórias e melhoria da segurança e funcionamento da plataforma.",
      "3. BASES LEGAIS: O tratamento dos dados poderá ocorrer, conforme o caso, com fundamento nas bases legais previstas na LGPD (arts. 7º e 11), especialmente para: execução de contrato ou de procedimentos preliminares relacionados à contratação; cumprimento de obrigação legal ou regulatória; exercício regular de direitos; prevenção à fraude e garantia da segurança patrimonial e dos hóspedes; legítimo interesse; e consentimento do titular, quando essa for a base legal necessária.",
      "4. COMPARTILHAMENTO DE DADOS: Os dados poderão ser compartilhados, estritamente quando necessário à execução do serviço ou ao cumprimento de obrigação legal, com: Unidades de hospedagem parceiras homologadas pela TourBrazil para execução da reserva corporativa; Prestadores de serviços tecnológicos, operacionais, de transporte privativo ou de suporte; Instituições financeiras e plataformas oficiais de pagamento para processamento financeiro; Autoridades públicas, policiais, judiciais ou administrativas, quando legalmente exigido. A TourBrazil não comercializa dados pessoais de seus clientes.",
      "5. ARMAZENAMENTO, GUARDA E ELIMINAÇÃO DE DADOS E DOCUMENTOS: Os dados pessoais e documentos de identificação fornecidos pelo cliente serão armazenados em ambiente seguro pelo período necessário ao cumprimento das finalidades para as quais foram coletados, à execução dos serviços contratados e ao cumprimento das obrigações legais, fiscais, regulatórias ou ao exercício regular de direitos, observados os princípios e requisitos da LGPD. Após o cumprimento das finalidades e prazos aplicáveis, os dados e documentos poderão ser eliminados ou anonimizados, ressalvadas as hipóteses legais de conservação.",
      "6. DIREITOS DO TITULAR E ACEITE ELETRÔNICO: Nos termos da LGPD, o titular poderá solicitar confirmação da existência de tratamento, acesso, correção de dados incompletos ou inexatos, informações sobre compartilhamento, anonimização, bloqueio ou eliminação de dados tratados com base no consentimento, bem como a revogação deste, ressalvadas as hipóteses legais de guarda obrigatória. Ao marcar a caixa de aceite eletrônico no site, o contratante manifesta sua concordância expressa e autoriza o registro de seu nome/razão social, CPF/CNPJ, data, horário e endereço IP como evidência jurídica válida (art. 10, § 2º da MP nº 2.200-2/2001).",
      "7. COOKIES, ALTERAÇÕES E CONTATO: O site poderá utilizar cookies essenciais para funcionamento, segurança e prevenção a fraudes. Esta Política poderá ser atualizada periodicamente. Para dúvidas, solicitações ou exercício de direitos relacionados ao tratamento de dados pessoais: E-mail: tourbrazil.saopaulo@gmail.com | Telefone/WhatsApp: +55 11 91497-0366 | TourBrazil — São Paulo/SP."
    ]
  }
};

document.addEventListener("DOMContentLoaded", () => {
  initDates();
  syncLiveCalendars();
  applyLanguage("pt");
  updateLivePreview();
});

function initDates() {
  const inEl = document.getElementById("sim-checkin");
  const outEl = document.getElementById("sim-checkout");
  if (!inEl || !outEl) return;

  const toLocalISO = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minCheckinStr = toLocalISO(tomorrow);

  const defaultOut = new Date();
  defaultOut.setDate(defaultOut.getDate() + 5);
  const defaultOutStr = toLocalISO(defaultOut);

  inEl.min = minCheckinStr;
  outEl.min = defaultOutStr;

  inEl.value = minCheckinStr;
  outEl.value = defaultOutStr;
}

async function syncLiveCalendars() {
  if (typeof window.forceSyncCalendars === "function") {
    await window.forceSyncCalendars();
  }
}

function toggleLanguage() {
  const next = currentLang === "pt" ? "en" : "pt";
  applyLanguage(next);
}

function applyLanguage(lang) {
  currentLang = lang;
  const dict = I18N[lang] || I18N.pt;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (dict[key]) el.textContent = dict[key];
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (dict[key]) el.setAttribute("placeholder", dict[key]);
  });
  const btn = document.getElementById("btn-lang-toggle");
  if (btn) btn.textContent = lang === "pt" ? "EN | PT" : "PT | EN";

  const partnerLink = document.getElementById("partner-ecosystem-link");
  if (partnerLink) {
    if (lang === "pt") {
      partnerLink.href = "https://cartoriobrasilonline.com.br";
      partnerLink.textContent = "Cartório Brasil Online — Certidões e Documentação Digital";
    } else {
      partnerLink.href = "https://cartoriobrasilonline.com";
      partnerLink.textContent = "Cartório Brasil Online — Digital Certificates & Apostille";
    }
  }
  updateLivePreview();
}

let activeGal = [];
let activeIdx = 0;

function openGallery(unit) {
  activeGal = GALLERIES[unit] || [];
  activeIdx = 0;
  renderCarousel();
  document.getElementById("modal-gallery").style.display = "flex";
}

function moveCarousel(step) {
  if (!activeGal.length) return;
  activeIdx = (activeIdx + step + activeGal.length) % activeGal.length;
  renderCarousel();
}

function renderCarousel() {
  const item = activeGal[activeIdx];
  const img = document.getElementById("carousel-img");
  const cap = document.getElementById("carousel-caption");
  const cnt = document.getElementById("carousel-counter");
  img.src = "./" + item.src;
  img.onerror = function () { this.onerror = null; this.src = item.src; };
  cap.textContent = currentLang === "pt" ? item.pt : item.en;
  cnt.textContent = (activeIdx + 1) + " / " + activeGal.length;
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.style.display = "none";
}

function selectUnitAndScroll(unit) {
  const sel = document.getElementById("sim-unit");
  if (sel) sel.value = unit;
  updateLivePreview();
  document.getElementById("simulador").scrollIntoView({ behavior: "smooth" });
}

function isRangeBlocked(unit, startStr, endStr) {
  const list = (window.tbLiveBlocked && window.tbLiveBlocked[unit]) || liveBusyDates[unit] || [];
  const s = new Date(startStr + "T00:00:00");
  const e = new Date(endStr + "T00:00:00");
  return list.some((b) => {
    const bs = new Date(b.start + "T00:00:00");
    const be = new Date(b.end + "T00:00:00");
    return s < be && e > bs;
  });
}

function hasFairInRange(startStr, endStr) {
  const s = new Date(startStr + "T00:00:00");
  const e = new Date(endStr + "T00:00:00");
  return CONFIG.fairDates.find((f) => {
    const fs = new Date(f.start + "T00:00:00");
    const fe = new Date(f.end + "T00:00:00");
    return s <= fe && e >= fs;
  });
}

function computeQuote() {
  const unit = document.getElementById("sim-unit").value;
  const checkin = document.getElementById("sim-checkin").value;
  const checkout = document.getElementById("sim-checkout").value;
  let guests = parseInt(document.getElementById("sim-guests").value, 10) || 1;
  const code = (document.getElementById("sim-code").value || "").trim().toUpperCase();

  if (unit === "hp2" && guests > 2) guests = 2;

  if (!checkin || !checkout) return { valid: false };
  const d1 = new Date(checkin + "T00:00:00");
  const d2 = new Date(checkout + "T00:00:00");
  const nights = Math.round((d2 - d1) / 86400000);
  if (nights <= 0) return { valid: false };

  const blocked = isRangeBlocked(unit, checkin, checkout);
  const fair = hasFairInRange(checkin, checkout);

  let baseNight = unit === "hp1"
    ? (guests === 1 ? CONFIG.rates.hp1.single : CONFIG.rates.hp1.multi)
    : CONFIG.rates.hp2.single;

  if (fair) {
    baseNight = Math.max(baseNight, CONFIG.rates.hp1.fair);
  }
  const checkinDateTime = new Date(checkin + "T15:00:00");
  if (checkinDateTime.getTime() < Date.now() + 24 * 60 * 60 * 1000) {
    return {
      valid: false,
      message: currentLang === "pt"
        ? "⚠️ Antecedência mínima de 24 horas: selecione uma data de check-in a partir de amanhã."
        : "⚠️ Minimum 24-hour advance notice required: please select a check-in date starting from tomorrow."
    };
  }

  if (unit === "hp1" && nights < 4) {
    return {
      valid: false,
      message: currentLang === "pt"
        ? "⚠️ Estadia mínima de 4 diárias para o Studio Térreo Exclusivo (HP1)."
        : "⚠️ Minimum stay of 4 nights required for the Exclusive Ground Studio (HP1)."
    };
  }
  const staySubtotal = nights * baseNight;
  const biweeklyVisits = nights >= 40 ? Math.floor(nights / 15) : 0;
  const corpInfo = CONFIG.activeCorporateCodes[code];
  const isExempt = Boolean((corpInfo && corpInfo.freeLongStayCleaning) || (window.tbActiveSubscriber && window.tbActiveSubscriber.isencaoLimpeza));
  const cleaningTotal = isExempt ? 0 : biweeklyVisits * CONFIG.rates.biweeklyCleaningCost;

  const grandTotal = staySubtotal + cleaningTotal;

  return {
    valid: true, unit, checkin, checkout, guests, nights, blocked, fair,
    baseNight, staySubtotal, biweeklyVisits, isExempt, corpInfo, cleaningTotal, grandTotal
  };
}

function updateLivePreview() {
  const unitEl = document.getElementById("sim-unit");
  const guestsEl = document.getElementById("sim-guests");
  if (unitEl && guestsEl && unitEl.value === "hp2" && guestsEl.value === "3") {
    guestsEl.value = "2";
  }

  const q = computeQuote();
  const bdEl = document.getElementById("sim-breakdown");
  const totEl = document.getElementById("sim-total");
  const alertEl = document.getElementById("sim-alert");
  if (!bdEl || !totEl || !alertEl) return;

  if (!q.valid) {
    bdEl.textContent = currentLang === "pt" ? "Selecione datas válidas de check-in e check-out." : "Select valid check-in and check-out dates.";
    totEl.textContent = "";
    alertEl.style.display = "none";
    return;
  }

  if (q.blocked) {
    alertEl.style.display = "block";
    alertEl.textContent = currentLang === "pt"
      ? "⚠️ Período indisponível no calendário sincronizado (Airbnb/Booking.com). Escolha outras datas ou consulte a outra unidade."
      : "⚠️ Selected dates are unavailable on the synced calendar (Airbnb/Booking.com). Please choose different dates or check the other unit.";
  } else {
    alertEl.style.display = "none";
  }

  let desc = currentLang === "pt"
    ? `${q.nights} diária(s) × R$ ${q.baseNight.toFixed(2).replace(".", ",")}`
    : `${q.nights} night(s) × R$ ${q.baseNight.toFixed(2)}`;

  if (q.fair) {
    desc += currentLang === "pt" ? ` (Tarifa Feira: ${q.fair.name})` : ` (Trade Fair Rate: ${q.fair.name})`;
  }

  if (q.biweeklyVisits > 0) {
    if (q.isExempt) {
      desc += currentLang === "pt"
        ? ` + ${q.biweeklyVisits} limpeza(s) quinzenal(is) ISENTA(S) (${q.corpInfo.plan})`
        : ` + ${q.biweeklyVisits} biweekly cleaning(s) WAIVED (${q.corpInfo.plan})`;
    } else {
      desc += currentLang === "pt"
        ? ` + ${q.biweeklyVisits} limpeza(s)/enxoval quinzenal (R$ ${q.cleaningTotal.toFixed(2).replace(".", ",")})`
        : ` + ${q.biweeklyVisits} biweekly cleaning/linen (R$ ${q.cleaningTotal.toFixed(2)})`;
    }
  }

  bdEl.textContent = desc;
  totEl.textContent = (currentLang === "pt" ? "Total Estimado: " : "Estimated Total: ") + "R$ " + q.grandTotal.toFixed(2).replace(".", ",");
}

async function calculateSimulation() {
  if (!window.tbSyncDone && typeof window.forceSyncCalendars === "function") {
    await window.forceSyncCalendars();
  }
  updateLivePreview();
  const q = computeQuote();
  if (!q.valid) {
    alert(currentLang === "pt" ? "Selecione datas válidas de check-in e check-out." : "Please select valid check-in and check-out dates.");
    return;
  }
    if (q.blocked) {
    const alertEl = document.getElementById("sim-alert");
    if (alertEl) {
      alertEl.style.display = "block";
      alertEl.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    alert(currentLang === "pt"
      ? "⚠️ Período indisponível: já existe reserva confirmada no calendário oficial (Airbnb/Booking.com) para esta unidade nas datas selecionadas."
      : "⚠️ Unavailable period: there is already a confirmed booking on the official calendar (Airbnb/Booking.com) for this unit on the selected dates.");
    return;
  }
    if (window.tbActiveSubscriber) {
    const reqCredits = q.guests * 0.5;
    if (window.tbActiveSubscriber.saldoRestante < reqCredits) {
      alert(`⚠️ Saldo insuficiente no plano ${window.tbActiveSubscriber.plano}: você precisa de ${reqCredits} crédito(s) para ${q.guests} hóspede(s), mas possui ${window.tbActiveSubscriber.saldoRestante} crédito(s) disponível(is) neste mês.`);
      return;
    }
  }

  const unitName = q.unit === "hp1" ? "Studio Térreo Exclusivo (HP1)" : "TourBrazil Corporativo (HP2)";
  const summary = `${unitName} | Check-in: ${q.checkin} | Check-out: ${q.checkout} | ${q.nights} noites | ${q.guests} hóspede(s) | Total: R$ ${q.grandTotal.toFixed(2)}`;
  openLeadModal("RESERVA_DIRETA", CONFIG.asaasLinks[q.unit], summary, false);
}

function inquireConveniencePackage(unit) {
    if (window.tbActiveSubscriber) {
    const reqCredits = q.guests * 0.5;
    if (window.tbActiveSubscriber.saldoRestante < reqCredits) {
      alert(`⚠️ Saldo insuficiente no plano ${window.tbActiveSubscriber.plano}: você precisa de ${reqCredits} crédito(s) para ${q.guests} hóspede(s), mas possui ${window.tbActiveSubscriber.saldoRestante} crédito(s) disponível(is) neste mês.`);
      return;
    }
  }

  const label = unit === "hp1" ? "Studio Térreo Exclusivo (HP1)" : "TourBrazil Corporativo (HP2)";
  const msg = encodeURIComponent(`Olá! Gostaria de consultar o valor e disponibilidade do Pacote Conveniência Exclusivo (Transfer GRU/RTE + Flex Check-in/out + Safari a Pé 2h) para a unidade ${label}.`);
  window.open(`https://wa.me/${CONFIG.whatsapp}?text=${msg}`, "_blank");
}

function openWaitlistModal() {
  openLeadModal("LISTA_ESPERA", "", "Indicação de Nova Cidade Corporativa", true);
}

function openStandardPlanModal() {
  openLeadModal("PLANO_STANDARD", CONFIG.asaasLinks.standardPlan, "Plano Standard Trimestral (R$ 2.070,00 / trimestre)", false);
}

function inquireCorporatePlan(planName) {
  const msg = encodeURIComponent(`Olá! Gostaria de solicitar proposta comercial para o ${planName} (TourBrazil Executive & Groups) com Benefício Exclusivo nas Unidades Próprias.`);
  window.open(`https://wa.me/${CONFIG.whatsapp}?text=${msg}`, "_blank");
}

function openLegalDoc(docKey) {
  const doc = LEGAL_DOCS[docKey];
  if (!doc) return;
  document.getElementById("legal-modal-title").textContent = doc.title;
  const body = document.getElementById("legal-modal-body");
  body.innerHTML = "";
  doc.paragraphs.forEach((p) => {
    const pEl = document.createElement("p");
    pEl.textContent = p;
    body.appendChild(pEl);
  });
  document.getElementById("modal-legal").style.display = "flex";
}

function openLeadModal(action, redirectUrl, details, showCity) {
  modalOpenTimestamp = Date.now();
  document.getElementById("lead-action").value = action;
  document.getElementById("lead-redirect-url").value = redirectUrl;
  document.getElementById("lead-details").value = details;
  document.getElementById("lead-city-group").style.display = showCity ? "block" : "none";
  document.getElementById("lead-modal-title").textContent = showCity
    ? (currentLang === "pt" ? "Indicar Cidade para Lista de Espera" : "Suggest City for Waitlist")
    : (currentLang === "pt" ? "Identificação e Aceite Eletrônico" : "Identification & Electronic Acceptance");
  document.getElementById("modal-lead").style.display = "flex";
}

async function submitLeadForm(e) {
  e.preventDefault();
  const hp = document.getElementById("lead-hp").value;
  if (hp) return;
  const elapsed = Date.now() - modalOpenTimestamp;
  if (elapsed < 4000) {
    alert("Por favor, revise seus dados antes de confirmar.");
    return;
  }

  const name = document.getElementById("lead-name").value.trim();
  const doc = document.getElementById("lead-doc").value.trim();
  const email = document.getElementById("lead-email").value.trim();
  const phone = document.getElementById("lead-phone").value.trim();
  const city = document.getElementById("lead-city").value.trim();
  if (name.trim().split(/\s+/).length < 2) {
  alert(currentLang === "pt" ? "Informe o nome completo ou razão social." : "Please enter full name or company name.");
  return;
}
if (currentLang === "pt" && !isValidCpfCnpj(doc)) {
  alert("CPF ou CNPJ inválido. Confira os números digitados antes de prosseguir.");
  return;
}
if (phone.replace(/\D/g, "").length < 10) {
  alert(currentLang === "pt" ? "Informe um número de WhatsApp válido com DDD." : "Please enter a valid WhatsApp number with area code.");
  return;
}

  const action = document.getElementById("lead-action").value;
  const redirectUrl = document.getElementById("lead-redirect-url").value;
  const details = document.getElementById("lead-details").value;

  if (/[<>]|http|www\.|script/i.test(name + doc + city)) {
    alert("Caracteres inválidos detectados.");
    return;
  }

  const btn = document.getElementById("btn-lead-submit");
  btn.disabled = true;
  btn.textContent = currentLang === "pt" ? "Registrando aceite..." : "Recording acceptance...";

  const payload = {
    token: CONFIG.securityToken,
    website_hp: "",
    elapsedMs: elapsed,
    action: action,
    name: name,
    document: doc,
    email: email,
    phone: phone,
    city: city,
    details: details,
    userAgent: navigator.userAgent,subCode: window.tbActiveSubscriber ? window.tbActiveSubscriber.codigo : "",
    guests: document.getElementById("sim-guests")?.value || 1,
    
  };

  try {
    if (CONFIG.googleScriptUrl) {
      await fetch(CONFIG.googleScriptUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
    }
  } catch (err) {}

  btn.disabled = false;
  btn.textContent = currentLang === "pt" ? "Confirmar e Prosseguir" : "Confirm & Proceed";
  closeModal("modal-lead");

  if (redirectUrl) {
    window.open(redirectUrl, "_blank");
  } else {
    alert(currentLang === "pt"
      ? "Solicitação registrada com sucesso! Nossa equipe entrará em contato."
      : "Request successfully recorded! Our team will contact you shortly.");
  }
}

/* === CONECTIVIDADE AO VIVO .ICS (BOOKING + AIRBNB VIA FETCH) === */
(function () {
  window.tbLiveBlocked = { hp1: [], hp2: [] };
  window.tbSyncDone = false;

  async function syncLiveCalendars() {
    try {
      const resp = await fetch(CONFIG.googleScriptUrl + "?t=" + Date.now());
      const data = await resp.json();
      const map = (data && (data.bloqueios || data.blocked)) || {};
      window.tbLiveBlocked.hp1 = Array.isArray(map.hp1) ? map.hp1 : [];
      window.tbLiveBlocked.hp2 = Array.isArray(map.hp2) ? map.hp2 : [];
      liveBusyDates.hp1 = window.tbLiveBlocked.hp1;
      liveBusyDates.hp2 = window.tbLiveBlocked.hp2;
    } catch (e) {
      console.warn("Falha ao ler calendários ao vivo:", e);
    } finally {
      window.tbSyncDone = true;
      if (typeof updateLivePreview === "function") updateLivePreview();
    }
  }

  window.forceSyncCalendars = syncLiveCalendars;

  ["sim-unit", "sim-checkin", "sim-checkout"].forEach(function (id) {
    const el = document.getElementById(id);
    if (el) el.addEventListener("change", function () {
      if (typeof updateLivePreview === "function") updateLivePreview();
    });
  });
  const codeEl = document.getElementById("sim-code");
  if (codeEl) codeEl.addEventListener("change", checkSubscriberCode);
  syncLiveCalendars();
})();

