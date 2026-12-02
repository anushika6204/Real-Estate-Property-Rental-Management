const properties = [
  { id:"prop-1", name:"Harbor Heights", city:"Mumbai", address:"18 Marina Way", rent:"₹45,000", beds:2 },
  { id:"prop-2", name:"Green View Apartments", city:"Bengaluru", address:"42 Garden Road", rent:"₹32,000", beds:1 },
  { id:"prop-3", name:"Oakwood Residence", city:"Pune", address:"7 College Lane", rent:"₹38,500", beds:2 }
];

export default function Home() {
  return (
    <main className="shell">
      <nav className="nav" aria-label="Primary navigation">
        <a className="brand" href="/">PropertySphere</a>
        <div className="nav-links">
          <a href="/properties">Properties</a><a href="/tenant">My Rental</a><a href="/maintenance">Maintenance</a>
          <a className="button" href="/owner">Portal</a>
        </div>
      </nav>
      <section className="hero">
        <div>
          <span className="eyebrow">Find your next place</span>
          <h1>Homes that fit your life.</h1>
          <p>Search verified rentals, manage applications, and keep every lease detail in one trusted place.</p>
          <form className="search-card" action="/properties">
            <input name="q" aria-label="Location" placeholder="City or neighborhood" />
            <select name="beds" aria-label="Bedrooms"><option value="">Bedrooms</option><option>1</option><option>2</option><option>3+</option></select>
            <button className="button" type="submit">Search</button>
          </form>
        </div>
        <div className="hero-visual" aria-label="Illustration of a residential building" />
      </section>
      <section className="section">
        <div className="section-head"><div><span className="eyebrow">Available now</span><h2>Featured properties</h2></div><a href="/properties">View all →</a></div>
        <div className="grid">
          {properties.map((property) => (
            <article className="card" key={property.id}>
              <div className="card-cover" />
              <div className="card-body"><span className="status">Available</span><h3>{property.name}</h3><p className="muted">{property.address}, {property.city}</p><p>{property.beds} bedrooms · <span className="price">{property.rent}/mo</span></p><a href={`/properties/${property.id}`}>View details →</a></div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
