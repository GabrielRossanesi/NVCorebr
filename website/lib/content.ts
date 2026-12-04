export const productIds = ["hub", "med"] as const;
export type ProductId = (typeof productIds)[number];

interface Product {
  id: ProductId;
  name: string;
  category: string;
  description: string;
  audience: string;
}

export const products: Product[] = [
  {
    id: "hub",
    name: "NV Hub",
    category: "Gestão empresarial",
    description:
      "Organize clientes e planeje as tarefas da equipe em um só lugar.",
    audience: "Para agências, consultorias e empresas de serviços.",
  },
  {
    id: "med",
    name: "NV Med",
    category: "Gestão de escalas médicas",
    description:
      "Organize plantões por unidade e setor. Acompanhe vagas, profissionais e documentos.",
    audience: "Para equipes que gerenciam escalas e profissionais de saúde.",
  },
];

export const capabilities = [
  {
    id: "web",
    intent: "web",
    title: "Criação de sites",
    summary:
      "Apresente sua empresa com um site profissional que funciona bem no computador e no celular.",
    description:
      "Para empresas que precisam apresentar serviços, portfólio e canais de contato. Desenvolvemos sites institucionais responsivos, com navegação clara e estrutura preparada para mecanismos de busca.",
    action: "Solicitar orçamento de site",
  },
  {
    id: "landing-page",
    intent: "landing-page",
    title: "Landing pages",
    summary:
      "Capte contatos para um serviço ou campanha em uma página dedicada.",
    description:
      "Uma página dedicada a uma oferta, serviço ou campanha. Para empresas que querem captar contatos, receber pedidos de orçamento ou direcionar visitantes ao WhatsApp.",
    action: "Solicitar orçamento de landing page",
  },
  {
    id: "crm-erp",
    intent: "crm",
    title: "CRM personalizado",
    summary:
      "Centralize clientes, leads e oportunidades e acompanhe as etapas de cada venda.",
    description:
      "Para equipes comerciais que precisam acompanhar contatos e retornos sem espalhar informações em várias planilhas. O CRM segue o processo de vendas da empresa.",
    action: "Solicitar orçamento de CRM",
  },
  {
    id: "software",
    intent: "software",
    title: "Sistemas personalizados",
    summary:
      "Organize processos, informações e equipes em um sistema web feito para sua empresa.",
    description:
      "Para empresas cujas rotinas exigem ferramentas próprias. Desenvolvemos portais, painéis e sistemas internos para centralizar dados, organizar acessos e reduzir tarefas manuais.",
    action: "Solicitar orçamento de sistema",
  },
  {
    id: "erp",
    intent: "erp",
    title: "ERP sob medida",
    description:
      "Para empresas que precisam reunir áreas e rotinas administrativas em um só sistema. As etapas e os registros são definidos com a equipe para facilitar o acompanhamento da operação.",
    action: "Solicitar orçamento de ERP",
  },
  {
    id: "api",
    intent: "api",
    title: "Desenvolvimento de APIs",
    description:
      "Para empresas que precisam disponibilizar ou receber dados entre aplicações. Criamos interfaces para a troca de informações conforme as regras e permissões de cada operação.",
    action: "Solicitar orçamento de API",
  },
  {
    id: "integrations",
    intent: "integrations",
    title: "Integração de sistemas",
    description:
      "Para equipes que trabalham com ferramentas separadas, como um site e um CRM. Conectamos os sistemas para compartilhar dados e reduzir a necessidade de repetir cadastros.",
    action: "Solicitar orçamento de integração",
  },
  {
    id: "automation",
    intent: "automation",
    title: "Automações",
    description:
      "Para equipes que repetem tarefas como encaminhar solicitações ou atualizar registros. Automatizamos as etapas que podem seguir regras definidas pela empresa.",
    action: "Solicitar orçamento de automação",
  },
  {
    id: "platforms",
    intent: "software",
    title: "Portais e ferramentas internas",
    description:
      "Para empresas que precisam oferecer acesso a informações e rotinas a clientes ou equipes. Desenvolvemos portais e plataformas com telas e permissões adequadas a cada público.",
    action: "Solicitar orçamento de plataforma",
  },
] as const;

export const primaryServices = capabilities.filter(
  (service) => "summary" in service,
);

export const processSteps = [
  {
    title: "Conversa inicial",
    description:
      "Entendemos o que sua empresa precisa e quem vai usar a solução.",
  },
  {
    title: "Proposta",
    description:
      "Definimos o escopo, as prioridades e as etapas do desenvolvimento.",
  },
  {
    title: "Desenvolvimento e testes",
    description:
      "Criamos a solução, testamos os fluxos e revisamos a entrega com sua equipe.",
  },
  {
    title: "Publicação e evolução",
    description:
      "Preparamos a solução para uso e alinhamos os próximos ajustes com a empresa.",
  },
];

export interface CaseStudy {
  slug: string;
  title: string;
  client?: string;
  challenge: string;
  solution: string;
  technologies: string[];
  result: string;
  approved: boolean;
}
export const caseStudies: CaseStudy[] = []; // Publish only verified, approved content.
