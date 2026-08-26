export default function Hero() {
  return (
    <header className="hero">
      <div className="hero__inner">
        <p className="hero__eyebrow">✈ Travel Agent</p>
        <h1 className="hero__title">
          Your next departure,
          <br />
          planned.
        </h1>
        <p className="hero__sub">
          Set a destination, a duration, a budget and the interests that matter to you —
          get back a full itinerary, day by day.
        </p>
      </div>

      <svg
        className="hero__tear"
        viewBox="0 0 400 16"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <polygon points="0,16 0,6 10,14 20,4 30,14 40,4 50,14 60,4 70,14 80,4 90,14 100,4 110,14 120,4 130,14 140,4 150,14 160,4 170,14 180,4 190,14 200,4 210,14 220,4 230,14 240,4 250,14 260,4 270,14 280,4 290,14 300,4 310,14 320,4 330,14 340,4 350,14 360,4 370,14 380,4 390,14 400,6 400,16" />
      </svg>
    </header>
  );
}
