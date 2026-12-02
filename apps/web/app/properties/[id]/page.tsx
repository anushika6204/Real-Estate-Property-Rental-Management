export default async function Listing({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <main>
      <nav className="nav"><a className="brand" href="/">PropertySphere</a><div className="nav-links"><a href="/properties">Back to search</a></div></nav>
      <section className="section">
        <div className="grid" style={{gridTemplateColumns:"1.4fr .6fr"}}>
          <div>
            <div className="card-cover" style={{height:360,borderRadius:12}}/>
            <h1>Harbor Heights</h1>
            <p className="muted">18 Marina Way, Mumbai · Listing {id}</p>
            <h2>2 bedroom apartment</h2>
            <p>Bright, professionally managed apartment with parking, 24-hour security, and on-site maintenance.</p>
          </div>
          <aside className="card">
            <div className="card-body">
              <p className="eyebrow">Monthly rent</p>
              <p className="price">₹45,000</p>
              <form action="/applications" method="get"><button className="button" style={{width:"100%"}}>Apply now</button></form>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
