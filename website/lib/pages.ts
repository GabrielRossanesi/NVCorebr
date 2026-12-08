export const pages = {
  "/": {
    title: "NV Core | Criação de sites, CRM e sistemas personalizados",
    description:
      "Criamos sites institucionais, landing pages, CRM e sistemas personalizados para empresas. Conheça nossos serviços e solicite um orçamento.",
  },
  "/solutions": {
    title: "Criação de sites, landing pages e sistemas | NV Solutions",
    description:
      "Contrate a criação de sites, landing pages, CRM, sistemas web e ERP. A NV Solutions também desenvolve APIs, integrações e automações.",
    service: "NV Solutions",
  },
  "/products": {
    title: "Produtos próprios | NV Hub e NV Med",
    description:
      "Conheça o NV Hub, plataforma de gestão empresarial, e o NV Med, sistema de gestão de escalas médicas.",
  },
  "/products/hub": {
    title: "NV Hub | Plataforma de gestão empresarial",
    description:
      "Organize clientes e tarefas da equipe em uma plataforma de gestão para agências, consultorias e empresas de serviços.",
    service: "NV Hub",
  },
  "/products/med": {
    title: "NV Med | Sistema de gestão de escalas médicas",
    description:
      "Organize plantões e profissionais por unidade e setor. Acompanhe a cobertura dos turnos e a documentação médica no NV Med.",
    service: "NV Med",
  },
  "/projects": {
    title: "Portfólio de sites e sistemas",
    description:
      "Conheça o portfólio de sites institucionais, landing pages e sistemas desenvolvidos pela NV Core e explore os produtos NV Hub e NV Med.",
  },
  "/about": {
    title: "Sobre a NV Core | Empresa de desenvolvimento de software",
    description:
      "Conheça a empresa de tecnologia que desenvolve e mantém o NV Hub e o NV Med e cria sites e sistemas sob medida pela NV Solutions.",
  },
  "/contact": {
    title: "Contato e orçamento de sites e sistemas",
    description:
      "Solicite um orçamento de site, landing page, CRM ou sistema personalizado. Conte o que precisa e fale com a NV Core pelo WhatsApp.",
  },
} as const;

export type PublicRoute = keyof typeof pages;

export function pageTitle(path: PublicRoute) {
  const { title } = pages[path];
  return title.startsWith("NV Core") ? title : `${title} — NV Core`;
}

export function publicPage(path: string) {
  return Object.hasOwn(pages, path) ? (path as PublicRoute) : undefined;
}
