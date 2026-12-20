export const navLinks = [
  { href: '/#services', label: 'Services' },
  { href: '/#cases', label: 'Use Cases' },
  { href: '/#about', label: 'Über RAUM5' },
  { href: '/#approach', label: 'Vorgehen' },
  { href: '/#contact', label: 'Kontakt' },
];

export const services = [
  {
    title: 'Data Science & Analytics',
    description:
      'Wir verwandeln Ihre Daten in messbaren Geschäftserfolg, von der explorativen Analyse bis zum Aufbau skalierbarer Datenprodukte.',
    points: [
      'Use-Case-Workshops & Datenstrategie',
      'Explorative Datenanalysen & Visualisierung',
      'Entwicklung von Machine-Learning-Modellen',
      'Aufbau von Reporting-Dashboards',
    ],
  },
  {
    title: 'Softwareentwicklung',
    description:
      'Wir entwickeln robuste und passgenaue Softwarelösungen, die Ihre datengetriebenen Prozesse optimal unterstützen und automatisieren.',
    points: [
      'Backend-Entwicklung (Python, Node.js)',
      'Daten-Pipelines und ETL-Prozesse',
      'Cloud-Architektur und MLOps',
      'Entwicklung von internen Tools und APIs',
    ],
  },
  {
    title: 'KI-Consulting',
    description:
      'Wir begleiten Sie bei der strategischen Integration von künstlicher Intelligenz in Ihre Geschäftsmodelle und Produkte.',
    points: [
      'Identifikation von KI-Potenzialen',
      'Entwicklung von KI-Prototypen & MVPs',
      'Go-to-Market-Strategien für KI-Produkte',
      'Generative AI & LLM-Integration',
    ],
  },
];

export const teamMembers = [
  {
    name: 'Martin Johannes Brucker',
    role: 'Co-Founder · Data Science & Applied AI',
    description:
      'Spezialisiert auf Datenanalyse, Visualisierung und die Entwicklung von Datenprodukten. Bringt umfassende Erfahrung aus Projekten zur Digitalisierung von Prozessen im Gesundheits- und öffentlichen Sektor mit.',
    skills: [
      'Data Science & Analytics',
      'Prototyping',
      'Datenvisualisierung',
      'Prozessdigitalisierung',
    ],
    imageId: 'team-martin-brucker',
  },
  {
    name: 'Frederik Brinkmann',
    role: 'Co-Founder · Business & AI Strategy',
    description:
      'Fokussiert auf die Entwicklung von KI-Geschäftsmodellen und deren strategische Implementierung. Er schlägt die Brücke zwischen technischer Machbarkeit und nachhaltigem Markterfolg.',
    skills: [
      'AI Business Cases',
      'Go-to-Market-Strategie',
      'Stakeholder-Kommunikation',
      'FinTech & Regulierung',
    ],
    imageId: 'team-frederik-brinkmann',
  },
];

export const caseStudies = [
  {
    title: "Don's Café & Bistro in Kiel",
    description:
      'Ein Prototyp für Catering und digitale Bestellungen.',
    status: 'Prototyp',
    points: [
      'Catering-Konfigurator für Bestellungen',
      'Vollautomatisierte Buchungs- und Bestellabwicklung',
      'Automatische Rechnungserstellung',
    ],
    url: 'https://raum5.tech/dons/',
    linkLabel: "Don's Café: Prototyp öffnen",
  },
  {
    title: 'RAUM5 Rechnung',
    description:
      'Ein Projekt zur Erstellung und technischen Prüfung von E-Rechnungen. Die öffentliche Vorschau ist nur für Testdaten gedacht.',
    status: 'Vorschau · nur Testdaten',
    points: [
      'E-Rechnungen im XRechnung-Format erstellen',
      'Angaben aus eigenen PDF-Rechnungen übertragen',
      'Rechnungsangaben prüfen und technisch validieren',
    ],
    url: 'https://raum5.tech/rechnungen/',
    linkLabel: 'RAUM5 Rechnung: Vorschau öffnen',
  },
  {
    title: 'LLM-Adapter-Pipeline',
    description:
      'Eine modellagnostische Pipeline, die unstrukturierte E-Mails per LLM in strukturiertes JSON überführt und an eine Ticket-API übergibt.',
    status: 'Open Source',
    points: [
      'Strukturierte, validierte Ausgaben mit Feld-Mapping',
      'Austauschbare Sprachmodelle über einheitliche Adapter',
      'Reproduzierbare Evaluation der Extraktionsqualität',
    ],
    url: 'https://github.com/FrederikBrinkmann/LLM-Adapter-Pipeline',
    linkLabel: 'LLM-Adapter-Pipeline auf GitHub',
  },
  {
    title: 'Prozessoptimierung im Gesundheitssektor',
    description:
      'Entwicklung einer digitalen Plattform zur Automatisierung und Echtzeit-Überwachung klinischer Abläufe für ein führendes Medizintechnik-Unternehmen.',
    points: [
      'Modellierung und Digitalisierung von Schlüsselprozessen',
      'Implementierung eines zentralen Monitoring-Dashboards',
      'Skalierbare Backend-Architektur für hohe Datenlast',
    ],
  },
  {
    title: 'Intelligente Dokumentenverarbeitung für Versicherungen',
    description:
      'Konzeption und Implementierung einer KI-Lösung zur automatisierten Extraktion und Validierung von Daten aus komplexen Finanzdokumenten.',
    points: [
      'Einsatz von Natural Language Processing (NLP) zur Datenextraktion',
      'Training eines custom Klassifikationsmodells zur Validierung',
      'Nahtlose API-Integration in bestehende Enterprise-Systeme',
    ],
  },
  {
    title: 'Predictive Analytics zur Ressourcenplanung',
    description:
      'Aufbau einer Predictive-Analytics-Lösung zur präzisen Vorhersage von Auftragsvolumina und zur dynamischen Optimierung der Personal- und Flottenplanung.',
    points: [
      'Entwicklung von Zeitreihen-Prognosemodellen (Time-Series Forecasting)',
      'Cloud-basierte ETL-Pipeline für die Verarbeitung von Betriebsdaten',
      'Interaktives Dashboard zur Steuerung und Simulation von Szenarien',
    ],
  },
];

export const approachSteps = [
  {
    step: 1,
    title: 'Verstehen',
    description:
      'In gemeinsamen Workshops analysieren wir Ihre Ausgangslage, definieren Ziele und identifizieren Potenziale.',
  },
  {
    step: 2,
    title: 'Konzipieren',
    description:
      'Wir entwerfen konkrete Use Cases, modellieren Datenflüsse und erstellen eine technische Roadmap für die Umsetzung.',
  },
  {
    step: 3,
    title: 'Umsetzen',
    description:
      'In agilen Sprints entwickeln wir Daten-Pipelines, trainieren Modelle und bauen die notwendigen Applikationen.',
  },
  {
    step: 4,
    title: 'Skalieren',
    description:
      'Wir sorgen für ein stabiles Deployment, überwachen die Performance und schulen Ihre Teams für den nachhaltigen Erfolg.',
  },
];
