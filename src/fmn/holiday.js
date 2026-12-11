/* Family Movie Night — fmn/holiday.js
   Holiday movie season: a holiday shelf on the Ideas tab and a season card on
   the Nights tab, from mid-November through Twelfth Night.

   These files load in a fixed order from index.html and share one global
   scope, exactly as the single inline script did. Order matters: boot.js
   runs the startup calls and must stay last.

   Nothing here touches the rotation or the stats. A holiday movie is just a
   movie night (a turn or a bonus, whichever it was logged as) whose title is
   on the holiday list. No new record type, nothing new to sync. */

/* ---------- the list ----------
   Family-friendly holiday films for a 9- and 12-year-old with their parents.
   Holiday films are rewatched every year, so unlike the other shelves this
   one never hides a title the family has logged before; it ticks off what
   they've watched *this* season instead. */
var HOLIDAY_FILMS = [
  { title:'Elf', year:2003, cert:'PG', overview:'A human raised by elves at the North Pole heads to New York City to find his real father.' },
  { title:'Home Alone', year:1990, cert:'PG', overview:'An eight-year-old left behind at Christmas defends the house against two determined burglars.' },
  { title:'Home Alone 2: Lost in New York', year:1992, cert:'PG', overview:'Kevin boards the wrong plane, lands alone in New York at Christmas, and runs into the same two burglars.' },
  { title:'The Polar Express', year:2004, cert:'G', overview:'On Christmas Eve, a boy who is starting to doubt boards a mysterious train bound for the North Pole.' },
  { title:'Klaus', year:2019, cert:'PG', overview:'A spoiled postman posted to a bitter frozen town befriends a reclusive toymaker and accidentally invents a legend.' },
  { title:'Arthur Christmas', year:2011, cert:'PG', overview:'Santa’s clumsy younger son sets out on a frantic overnight mission when one child’s present gets missed.' },
  { title:'The Muppet Christmas Carol', year:1992, cert:'G', overview:'Michael Caine’s Scrooge meets the Muppets in a funny, faithful telling of the Dickens classic.' },
  { title:'How the Grinch Stole Christmas', year:2000, cert:'PG', overview:'A green grump who lives above Whoville plans to steal Christmas, until one little Who gets in the way.' },
  { title:'The Grinch', year:2018, cert:'PG', overview:'The animated Grinch and his loyal dog Max scheme to stop Christmas in Whoville.' },
  { title:'A Christmas Story', year:1983, cert:'PG', overview:'In 1940s Indiana, nine-year-old Ralphie has one wish for Christmas, and every grown-up says no.' },
  { title:'The Santa Clause', year:1994, cert:'PG', overview:'A divorced dad accidentally causes Santa’s fall from his roof and finds himself turning into the new Santa.' },
  { title:'The Nightmare Before Christmas', year:1993, cert:'PG', overview:'The Pumpkin King of Halloween Town discovers Christmas and decides to run it himself.' },
  { title:'Jingle Jangle: A Christmas Journey', year:2020, cert:'PG', overview:'A once-great toymaker and his inventive granddaughter try to win back the magic a stolen invention took.' },
  { title:'The Christmas Chronicles', year:2018, cert:'PG', overview:'Two siblings trying to catch Santa on camera crash his sleigh and have to help him save Christmas.' },
  { title:'Noelle', year:2019, cert:'PG', overview:'Santa’s daughter goes looking for her brother when he runs away just before Christmas.' },
  { title:'Jingle All the Way', year:1996, cert:'PG', overview:'A dad who keeps letting his son down hunts the whole city on Christmas Eve for the year’s sold-out toy.' },
  { title:'Rise of the Guardians', year:2012, cert:'PG', overview:'Jack Frost joins Santa, the Easter Bunny and the Tooth Fairy to protect the world’s children from the Boogeyman.' },
  { title:'A Christmas Carol', year:2009, cert:'PG', overview:'An animated Scrooge is visited by three ghosts on Christmas Eve, in a darker and grander take on Dickens.' },
  { title:'That Christmas', year:2024, cert:'PG', overview:'A snowstorm strands Santa and turns Christmas upside down for the kids of one seaside town.' },
  { title:'It’s a Wonderful Life', year:1946, cert:'PG', classic:true, overview:'On Christmas Eve, a despairing small-town man is shown what the world would be like if he had never been born.' },
  { title:'Miracle on 34th Street', year:1947, cert:'NR', classic:true, overview:'A department-store Santa who says he is the real one ends up having to prove it in court.' },
  { title:'White Christmas', year:1954, cert:'NR', classic:true, overview:'Two song-and-dance men put on a show to save their old general’s failing Vermont inn.' },
  { title:'Spirited', year:2022, cert:'PG-13', overview:'A musical twist on A Christmas Carol: the Ghost of Christmas Present picks a modern Scrooge who talks back.' },
  { title:'Red One', year:2024, cert:'PG-13', overview:'When Santa is kidnapped, his head of security teams up with a hacker to get him back before Christmas.' }
];

