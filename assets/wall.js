/* The ad wall: columns of example ads for different trades, drifting slowly.
   Example businesses only; the page labels them as such. */
{
  const ADS = [
    ["#D9480F","#F07A3A","Ridge Heating & Air","How old is your furnace, really?"],
    ["#1C6DD0","#3E8FEA","Clearline Plumbing","Water heater over 10 years old?"],
    ["#1F7A45","#3A9C63","Greenway Lawn Co.","Your yard, before and after."],
    ["#111318","#3A3E4A","Volt Electric","Is your panel older than you are?"],
    ["#8A5A00","#B98320","Summit Roofing","Is your roof older than your car?"],
    ["#2B3FE0","#5A6CF0","North Air","Shop for AC now, not in July."],
    ["#B4541C","#D9793D","Topline Roofs","A new roof without waiting for a storm."],
    ["#5B2A86","#8150B0","Brightside Pest","Ants back every spring?"],
    ["#0E6B73","#2E8F97","Rapid Rooter","That slow drain is telling you something."],
    ["#2F6B2A","#55914D","Oakfield Gardens","Spring books up fast. Get on the list."],
    ["#C2371F","#E25A3D","Comfort Pro HVAC","See the price before anyone visits."],
    ["#24324F","#47587A","Spark Bros Electric","EV charger at home, done properly."],
    ["#7A4E12","#A3732E","Lakeside Garage Doors","Door groaning every morning?"],
    ["#0D5C8C","#2F80B0","Bluewave Pools","Open the pool without the weekend of work."]
  ];
  const esc = s => s.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const card = ([a, b, n, h]) => `<div class="wcard" style="--a:${a};--b:${b}"><div class="w"><i>${esc(n[0])}</i><div>${esc(n)}<small>Sponsored</small></div></div><h4>${esc(h)}</h4><div class="c">Call now</div></div>`;
  document.querySelectorAll(".wall").forEach((wall, w) => {
    wall.innerHTML = [0,1,2,3,4,5].map(c => {
      const set = [0,1,2,3].map(k => card(ADS[(c * 5 + k * 3 + w * 7) % ADS.length])).join("");
      return `<div class="col">${set}${set}</div>`;
    }).join("");
    const wio = new IntersectionObserver(([e]) => wall.classList.toggle("paused", !e.isIntersecting));
    wio.observe(wall);
  });
}
