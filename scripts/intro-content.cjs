// One source for the story, links, media, slide copy and speaker notes.
const site = 'https://landigf.github.io/';
const links = {
  site, email:'mailto:landigf.work@gmail.com', linkedin:'https://www.linkedin.com/in/landigf',
  github:'https://github.com/landigf', blog:site+'blog.html', research:site+'research.html',
  ltf:'https://leadthefuture.tech/', club:'https://www.entrepreneur-club.org/', med:'https://www.medtransfer.it/',
  start:site+'starthack-2026-auditchain.html', travel:site+'world-bucket-list.html', rule:site+'studying-tips.html',
  mentoring:'https://www.mentors4u.com/26superiorilandi', podcast:'https://www.davidsenra.com/episode/carl-pei',
  book:'https://www.theunfairacademy.com/',
  pizza:'https://www.google.com/maps/search/?api=1&query=Pizza+Mania+Via+del+Carmine+Salerno',
  gelato:'https://www.google.com/maps/search/?api=1&query=Bar+Gelateria+Nettuno+Lungomare+Trieste+Salerno',
  photo:'https://commons.wikimedia.org/wiki/File:Vietri_sul_Mare_(Italy).jpg',
  licence:'https://creativecommons.org/licenses/by/4.0/'
};
const photos = {
  stegosaurus:'Me in a white T-shirt, looking back under the plates of a Stegosaurus skeleton.',
  mornings:'Me in a sheet mask with a face printed on it.',
  briciola:'Briciola, a black cat, tucked into a fluffy white blanket.',
  crumb:'Briciola sitting on the spotless floor next to a black slipper.',
  us:'Briciola and me looking into the camera at my desk.',
  camera:'The four of us at START Hack, photographed on the screen of a camera.',
  team:'Our team, PushToMain, posing together at START Hack in St. Gallen.',
  aperitivo:'Friends gathered around long wooden tables in Zurich, with the city lights outside.',
  friends:'Six of us laughing together between tables at an aperitivo.',
  'lead-the-future':'Lead The Future',
  china:'Our group taking a wide-angle selfie on the pavement in China.',
  street:'Our group under illuminated shop signs on a night out in China.',
  wall:'Me in a red jacket and a white hat on the Great Wall of China, looking across the mountains.',
  terrace:'A group of friends on a terrace with bright green trees right beside us.',
  sunset:'Friends crowding into a selfie by the sea as the sun sets behind an island.',
  pizza:'Me in a “Pizza King” T-shirt, pointing at a Pizza Mania box.',
  vietri:'Vietri sul Mare from the sea: pastel houses around a church with a green and yellow tiled dome, above a rocky cliff.'
};
const src = key => ({pizza:'assets/salerno/pizza-mania.webp',vietri:'assets/salerno/vietri-sul-mare.webp'})[key] || `assets/intro/${key}.webp`;
const tracks = [
  {label:'My mornings', title:'Nu juorno buono', artist:'Rocco Hunt', id:'7xVOIwJr7bYqxipSpZSTY4'},
  {label:'Dad’s car', memory:'School runs with Dad', title:'Stayin’ Alive', artist:'Bee Gees', id:'5ubvP9oKmxLUVq506fgLhk'}
].map(t=>({...t,url:`https://open.spotify.com/track/${t.id}`}));