var HOLIDAY_SET = {};
HOLIDAY_FILMS.forEach(function(f){ HOLIDAY_SET[normQuote(f.title)] = true; });

/* ---------- the season ----------
   Nov 15 to Jan 6, Arizona time. A date in early January belongs to the
   season that started the November before. Returns null outside it. */
function holidaySeason(dateStr){
  var d = dateStr || AZ.today();
  var y = Number(d.slice(0,4)), md = d.slice(5);
  if (md >= '11-15') return { start: y + '-11-15', end: (y+1) + '-01-06', christmas: y + '-12-25' };
  if (md <= '01-06') return { start: (y-1) + '-11-15', end: y + '-01-06', christmas: (y-1) + '-12-25' };
  return null;
}
function inHolidaySeason(){ return !!holidaySeason(); }

function isHolidayTitle(title){ return !!HOLIDAY_SET[normQuote(title)]; }
function isHolidayNight(n){ return !!(n && isHolidayTitle(n.title)); }

function inSeason(n, s){ return n.date >= s.start && n.date <= s.end; }
/* this season's holiday movies the family has watched, newest first */
function holidayWatched(){
  var s = holidaySeason();
  if (!s) return [];
  return happenedNights().filter(function(n){ return isHolidayNight(n) && inSeason(n, s); });
}
/* booked but not yet watched, soonest first */
function holidayBooked(){
  var s = holidaySeason();
  if (!s) return [];
  return scheduledNights().filter(function(n){ return isHolidayNight(n) && inSeason(n, s); });
}
function holidayWatchedSet(){
  var set = {};
  holidayWatched().forEach(function(n){ set[normQuote(n.title)] = true; });
  return set;
}

/* ---------- the Nights tab card ---------- */
function openHolidayShelf(){
  view = 'ideas';
  ideas.cat = 'holiday';
  ideas.items = null;
  ideas.note = null;
  render();
  window.scrollTo(0, 0);
}
function renderHolidayCard(app){
  var s = holidaySeason();
  if (!s) return;
  var today = AZ.today();
  var toXmas = AZ.daysBetween(today, s.christmas);
  var watched = holidayWatched();
  var booked = holidayBooked();

  var card = el('button','holiday-card');
  card.type = 'button';
  var top = el('div','hc-top');
  top.appendChild(el('div','hc-ico','🎄'));
  var body = el('div','hc-body');
  body.appendChild(el('div','hc-name','Holiday Movie Season'));
  var when = toXmas > 1 ? toXmas + ' days to Christmas'
    : toXmas === 1 ? 'Christmas Eve! 🎅'
    : toXmas === 0 ? 'Merry Christmas! 🎁'
    : 'Holiday movies through Jan 6';
  var tally = watched.length
    ? watched.length + ' holiday movie' + (watched.length === 1 ? '' : 's') + ' so far'
    : 'none watched yet';
  body.appendChild(el('div','hc-sub', when + ' · ' + tally));
  top.appendChild(body);
  top.appendChild(el('span','hc-go','›'));
  card.appendChild(top);

  if (watched.length){
    var row = el('div','hc-chips');
    watched.slice().reverse().forEach(function(n){
      var avg = familyAvg(n.id);
      row.appendChild(el('span','hc-chip', '✓ ' + n.title + (avg !== null ? ' · ★' + avg.toFixed(1) : '')));
    });
    card.appendChild(row);
  }
  if (booked.length){
    var b = booked[0];
    card.appendChild(el('div','hc-line', 'Booked: ' + b.title + ' · ' + AZ.pretty(b.date)));
  }
  /* Christmas on a Friday is worth a heads-up: it's movie night and the
     busiest day of the year at once. Skip it or make it a holiday pick. */
  if (toXmas >= 0 && AZ.isFriday(s.christmas)){
    card.appendChild(el('div','hc-line', 'Christmas lands on a Friday this year 🎁'));
  }
  card.appendChild(el('div','hc-cta', 'See holiday picks'));
  card.addEventListener('click', openHolidayShelf);
  app.appendChild(card);
}
