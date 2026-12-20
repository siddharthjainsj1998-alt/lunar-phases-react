const PILLARS = [
  {
    id: 'current-phase',
    num: '01',
    icon: '◐',
    title: 'Current Phase',
    desc: 'Live NASA-inspired lunar telemetry, Apollo landing sites, libration dials, and real-time time scrubbing.',
    cta: 'Open Observatory →',
  },
  {
    id: 'phases-orbit',
    num: '02',
    icon: '◎',
    title: 'Phases & Revolution',
    desc: 'Interactive elliptical Earth–Moon orbit showing how sunlight paints all 8 phases across the month.',
    cta: 'Launch Orbit →',
  },
  {
    id: 'calendar-journey',
    num: '03',
    icon: '✦',
    title: 'Month & Year Journey',
    desc: 'Track every single night’s moon, named Full Moons, 2026 Supermoons, Blue Moon, and Blood Moon eclipses.',
    cta: 'View Almanac →',
  },
  {
    id: 'moon-history',
    num: '04',
    icon: '☄',
    title: 'History of the Moon',
    desc: 'Journey 4.53 billion years from the fiery Theia collision and magma oceans to Apollo footprints and Artemis.',
    cta: 'Travel Back in Time →',
  },
];

export default function FourPillars({ onNavigate }) {
  return (
    <div className="columns-hub reveal">
      <p className="eyebrow center">Navigate The Universe</p>
      <h2 className="section-heading center">Four Pillars of Selenophilia</h2>
      <div className="four-columns">
        {PILLARS.map((card) => (
          <a
            key={card.id}
            href={`#${card.id}`}
            className="column-card"
            onClick={(e) => {
              e.preventDefault();
              onNavigate(card.id);
            }}
          >
            <span className="col-num">{card.num}</span>
            <div className="col-icon">{card.icon}</div>
            <h3>{card.title}</h3>
            <p>{card.desc}</p>
            <span className="col-cta">{card.cta}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