const story = {
  hi: {
    title:'Gennaro', name:'Gennaro Francesco Landi', label:'The short version',
    me:'me', dino:'my favourite dinosaur', species:'Stegosaurus',
    now:'I’m in Zurich for my MSc in Computer Science at ETH. I’m also an intern at Chain IQ.',
    next:'Next up, Imperial College London in spring 2027.'
  },
  songs: {
    title:'Mornings', body:'I start mine with Rocco Hunt. When Dad drove me to school, he played Stayin’ Alive. Every morning.',
    tracks
  },
  cat: {
    title:'Briciola', meaning:'Italian for “crumb”.',
    body:'Mum kept the floor so clean that the only crumb on it was a black cat.',
    pets:'I also had a dog called Lucky, a rabbit called Cico and a hamster.',
    hamster:'We didn’t know the hamster was pregnant. We found out on the first night.'
  },
  hack: {
    title:'Caffeine', win:'My team won the Chain IQ challenge at START Hack.', context:'St. Gallen · START Hack 2026',
    studies:'After my first year of computer engineering, I started a second bachelor’s programme in statistics.',
    bio:'I studied computer engineering in Salerno, then moved to Zurich for my master’s at ETH. At Chain IQ, I build tools that help companies find and compare suppliers. My team won the Chain IQ challenge at START Hack with a prototype that lets people see how a purchasing decision was made.',
    intro:'In Zurich I signed up for pretty much anything that required a lot of caffeine.',
    team:'PushToMain, after 36 hours.',
    aside:'“Hackathons are short enough that morale is basically a system dependency.”',
    internship:'That’s how I got my internship at Chain IQ. I’ve loved it.'
  },
  drinks: {
    title:'Aperitivo', body:'I met a lot of Italians in STEM through Lead The Future in Zurich. We organised a lot of aperitivi.',
    friends:'Lead The Future · Zurich'
  },
  club: {
    title:'Tourist', role:'Head of Engineering · ETH Entrepreneur Club', places:'Florence, Munich and China.', body:'I met the nicest people at ETH through the Entrepreneur Club. I was Head of Engineering. We went to Florence, Munich and China together.',
    florence:'In Florence, I loved being treated like a tourist. Then I opened my mouth.',
    label:'ETH Entrepreneur Club'
  },
  outside: {
    title:'Outside', trees:'I went to see some real trees. The kind you don’t study in computer science.',
    solo:'Sometimes I had friends with me. When I travelled alone, I had to remind myself how much I’d paid for the trip to get myself out the door.',
    rule:'Book your vacation during exam season.',
    beach:'If the exams go well, you get to celebrate on a beach. If they go badly, you still get the beach.',
    plane:'I love eating on planes. The whole experience.'
  },
  calls: {
    title:'MedTransfer', body:'Two friends and I used to call each other every day just to keep each other company.',
    result:'Somewhere in those calls, we built MedTransfer.',
    prompt:'With all the noise around AI, I’m trying to work out which technology is actually worth building.'
  },
  company: {
    title:'Good company', podcast:'David Senra with Carl Pei, CEO of Nothing', favourite:'The Unfair Advantage', book:'My favourite book is The Unfair Advantage.',
    mine:'Mine was having someone to study with. We’d take turns explaining things to each other.',
    listen:'I love David Senra’s podcast, especially the episode with Carl Pei, the CEO of Nothing.',
    films:'And I love Marvel movies.',
    quote:'“The power of dreams is more important than the dreams themselves.”', by:'A friend of mine'
  },
  london: {
    title:'London', when:'Imperial College London · Spring 2027',
    body:'For my planned thesis at Imperial College London, I want to test a simple question. Can an AI give the same answer to the same question when lots of people are using it at once? And how much does that cost in speed?',
    aside:'Because every Italian loves London.',
    work:'I’m available for full-time work from summer 2027.'
  },
  food: {
    title:'Pizza', heading:'If you’re ever in Salerno',
    pizza:'Pizza Mania, Salerno', verdict:'“buona for real”',
    order:'My order: Violetta first, Nerano second, Ramata third.',
    gelato:'Gelato at Nettuno', gelatoVerdict:'“vai sicuro”',
    vietri:'Vietri sul Mare', bench:'“A bench in Vietri for a sunset date”',
    credit:['View of Vietri sul Mare. Photo by ','Bernard Gagnon',', ','CC BY 4.0',', cropped.']
  },
  sunset: {
    title:'Sunset', body:'I want to stay on the beach long after the sun goes down.',
    family:'Even on the trips I took alone, I had my family and friends behind me.',
    invite:'Stay a little longer?', contact:'Say hello'
  }
};
module.exports = {story, links, photos, src};
