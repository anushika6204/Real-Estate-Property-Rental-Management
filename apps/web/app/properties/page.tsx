const properties = [
  { id:"prop-1", name:"Harbor Heights", city:"Mumbai", rent:"₹45,000", beds:2 },
  { id:"prop-2", name:"Green View Apartments", city:"Bengaluru", rent:"₹32,000", beds:1 },
  { id:"prop-3", name:"Oakwood Residence", city:"Pune", rent:"₹38,500", beds:2 }
];
export default function Properties() {
  return <main><nav className="nav"><a className="brand" href="/">PropertySphere</a><div className="nav-links"><a href="/owner">Portal</a></div></nav><section className="section"><span className="eyebrow">Property search</span><h1>Find a rental</h1><div className="tabs"><button className="active">All</button><button>1 bedroom</button><button>2 bedrooms</button><button>Available</button></div><div className="grid">{properties.map(p => <article className="card" key={p.id}><div className="card-cover"/><div className="card-body"><h3>{p.name}</h3><p className="muted">{p.city} · {p.beds} bedrooms</p><p className="price">{p.rent}/mo</p><a href={`/properties/${p.id}`}>View listing →</a></div></article>)}</div></section></main>;
}
